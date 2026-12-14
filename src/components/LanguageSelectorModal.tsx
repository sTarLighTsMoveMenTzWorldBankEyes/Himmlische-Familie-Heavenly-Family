import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Globe,
  Languages,
  Loader2,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { HERITAGE_AND_CULTURAL_LANGUAGES } from '../data/extendedBuiltinTranslations';
import {
  filterOfficialLanguages,
  OFFICIAL_LANGUAGE_LETTERS,
  WORLD_OFFICIAL_LANGUAGES,
} from '../data/worldOfficialLanguages';
import type { OfficialLanguageEntry } from '../types/portalTranslation';

interface LanguageSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeLanguageId: string;
  cachedLanguageIds: Set<string>;
  isTranslating: boolean;
  translatingLabel: string | null;
  translationError: string | null;
  onSelectLanguage: (entry: OfficialLanguageEntry) => Promise<boolean>;
  onResetDefault: () => void;
  onClearError: () => void;
}

/**
 * Every requested banner & heritage language in exact one-click order:
 * English, Latin, Spanish, Italian, German, Swiss German, Portuguese, Irish (Ireland),
 * Swedish, Finnish (Finland), Danish, Chinese (Asian), Japanese (Asian), TAO,
 * Germanic, Nordic, Celtic, plus Arabic & French.
 */
const FEATURED_BANNER_IDS = [
  'deutsch',
  'englisch',
  'latein',
  'spanisch',
  'italienisch',
  'schweizerdeutsch',
  'portugiesisch',
  'irisch',
  'schwedisch',
  'finnisch',
  'daenisch',
  'chinesisch',
  'japanisch',
  'tao-klassisch',
  'germanisch',
  'nordisch',
  'keltisch',
  'arabisch',
  'franzoesisch',
];

