import { useEffect, useRef, useState } from 'react';
import { ArrowUp, BookOpen, Check, Copy, Download, Globe, PictureInPicture2 } from 'lucide-react';
import {
  AUTHOR_VISION,
  CORE_VALUES,
  DEDICATION_SHORT,
  NON_BINDING_NOTICE,
  SHARED_FOUNDATION_DE,
  SHARED_FOUNDATION_EN,
  SHARED_FOUNDATION_TITLE,
} from '../data/valuesAndCompendiums';
import type { PortalTranslationPack } from '../types/portalTranslation';
import { downloadDedicationCertificatePdf } from '../utils/pdfExporter';

interface WrittenFoundationSectionProps {
  activePack: PortalTranslationPack;
  isTranslated: boolean;
  onOpenCompendiums: () => void;
  onOpenLanguageSelector: () => void;
  onOpenPip: () => void;
}

export function WrittenFoundationSection({
  activePack,
  isTranslated,
  onOpenCompendiums,
  onOpenLanguageSelector,
  onOpenPip,
}: WrittenFoundationSectionProps) {
  const [copiedMode, setCopiedMode] = useState<'de' | 'en' | 'both' | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopy = async (mode: 'de' | 'en' | 'both') => {
    const text =
      mode === 'de'
        ? DEDICATION_SHORT.de
        : mode === 'en'
          ? DEDICATION_SHORT.en
          : `Deutsch:\n${DEDICATION_SHORT.de}\n\nEnglish:\n${DEDICATION_SHORT.en}`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedMode(mode);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedMode(null);
      copyTimerRef.current = null;
    }, 2000);
  };

  return (
    <section
      id="wertebekenntnis"
      data-testid="written-foundation-section"
      aria-labelledby="written-foundation-heading"
      className="relative z-10 scroll-mt-16 border-t border-[#dfb86b]/25 bg-gradient-to-b from-[#050814] via-[#070d1f] to-[#050814] px-5 pt-20 pb-16 text-[#f4efe6] sm:px-8 sm:pt-24 sm:pb-24"
    >
      <div className="mx-auto max-w-[1160px] space-y-14">
        {/* Editorial Title & Subtitle Block */}
        <header className="mx-auto max-w-4xl space-y-4 text-center">
          <p className="font-code text-xs tracking-[0.14em] text-[#dfb86b] uppercase">
            {AUTHOR_VISION.visionTitle}
          </p>
          <h2
            id="written-foundation-heading"
            className="font-display text-3xl font-medium tracking-[0.02em] text-[#fdf7ea] sm:text-5xl"
          >
            {SHARED_FOUNDATION_TITLE.title}
          </h2>
          <p className="mx-auto max-w-3xl font-display text-lg italic leading-relaxed text-[#d7e6f7] sm:text-xl">
            {SHARED_FOUNDATION_TITLE.subtitle}
          </p>
          <div className="mx-auto h-px w-32 bg-gradient-to-r from-transparent via-[#dfb86b]/70 to-transparent" />
        </header>

        {/* Active Translated Edition Banner (when visitor chose one of the 237 world or cultural languages) */}
        {isTranslated && (
          <div
            dir={activePack.direction}
            className="rounded-2xl border border-[#8bc2f5]/32 bg-[#0a132b]/88 p-6 sm:p-8 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#9cc9f7]">
              <span>
                Aktive Portalsprache: <strong className="text-[#fff3d4]">{activePack.languageNameDe}</strong> ({activePack.nativeLanguageName})
              </span>
              <span>{activePack.scriptName}</span>
            </div>
            <p className="font-display text-2xl font-medium leading-snug text-[#fdf6e7]">
              {activePack.bannerDedication}
            </p>
            {activePack.bannerTranscription && (
              <p className="border-t border-white/10 pt-3 text-sm italic leading-relaxed text-[#cfe4fb]">
                {activePack.bannerTranscription}
              </p>
            )}
          </div>
        )}

        {/* Two-Column Bilingual Shared Foundation & Statement of Values (DE + EN) */}
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-12">
          {/* DEUTSCH */}
          <article aria-label="Gemeinsames Fundament & Wertebekenntnis auf Deutsch" className="space-y-6">
            <div className="space-y-2 border-b border-[#dfb86b]/22 pb-4">
              <p className="text-xs font-medium tracking-[0.08em] text-[#dfb86b]">
                DEUTSCH · VERBINDENDES FUNDAMENT
              </p>
              <h3 className="font-display text-2xl font-medium text-[#fbf6ec] sm:text-3xl">
                {SHARED_FOUNDATION_DE.heading}
              </h3>
            </div>

            <p className="text-[15.5px] leading-relaxed text-[#ede7db]">
              {SHARED_FOUNDATION_DE.lead}
            </p>

            {/* Ausdrückliche Klarstellung */}
            <div className="rounded-xl border-l-2 border-[#dfb86b] bg-[#0c142c]/90 px-5 py-4 text-sm leading-relaxed text-[#f6efe2]">
              <p>
                <strong className="font-semibold text-[#fae3ad]">
                  {SHARED_FOUNDATION_DE.clarificationLabel}
                </strong>{' '}
                {SHARED_FOUNDATION_DE.clarification}
              </p>
            </div>

            <p className="text-sm leading-relaxed text-[#c6c0b4]">
              {SHARED_FOUNDATION_DE.inclusivity}
            </p>

            {/* 5 Grundwerte (DE) */}
            <ol className="divide-y divide-white/10 border-y border-white/10">
              {CORE_VALUES.map((val) => (
                <li key={val.id} className="flex gap-4 py-4">
                  <span className="font-code text-xs font-medium text-[#dfb86b] pt-1 tabular-nums">
                    {val.indexLabel}
                  </span>
                  <p className="text-[15px] leading-relaxed text-[#e6e0d4]">
                    <strong className="font-display text-lg font-semibold text-[#fff5dc]">
                      {val.deTitle}
                    </strong>{' '}
                    – {val.deBody}
                  </p>
                </li>
              ))}
            </ol>
          </article>

          {/* ENGLISH */}
          <article
            aria-label="Shared Foundation & Statement of Values in English"
            className="space-y-6 lg:border-l lg:border-white/10 lg:pl-12"
          >
            <div className="space-y-2 border-b border-[#8bc2f5]/22 pb-4">
              <p className="text-xs font-medium tracking-[0.08em] text-[#8bc2f5]">
                ENGLISH · UNIFYING FOUNDATION
              </p>
              <h3 className="font-display text-2xl font-medium text-[#fbf6ec] sm:text-3xl">
                {SHARED_FOUNDATION_EN.heading}
              </h3>
            </div>

            <p className="text-[15.5px] leading-relaxed text-[#dfe8f4]">
              {SHARED_FOUNDATION_EN.lead}
            </p>

            {/* Explicit Clarification */}
            <div className="rounded-xl border-l-2 border-[#8bc2f5] bg-[#0a142d]/90 px-5 py-4 text-sm leading-relaxed text-[#e5effb]">
              <p>
                <strong className="font-semibold text-[#cbe5ff]">
                  {SHARED_FOUNDATION_EN.clarificationLabel}
                </strong>{' '}
                {SHARED_FOUNDATION_EN.clarification}
              </p>
            </div>

            <p className="text-sm leading-relaxed text-[#b4c4d8]">
              {SHARED_FOUNDATION_EN.inclusivity}
            </p>

            {/* 5 Core Values (EN) */}
            <ol className="divide-y divide-white/10 border-y border-white/10">
              {CORE_VALUES.map((val) => (
                <li key={val.id} className="flex gap-4 py-4">
                  <span className="font-code text-xs font-medium text-[#8bc2f5] pt-1 tabular-nums">
                    {val.indexLabel}
                  </span>
                  <p className="text-[15px] leading-relaxed text-[#d6e2f0]">
                    <strong className="font-display text-lg font-semibold text-[#f3f8ff]">
                      {val.enTitle}
                    </strong>{' '}
                    – {val.enBody}
                  </p>
                </li>
              ))}
            </ol>
          </article>
        </div>

        {/* Kurze Widmungs-Version (für Portal-Button, Urkunden & Deckblätter) */}
        <div className="rounded-2xl border border-[#dfb86b]/38 bg-[#0a1228]/92 p-6 sm:p-9 space-y-6 shadow-[0_18px_60px_rgba(0,0,0,0.55)]">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <p className="text-xs font-medium tracking-[0.08em] text-[#dfb86b]">
                {DEDICATION_SHORT.headingDe} · {DEDICATION_SHORT.sublineDe}
              </p>
              <h3 className="mt-1 font-display text-2xl font-medium text-[#fbf6ec] sm:text-3xl">
                {DEDICATION_SHORT.headingDe} / {DEDICATION_SHORT.headingEn}
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void handleCopy('both')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-[#e9e3d7] transition-colors hover:border-[#dfb86b]/55 hover:text-[#fae3ad]"
              >
                {copiedMode === 'both' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#dfb86b]" aria-hidden="true" />
                    Widmung kopiert
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    DE + EN kopieren
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => downloadDedicationCertificatePdf()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#dfb86b]/50 bg-[#dfb86b]/18 px-4 py-2 text-xs font-medium text-[#fff4d4] transition-colors hover:bg-[#dfb86b]/28"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Widmungs-Urkunde (PDF)
              </button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2 lg:gap-10">
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-[0.08em] text-[#dfb86b]">DEUTSCH</p>
              <blockquote className="font-display text-xl leading-relaxed text-[#fdf6e7] sm:text-2xl">
                „{DEDICATION_SHORT.de}“
              </blockquote>
            </div>
            <div className="space-y-2 lg:border-l lg:border-white/10 lg:pl-8">
              <p className="text-xs font-semibold tracking-[0.08em] text-[#8bc2f5]">ENGLISH</p>
              <blockquote className="font-display text-xl leading-relaxed text-[#dbeafb] sm:text-2xl">
                “{DEDICATION_SHORT.en}”
              </blockquote>
            </div>
          </div>
        </div>

        {/* Non-Binding Notice & Portal Quick Actions Footer */}
        <footer className="flex flex-col gap-6 border-t border-white/10 pt-8 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl space-y-1.5 text-xs leading-relaxed text-[#9f9a90]">
            <p className="font-medium text-[#d8d2c6]">
              {NON_BINDING_NOTICE.titleDe} · {AUTHOR_VISION.author}
            </p>
            <p>{NON_BINDING_NOTICE.bodyDe}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenCompendiums}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-[#e9e3d7] transition-colors hover:border-[#dfb86b]/50 hover:text-[#fae3ad]"
            >
              <BookOpen className="h-3.5 w-3.5 text-[#dfb86b]" aria-hidden="true" />
              Masterbook &amp; 8 PDFs
            </button>
            <button
              type="button"
              onClick={onOpenPip}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-[#e9e3d7] transition-colors hover:border-[#dfb86b]/50 hover:text-[#fae3ad]"
            >
              <PictureInPicture2 className="h-3.5 w-3.5 text-[#8bc2f5]" aria-hidden="true" />
              Bild-in-Bild Archiv
            </button>
            <button
              type="button"
              onClick={onOpenLanguageSelector}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-[#e9e3d7] transition-colors hover:border-[#dfb86b]/50 hover:text-[#fae3ad]"
            >
              <Globe className="h-3.5 w-3.5 text-[#8bc2f5]" aria-hidden="true" />
              237 Sprachen
            </button>
            <a
              href="#sanctuary"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#dfb86b]/45 bg-[#dfb86b]/14 px-3.5 py-2 text-xs font-medium text-[#fae3ad] transition-colors hover:bg-[#dfb86b]/24"
            >
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
              Zum Engel
            </a>
          </div>
        </footer>
      </div>
    </section>
  );
}
