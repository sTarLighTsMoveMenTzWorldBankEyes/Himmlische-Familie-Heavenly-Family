import { useCallback, useEffect, useMemo, useState } from 'react';
import { BUILTIN_TRANSLATION_PACKS } from '../data/builtinTranslations';
import { findOfficialLanguageById } from '../data/worldOfficialLanguages';
import type {
  OfficialLanguageEntry,
  PortalTranslationPack,
} from '../types/portalTranslation';

const STORAGE_KEY = 'hf_portal_translations_v1';
const ACTIVE_LANG_KEY = 'hf_portal_active_lang_v1';

function readCachedPacks(): Record<string, PortalTranslationPack> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, PortalTranslationPack>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeCachedPack(pack: PortalTranslationPack): void {
  try {
    const existing = readCachedPacks();
    existing[pack.languageId] = pack;
    // Keep cache bounded cleanly to prevent exceeding localStorage quota
    const keys = Object.keys(existing);
    if (keys.length > 40) {
      delete existing[keys[0]];
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
  } catch {
    // Ignore storage quota / privacy mode restrictions cleanly
  }
}

export interface UsePortalTranslationResult {
  activeLanguageId: string;
  activePack: PortalTranslationPack;
  isTranslating: boolean;
  translatingLabel: string | null;
  translationError: string | null;
  cachedLanguageIds: Set<string>;
  selectLanguage: (entry: OfficialLanguageEntry) => Promise<boolean>;
  resetToDefault: () => void;
  clearError: () => void;
}

export function usePortalTranslation(): UsePortalTranslationResult {
  const [cachedPacks, setCachedPacks] = useState<Record<string, PortalTranslationPack>>(() => {
    if (typeof window === 'undefined') return {};
    return readCachedPacks();
  });

  const [activeLanguageId, setActiveLanguageId] = useState<string>(() => {
    if (typeof window === 'undefined') return 'deutsch';
    try {
      const saved = window.localStorage.getItem(ACTIVE_LANG_KEY);
      if (saved && (BUILTIN_TRANSLATION_PACKS[saved] || readCachedPacks()[saved])) {
        return saved;
      }
    } catch {
      // Ignore storage access restrictions
    }
    return 'deutsch';
  });

  const [isTranslating, setIsTranslating] = useState(false);
  const [translatingLabel, setTranslatingLabel] = useState<string | null>(null);
  const [translationError, setTranslationError] = useState<string | null>(null);

  const activePack: PortalTranslationPack =
    BUILTIN_TRANSLATION_PACKS[activeLanguageId] ??
    cachedPacks[activeLanguageId] ??
    BUILTIN_TRANSLATION_PACKS.deutsch;

  // Keep <html lang> synced cleanly
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = activeLanguageId === 'englisch' ? 'en' : 'de';
    }
    try {
      window.localStorage.setItem(ACTIVE_LANG_KEY, activeLanguageId);
    } catch {
      // Ignore storage restrictions
    }
  }, [activeLanguageId]);

  const selectLanguage = useCallback(
    async (rawEntry: OfficialLanguageEntry): Promise<boolean> => {
      const canonicalEntry =
        rawEntry.seeAlsoId && BUILTIN_TRANSLATION_PACKS[rawEntry.seeAlsoId]
          ? findOfficialLanguageById(rawEntry.seeAlsoId) ?? rawEntry
          : rawEntry;

      const targetId = canonicalEntry.id;
      setTranslationError(null);

      // Instant built-in or cached pack
      if (BUILTIN_TRANSLATION_PACKS[targetId] || cachedPacks[targetId]) {
        setActiveLanguageId(targetId);
        return true;
      }

      setIsTranslating(true);
      setTranslatingLabel(canonicalEntry.nameDe);

      try {
        const response = await fetch('/api/translate-portal', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            languageId: canonicalEntry.id,
            languageNameDe: canonicalEntry.nameDe,
            autonym: canonicalEntry.autonym,
            regions: canonicalEntry.regions,
            direction: canonicalEntry.direction,
            scriptType: canonicalEntry.scriptType,
          }),
        });

        const payload = (await response.json().catch(() => ({}))) as {
          pack?: PortalTranslationPack;
          error?: string;
        };

        if (!response.ok || !payload.pack) {
          setTranslationError(
            payload.error ||
              `Die Transkription für „${canonicalEntry.nameDe}“ konnte nicht geladen werden.`,
          );
          return false;
        }

        const receivedPack = payload.pack;
        writeCachedPack(receivedPack);
        setCachedPacks((prev) => ({ ...prev, [receivedPack.languageId]: receivedPack }));
        setActiveLanguageId(receivedPack.languageId);
        return true;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Netzwerkfehler';
        setTranslationError(
          `Verbindung zur Live-Transkription für „${canonicalEntry.nameDe}“ fehlgeschlagen (${msg}).`,
        );
        return false;
      } finally {
        setIsTranslating(false);
        setTranslatingLabel(null);
      }
    },
    [cachedPacks],
  );

  const resetToDefault = useCallback(() => {
    setTranslationError(null);
    setActiveLanguageId('deutsch');
  }, []);

  const clearError = useCallback(() => {
    setTranslationError(null);
  }, []);

  const cachedLanguageIds = useMemo(
    () =>
      new Set<string>([
        ...Object.keys(BUILTIN_TRANSLATION_PACKS),
        ...Object.keys(cachedPacks),
      ]),
    [cachedPacks],
  );

  return {
    activeLanguageId,
    activePack,
    isTranslating,
    translatingLabel,
    translationError,
    cachedLanguageIds,
    selectLanguage,
    resetToDefault,
    clearError,
  };
}