export function LanguageSelectorModal({
  isOpen,
  onClose,
  activeLanguageId,
  cachedLanguageIds,
  isTranslating,
  translatingLabel,
  translationError,
  onSelectLanguage,
  onResetDefault,
  onClearError,
}: LanguageSelectorModalProps) {
  const [query, setQuery] = useState('');
  const [selectedLetter, setSelectedLetter] = useState<string>('ALL');
  const [pendingTargetId, setPendingTargetId] = useState<string>(activeLanguageId);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const allAvailableLanguages = useMemo<OfficialLanguageEntry[]>(
    () => [...HERITAGE_AND_CULTURAL_LANGUAGES, ...WORLD_OFFICIAL_LANGUAGES],
    [],
  );

  useEffect(() => {
    if (isOpen) {
      setPendingTargetId(activeLanguageId);
    }
  }, [isOpen, activeLanguageId]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isTranslating) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isTranslating, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => searchInputRef.current?.focus(), 60);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  const filteredLanguages = useMemo(() => {
    const baseOfficial = filterOfficialLanguages(
      WORLD_OFFICIAL_LANGUAGES,
      query,
      selectedLetter,
    );
    const matchingHeritage = filterOfficialLanguages(
      HERITAGE_AND_CULTURAL_LANGUAGES,
      query,
      selectedLetter,
    );
    return [...matchingHeritage, ...baseOfficial];
  }, [query, selectedLetter]);

  const featuredLanguages = useMemo(
    () =>
      FEATURED_BANNER_IDS.map((id) =>
        allAvailableLanguages.find((l) => l.id === id),
      ).filter((l): l is OfficialLanguageEntry => Boolean(l)),
    [allAvailableLanguages],
  );

  const selectedDropdownEntry = useMemo(
    () =>
      allAvailableLanguages.find((l) => l.id === pendingTargetId) ??
      WORLD_OFFICIAL_LANGUAGES[0],
    [allAvailableLanguages, pendingTargetId],
  );

  if (!isOpen) return null;

  const handleChoose = async (entry: OfficialLanguageEntry) => {
    if (isTranslating) return;
    setPendingTargetId(entry.id);
    const ok = await onSelectLanguage(entry);
    if (ok) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#03050e]/82 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="language-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isTranslating) onClose();
      }}
    >
      <div className="relative flex max-h-[92vh] w-full max-w-[1180px] flex-col overflow-hidden rounded-2xl border border-[#dfb86b]/35 bg-[#090f22]/97 text-[#f4efe6] shadow-[0_28px_90px_rgba(0,0,0,0.82)]">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#dfb86b]/20 px-4 py-4 sm:items-center sm:px-7 sm:py-5">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#dfb86b]/45 bg-[#dfb86b]/12 text-[#fae3ad]">
              <Globe className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id="language-modal-title"
                className="font-display text-xl font-medium tracking-wide text-[#fbf6ec] sm:text-2xl"
              >
                Alle {WORLD_OFFICIAL_LANGUAGES.length} Amtssprachen &amp; Kultur-Editionen · Live-Transkription
              </h2>
              <p className="text-xs text-[#b9b4a8]">
                Übersetzt &amp; transkribiert das gesamte Portal sowie das automatisch zirkulierende 3D-Kreisbanner per Button in jede Sprache (A–Z, inkl. Latein, Schweiz, TAO, Germanisch, Nordisch &amp; Keltisch).
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isTranslating}
            onClick={onClose}
            aria-label="Sprachauswahl schließen"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-[#d7d2c6] transition-colors hover:border-[#dfb86b]/45 hover:bg-[#dfb86b]/12 hover:text-[#fff6e0] disabled:opacity-45"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Status / Loading / Error Bar */}
        {isTranslating && (
          <div
            role="status"
            className="flex items-center gap-3 border-b border-[#dfb86b]/25 bg-[#121c38] px-5 py-3 text-xs text-[#fae3ad] sm:px-7"
          >
            <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#dfb86b]" aria-hidden="true" />
            <span>
              Transkribiere &amp; übersetze das gesamte Portal sowie das 3D-Kreisbanner live in{' '}
              <strong className="text-[#fff6df]">{translatingLabel}</strong> …
            </span>
          </div>
        )}

        {translationError && (
          <div
            role="alert"
            className="flex items-center justify-between gap-3 border-b border-[#f0a875]/35 bg-[#291714] px-5 py-3 text-xs text-[#ffd8be] sm:px-7"
          >
            <span>{translationError}</span>
            <button
              type="button"
              onClick={onClearError}
              className="shrink-0 rounded-md border border-[#ffd8be]/30 px-2.5 py-1 text-[11px] hover:bg-white/10"
            >
              Schließen
            </button>
          </div>
        )}

        {/* Controls: One-Click 237-Language Transcribe Bar, Featured Banner Languages, Search, A-Z Bar */}
        <div className="space-y-3 border-b border-white/10 bg-[#070c1b]/92 px-4 py-3.5 sm:px-7">
          {/* Dedicated 237-Language Direct Transcribe Selector + Button */}
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#dfb86b]/30 bg-[#0d152d]/90 p-2.5">
            <div className="flex min-w-[230px] flex-1 items-center gap-2">
              <Languages className="h-4 w-4 shrink-0 text-[#dfb86b]" aria-hidden="true" />
              <label htmlFor="direct-transcribe-select" className="sr-only">
                Zielsprache aus allen 237 Amtssprachen und Kultur-Editionen wählen
              </label>
              <select
                id="direct-transcribe-select"
                data-testid="direct-transcribe-select"
                value={pendingTargetId}
                disabled={isTranslating}
                onChange={(e) => setPendingTargetId(e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-[#050814] px-3 py-2 text-xs text-[#fbf6ec] focus:border-[#dfb86b]/65 focus:outline-none"
              >
                <optgroup label="Kultur- & Traditions-Editionen (Sofort)">
                  {HERITAGE_AND_CULTURAL_LANGUAGES.map((lang) => (
                    <option key={lang.id} value={lang.id}>
                      {lang.nameDe} · {lang.autonym}
                    </option>
                  ))}
                </optgroup>
                <optgroup label={`Alle ${WORLD_OFFICIAL_LANGUAGES.length} Amtssprachen der Welt (A–Z)`}>
                  {WORLD_OFFICIAL_LANGUAGES.map((lang) => (
                    <option key={lang.id} value={lang.id}>
                      {lang.nameDe} · {lang.autonym}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>

            <button
              type="button"
              data-testid="transcribe-selected-language-btn"
              disabled={isTranslating}
              onClick={() => void handleChoose(selectedDropdownEntry)}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#dfb86b]/70 bg-[#dfb86b]/24 px-4 py-2 text-xs font-semibold text-[#fff6df] transition-colors hover:bg-[#dfb86b]/36 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfb86b] disabled:opacity-50"
            >
              {isTranslating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Sparkles className="h-3.5 w-3.5 text-[#f7de9c]" aria-hidden="true" />
              )}
              In ausgewählte Sprache transkribieren
            </button>

            {activeLanguageId !== 'deutsch' && (
              <button
                type="button"
                disabled={isTranslating}
                onClick={() => {
                  onResetDefault();
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-white/[0.04] px-3 py-2 text-xs font-medium text-[#e5dfd3] transition-colors hover:border-[#dfb86b]/45 hover:text-[#fae3ad]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Deutsch / EN
              </button>
            )}
          </div>

          {/* Featured Requested Banner & Heritage Languages (Instant 0ms Switch) */}
          <div className="space-y-1.5">
            <p className="text-[11px] font-medium text-[#dfb86b]">
              Direktwahl Banner- &amp; Kultursprachen (Sofort · 3D-Kreisbanner + Portal):
            </p>
            <div className="flex flex-wrap items-center gap-1.5">
              {featuredLanguages.map((lang) => {
                const isActive = activeLanguageId === lang.id;
                return (
                  <button
                    key={lang.id}
                    type="button"
                    disabled={isTranslating}
                    data-featured-lang={lang.id}
                    onClick={() => void handleChoose(lang)}
                    className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      isActive
                        ? 'border-[#dfb86b]/80 bg-[#dfb86b]/26 text-[#fff6df]'
                        : 'border-white/12 bg-white/[0.03] text-[#d7d2c6] hover:border-[#dfb86b]/45 hover:text-[#fae3ad]'
                    }`}
                  >
                    {lang.nameDe.split(' (')[0]} · {lang.autonym.split(' (')[0]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Search & A-Z Alphabet Index Bar */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative min-w-[220px] flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9b968c]"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Sprache, Originalschrift oder Region suchen (z. B. Latein, TAO, Schweiz, Irisch, Keltisch, Zulu)…"
                className="w-full rounded-lg border border-white/14 bg-[#050814] py-2 pl-9 pr-3 text-xs text-[#f4efe6] placeholder:text-[#868178] focus:border-[#dfb86b]/60 focus:outline-none focus:ring-1 focus:ring-[#dfb86b]/50"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Alphabetischer Filter A bis Z">
            <button
              type="button"
              onClick={() => setSelectedLetter('ALL')}
              className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                selectedLetter === 'ALL'
                  ? 'bg-[#dfb86b]/24 text-[#fff3d4] ring-1 ring-[#dfb86b]/45'
                  : 'text-[#a8a49a] hover:bg-white/[0.06] hover:text-[#f4efe6]'
              }`}
            >
              Alle ({allAvailableLanguages.length})
            </button>
            {OFFICIAL_LANGUAGE_LETTERS.map((letter) => (
              <button
                key={letter}
                type="button"
                onClick={() => setSelectedLetter(letter)}
                className={`min-w-[26px] rounded-md px-1.5 py-1 text-[11px] font-medium transition-colors ${
                  selectedLetter === letter
                    ? 'bg-[#dfb86b]/24 text-[#fff3d4] ring-1 ring-[#dfb86b]/45'
                    : 'text-[#a8a49a] hover:bg-white/[0.06] hover:text-[#f4efe6]'
                }`}
              >
                {letter}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Grid of All Filtered Languages */}
        <div className="celestial-scroll flex-1 overflow-y-auto px-4 py-4 sm:px-7">
          <div className="mb-3 flex items-center justify-between text-xs text-[#9b968d]">
            <span>
              <strong className="text-[#fae3ad] tabular-nums">{filteredLanguages.length}</strong> von{' '}
              <span className="tabular-nums">{allAvailableLanguages.length}</span> Sprachen ({WORLD_OFFICIAL_LANGUAGES.length} Amtssprachen + {HERITAGE_AND_CULTURAL_LANGUAGES.length} Kultur-Editionen)
            </span>
            <span className="hidden items-center gap-1.5 sm:inline-flex">
              <Sparkles className="h-3.5 w-3.5 text-[#dfb86b]" aria-hidden="true" />
              Originalschrift + lateinische Transkription automatisch enthalten
            </span>
          </div>

          {filteredLanguages.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-[#070c1b] p-8 text-center text-sm text-[#b7b4aa]">
              Keine Sprache für „{query}“ gefunden. Bitte Suchbegriff oder Buchstabenfilter zurücksetzen.
            </div>
          ) : (
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredLanguages.map((lang) => {
                const isActive = activeLanguageId === lang.id;
                const isReady = cachedLanguageIds.has(lang.id);
                return (
                  <button
                    key={lang.id}
                    type="button"
                    disabled={isTranslating}
                    onClick={() => void handleChoose(lang)}
                    data-lang-id={lang.id}
                    className={`group flex flex-col justify-between rounded-xl border p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfb86b] disabled:opacity-60 ${
                      isActive
                        ? 'border-[#dfb86b]/75 bg-[#dfb86b]/16'
                        : 'border-white/10 bg-[#070c1b]/88 hover:border-[#dfb86b]/45 hover:bg-[#0e1630]'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-display text-base font-semibold leading-snug text-[#fbf6ec] group-hover:text-[#fae3ad]">
                          {lang.nameDe}
                        </span>
                        {isActive && (
                          <Check className="h-4 w-4 shrink-0 text-[#fae3ad]" aria-hidden="true" />
                        )}
                      </div>
                      <p
                        dir={lang.direction}
                        className="text-xs font-medium text-[#9cc9f7]"
                      >
                        {lang.autonym}
                      </p>
                      <p className="line-clamp-2 text-[11px] leading-relaxed text-[#a8a49a]">
                        {lang.regions}
                      </p>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between border-t border-white/8 pt-2 text-[10px] tracking-[0.04em] text-[#8d8980]">
                      <span>
                        {lang.direction === 'rtl'
                          ? 'Rechts-nach-Links · Transkription'
                          : lang.scriptType === 'non-latin'
                            ? 'Originalschrift + Transkription'
                            : 'Lateinische Schrift'}
                      </span>
                      <span className={isReady ? 'text-[#e5c176]' : 'text-[#8db9e6]'}>
                        {isActive ? 'Aktiv' : isReady ? 'Sofort' : 'Transkribieren →'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
