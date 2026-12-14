import { ChangeEvent, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Box,
  Check,
  Compass,
  Copy,
  Download,
  FileText,
  Globe,
  Landmark,
  MapPin,
  PictureInPicture2,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { findChronologicalDocIdByOriginalPdfId } from '../data/chronologicalDocuments';
import {
  AUTHOR_VISION,
  CORE_VALUES,
  DEDICATION_SHORT,
  EDITORIAL_TITLE_VARIANTS,
  LanguageMode,
  NON_BINDING_NOTICE,
  OPEN3D_PIPELINE_SCRIPT,
  SHARED_FOUNDATION_DE,
  SHARED_FOUNDATION_EN,
} from '../data/valuesAndCompendiums';
import { WORLD_OFFICIAL_LANGUAGES } from '../data/worldOfficialLanguages';
import type { PortalTranslationPack } from '../types/portalTranslation';
import { formatDedicationClipboardText } from '../utils/compendiumLogic';
import { downloadDedicationCertificatePdf } from '../utils/pdfExporter';
import { AngelEmblem } from './AngelEmblem';
import { DpMasterbookView } from './registers/DpMasterbookView';
import { FocusCountriesView } from './registers/FocusCountriesView';
import { GovernmentsRegistryView } from './registers/GovernmentsRegistryView';
import { AttachedLocalPdf, OriginalPdfsView } from './registers/OriginalPdfsView';
import { OversightArchiveView } from './registers/OversightArchiveView';
import { StatesAndBordersView } from './registers/StatesAndBordersView';
import { ZeroPointsView } from './registers/ZeroPointsView';

export type ModalTabId = 'values' | 'compendiums' | 'pipeline';
export type RegisterSubTabId =
  | 'masterbook'
  | 'pdfs'
  | 'zeropoints'
  | 'governments'
  | 'states-borders'
  | 'focus-countries'
  | 'oversight';

interface PeacePortalModalProps {
  isOpen: boolean;
  activeTab: ModalTabId;
  onTabChange: (tab: ModalTabId) => void;
  onClose: () => void;
  modelStatus: {
    mode: 'procedural' | 'custom-glb';
    label: string;
    error: string | null;
  };
  onUploadGlb: (file: File) => void;
  onResetProceduralAngel: () => void;
  translationPack: PortalTranslationPack;
  onOpenLanguageSelector: () => void;
  attachedPdfs: AttachedLocalPdf[];
  onAttachMultiFormatFiles: (files: FileList) => number;
  onOpenInPip: (docId?: string) => void;
}

const REGISTER_SUBTABS: Array<{
  id: RegisterSubTabId;
  label: string;
  countLabel: string;
}> = [
  { id: 'masterbook', label: 'DP Masterbook', countLabel: '27+133' },
  { id: 'pdfs', label: 'Original-PDFs', countLabel: '8' },
  { id: 'zeropoints', label: 'Zero Points', countLabel: '50' },
  { id: 'governments', label: 'Regierungen', countLabel: '208' },
  { id: 'states-borders', label: 'Staaten & Grenzen', countLabel: '206/204' },
  { id: 'focus-countries', label: 'Fokus-Länder', countLabel: '8' },
  { id: 'oversight', label: 'Kontrollgremien', countLabel: '132+16' },
];

export function PeacePortalModal({
  isOpen,
  activeTab,
  onTabChange,
  onClose,
  modelStatus,
  onUploadGlb,
  onResetProceduralAngel,
  translationPack,
  onOpenLanguageSelector,
  attachedPdfs,
  onAttachMultiFormatFiles,
  onOpenInPip,
}: PeacePortalModalProps) {
  const [langMode, setLangMode] = useState<LanguageMode>('both');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [registerSubTab, setRegisterSubTab] = useState<RegisterSubTabId>('masterbook');
  const [exportMessage, setExportMessage] = useState<string | null>(null);
  const isTranslated = translationPack.languageId !== 'deutsch';

  const glbInputRef = useRef<HTMLInputElement | null>(null);
  const scrollBodyRef = useRef<HTMLDivElement | null>(null);
  const noticeTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) window.clearTimeout(noticeTimerRef.current);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    scrollBodyRef.current?.scrollTo({ top: 0 });
  }, [isOpen, activeTab, registerSubTab]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const triggerTemporaryNotice = (message: string) => {
    setExportMessage(message);
    if (noticeTimerRef.current !== null) window.clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = window.setTimeout(() => {
      setExportMessage(null);
      noticeTimerRef.current = null;
    }, 3400);
  };

  const handleCopyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback copy for restricted iframe clipboard policies
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedKey(key);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedKey(null);
      copyTimerRef.current = null;
    }, 2200);
  };

  const handleGlbChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUploadGlb(file);
    }
    e.target.value = '';
  };

  const handleAttachPdfFiles = (files: FileList) => {
    const count = onAttachMultiFormatFiles(files);
    if (count > 0) {
      triggerTemporaryNotice(
        `${count} eigene Datei(en) unverbindlich in diese Sitzung & Bild-in-Bild-Timeline eingebunden.`,
      );
    }
  };

  const handleDownloadPythonScript = () => {
    const blob = new Blob([OPEN3D_PIPELINE_SCRIPT], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'prepare_heavenly_angel_glb.py';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    triggerTemporaryNotice('Open3D-Skript (prepare_heavenly_angel_glb.py) heruntergeladen.');
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#03050e]/78 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="peace-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Translucent celestial dark glass panel (no CSS backdrop-blur over WebGL) */}
      <div className="relative flex max-h-[92vh] w-full max-w-[1280px] flex-col overflow-hidden rounded-2xl border border-[#dfb86b]/30 bg-[#090f22]/96 text-[#f4efe6] shadow-[0_28px_90px_rgba(0,0,0,0.75)]">
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#dfb86b]/18 px-4 py-3.5 sm:items-center sm:px-8 sm:py-5">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#dfb86b]/40 bg-[#dfb86b]/10 text-[#f3d99b] sm:h-10 sm:w-10">
              <AngelEmblem className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <div className="min-w-0" dir={translationPack.direction}>
              <h2
                id="peace-modal-title"
                className="font-display text-xl font-medium tracking-wide text-[#fbf6ec] sm:text-[1.75rem]"
              >
                {translationPack.peaceButtonTitle}
              </h2>
              <p className="text-[11px] tracking-[0.04em] text-[#b9b4a8] sm:text-xs">
                {translationPack.modalSubtitle}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onOpenLanguageSelector}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#8bc2f5]/40 bg-[#0d1734] px-3 py-2 text-xs font-medium text-[#d8ebff] transition-colors hover:border-[#dfb86b]/60 hover:text-[#fae3ad] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfb86b]"
            >
              <Globe className="h-3.5 w-3.5 text-[#8bc2f5]" aria-hidden="true" />
              <span className="max-w-[110px] truncate sm:max-w-[150px]">
                {translationPack.languageButtonLabel}
              </span>
              <span className="hidden font-code text-[10px] text-[#dfb86b] tabular-nums sm:inline">
                {WORLD_OFFICIAL_LANGUAGES.length}
              </span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Fenster schließen"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-[#d7d2c6] transition-colors hover:border-[#dfb86b]/45 hover:bg-[#dfb86b]/12 hover:text-[#fff6e0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfb86b] sm:h-10 sm:w-10"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div
          className="flex items-center gap-1 overflow-x-auto border-b border-white/10 bg-[#070c1b]/85 px-5 py-2.5 sm:px-8"
          role="tablist"
          aria-label="Bereiche des Friedensportals"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'values'}
            onClick={() => onTabChange('values')}
            className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfb86b] ${
              activeTab === 'values'
                ? 'bg-[#dfb86b]/18 text-[#fae3ad] ring-1 ring-[#dfb86b]/40'
                : 'text-[#b7b4aa] hover:bg-white/[0.05] hover:text-[#f4efe6]'
            }`}
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            {translationPack.tabValues}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'compendiums'}
            onClick={() => onTabChange('compendiums')}
            className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfb86b] ${
              activeTab === 'compendiums'
                ? 'bg-[#dfb86b]/18 text-[#fae3ad] ring-1 ring-[#dfb86b]/40'
                : 'text-[#b7b4aa] hover:bg-white/[0.05] hover:text-[#f4efe6]'
            }`}
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            {translationPack.tabCompendiums}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'pipeline'}
            onClick={() => onTabChange('pipeline')}
            className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfb86b] ${
              activeTab === 'pipeline'
                ? 'bg-[#dfb86b]/18 text-[#fae3ad] ring-1 ring-[#dfb86b]/40'
                : 'text-[#b7b4aa] hover:bg-white/[0.05] hover:text-[#f4efe6]'
            }`}
          >
            <Box className="h-4 w-4" aria-hidden="true" />
            {translationPack.tabPipeline}
          </button>

          {exportMessage && (
            <div
              role="status"
              className="ml-auto hidden items-center gap-1.5 text-xs text-[#f3d99b] lg:flex"
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{exportMessage}</span>
            </div>
          )}
        </div>

        {/* Scrollable Modal Body */}
        <div
          ref={scrollBodyRef}
          className="celestial-scroll flex-1 overflow-y-auto px-5 py-6 sm:px-8 sm:py-7"
        >
          {exportMessage && (
            <div
              role="status"
              className="mb-4 flex items-center gap-2 rounded-lg border border-[#dfb86b]/30 bg-[#dfb86b]/10 px-4 py-2.5 text-xs text-[#fae3ad] lg:hidden"
            >
              <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{exportMessage}</span>
            </div>
          )}

          {/* TAB 1: BILINGUAL VALUES & DEDICATION */}
          {activeTab === 'values' && (
            <div className="space-y-8">
              {/* Language view selector & certificate download */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
                <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#060a18] p-1">
                  {(isTranslated
                    ? ([
                        { id: 'both', label: `${translationPack.nativeLanguageName} + Original` },
                        { id: 'de', label: translationPack.nativeLanguageName },
                        { id: 'en', label: 'Original (DE / EN)' },
                      ] as const)
                    : ([
                        { id: 'both', label: 'DE + EN Nebeneinander' },
                        { id: 'de', label: 'Deutsch' },
                        { id: 'en', label: 'English' },
                      ] as const)
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setLangMode(opt.id)}
                      className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfb86b] ${
                        langMode === opt.id
                          ? 'bg-[#dfb86b]/22 text-[#fff3d4]'
                          : 'text-[#a8a49a] hover:text-[#f4efe6]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    downloadDedicationCertificatePdf();
                    triggerTemporaryNotice('Widmungs-Urkunde (PDF) erstellt.');
                  }}
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-[#dfb86b]/45 bg-[#dfb86b]/14 px-4 py-2 text-xs font-medium text-[#fae3ad] transition-colors hover:bg-[#dfb86b]/24 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfb86b]"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Widmungs-Urkunde (PDF)
                </button>
              </div>

              {/* Primary Heading (Live-Synced with the 3D Circular Banner around the Angel) */}
              <section
                aria-label="Hauptüberschrift · Himmlische Familie"
                className="rounded-xl border border-[#dfb86b]/35 bg-[#0c142b]/88 px-5 py-5 space-y-3 sm:px-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs tracking-[0.06em] text-[#dfb86b]">
                    {AUTHOR_VISION.visionTitle} · {AUTHOR_VISION.author}
                  </p>
                  {isTranslated && (
                    <span className="text-xs text-[#9cc9f7]">
                      {translationPack.languageNameDe} ({translationPack.nativeLanguageName}) · {translationPack.scriptName}
                    </span>
                  )}
                </div>

                {isTranslated ? (
                  <div className="space-y-3">
                    <h3
                      dir={translationPack.direction}
                      className="font-display text-2xl font-medium leading-snug text-[#fdf6e7] sm:text-[1.7rem]"
                    >
                      {translationPack.bannerDedication}
                    </h3>
                    {translationPack.bannerTranscription && (
                      <div className="rounded-lg border border-[#8bc2f5]/25 bg-[#070d20]/80 px-4 py-2.5">
                        <p className="text-[11px] tracking-[0.05em] text-[#8bc2f5]">
                          {translationPack.isNonLatin
                            ? 'Lateinische Transkription (Lautschrift)'
                            : 'Original-Referenz (DE / EN)'}
                        </p>
                        <p className="mt-1 text-sm italic leading-relaxed text-[#d7e6f7]">
                          {translationPack.bannerTranscription}
                        </p>
                      </div>
                    )}
                    <p className="border-t border-white/10 pt-2.5 text-xs leading-relaxed text-[#bdb7ab]">
                      <span dir={translationPack.direction}>{translationPack.authorFraming}</span>
                      {translationPack.transcriptionNote && (
                        <span className="mt-1 block text-[11px] text-[#9cb2cc]">
                          Hinweis: {translationPack.transcriptionNote}
                        </span>
                      )}
                    </p>
                  </div>
                ) : (
                  <>
                    <div
                      className={`grid gap-4 ${
                        langMode === 'both' ? 'lg:grid-cols-2 lg:gap-7' : 'max-w-3xl'
                      }`}
                    >
                      {(langMode === 'both' || langMode === 'de') && (
                        <h3 className="font-display text-xl font-medium leading-snug text-[#fdf6e7] sm:text-2xl">
                          {DEDICATION_SHORT.de}
                        </h3>
                      )}
                      {(langMode === 'both' || langMode === 'en') && (
                        <p className="font-display text-lg font-medium leading-snug text-[#cfe4fb] sm:text-xl">
                          {DEDICATION_SHORT.en}
                        </p>
                      )}
                    </div>
                    <p className="border-t border-white/10 pt-2.5 text-xs leading-relaxed text-[#bdb7ab]">
                      {AUTHOR_VISION.framingDe}{' '}
                      <span className="text-[#9cb2cc]">· {AUTHOR_VISION.framingEn}</span>
                    </p>
                  </>
                )}
              </section>

              {/* Foundation Intro (Translated Active Language + Optional Original Reference) */}
              {isTranslated ? (
                <div
                  className={`grid gap-8 ${
                    langMode === 'both' ? 'lg:grid-cols-2' : 'max-w-3xl'
                  }`}
                >
                  {(langMode === 'both' || langMode === 'de') && (
                    <section
                      aria-label={translationPack.foundationHeading}
                      dir={translationPack.direction}
                      className="space-y-3.5"
                    >
                      <p className="text-xs tracking-[0.08em] text-[#dfb86b]">
                        {translationPack.languageNameDe} · {translationPack.nativeLanguageName}
                      </p>
                      <h3 className="font-display text-2xl font-medium text-[#fbf6ec] sm:text-3xl">
                        {translationPack.foundationHeading}
                      </h3>
                      <p className="text-[15px] leading-relaxed text-[#e6e0d4]">
                        {translationPack.foundationLead}
                      </p>
                      <p className="text-sm leading-relaxed text-[#bdb7ab]">
                        {translationPack.foundationInclusivity}
                      </p>
                    </section>
                  )}

                  {(langMode === 'both' || langMode === 'en') && (
                    <section
                      aria-label="Originalreferenz Deutsch"
                      className={`space-y-3.5 ${
                        langMode === 'both'
                          ? 'border-t border-white/10 pt-5 lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0'
                          : ''
                      }`}
                    >
                      <p className="text-xs tracking-[0.08em] text-[#8bc2f5]">
                        Deutsch · Originalreferenz
                      </p>
                      <h3 className="font-display text-2xl font-medium text-[#fbf6ec] sm:text-3xl">
                        {SHARED_FOUNDATION_DE.heading}
                      </h3>
                      <p className="text-[15px] leading-relaxed text-[#d9d4c8]">
                        {SHARED_FOUNDATION_DE.lead}
                      </p>
                      <p className="text-sm leading-relaxed text-[#a8a399]">
                        {SHARED_FOUNDATION_DE.inclusivity}
                      </p>
                    </section>
                  )}
                </div>
              ) : (
                <div
                  className={`grid gap-8 ${
                    langMode === 'both' ? 'lg:grid-cols-2' : 'max-w-3xl'
                  }`}
                >
                  {(langMode === 'both' || langMode === 'de') && (
                    <section aria-label="Gemeinsames Fundament auf Deutsch" className="space-y-3.5">
                      <p className="text-xs tracking-[0.08em] text-[#dfb86b]">
                        Deutsch · Ethisches &amp; Spirituelles Leitbild
                      </p>
                      <h3 className="font-display text-2xl font-medium text-[#fbf6ec] sm:text-3xl">
                        {SHARED_FOUNDATION_DE.heading}
                      </h3>
                      <p className="text-[15px] leading-relaxed text-[#e6e0d4]">
                        {SHARED_FOUNDATION_DE.lead}
                      </p>
                      <div className="rounded-lg border-l-2 border-[#dfb86b] bg-[#0b132a]/90 px-4 py-3 text-xs leading-relaxed text-[#f2eadc]">
                        <strong className="font-semibold text-[#fae3ad]">
                          {SHARED_FOUNDATION_DE.clarificationLabel}
                        </strong>{' '}
                        {SHARED_FOUNDATION_DE.clarification}
                      </div>
                      <p className="text-sm leading-relaxed text-[#bdb7ab]">
                        {SHARED_FOUNDATION_DE.inclusivity}
                      </p>
                    </section>
                  )}

                  {(langMode === 'both' || langMode === 'en') && (
                    <section aria-label="Shared Foundation in English" className="space-y-3.5">
                      <p className="text-xs tracking-[0.08em] text-[#8bc2f5]">
                        English · Ethical &amp; Spiritual Guiding Vision
                      </p>
                      <h3 className="font-display text-2xl font-medium text-[#fbf6ec] sm:text-3xl">
                        {SHARED_FOUNDATION_EN.heading}
                      </h3>
                      <p className="text-[15px] leading-relaxed text-[#e6e0d4]">
                        {SHARED_FOUNDATION_EN.lead}
                      </p>
                      <div className="rounded-lg border-l-2 border-[#8bc2f5] bg-[#0a132b]/90 px-4 py-3 text-xs leading-relaxed text-[#dfeaf7]">
                        <strong className="font-semibold text-[#cbe5ff]">
                          {SHARED_FOUNDATION_EN.clarificationLabel}
                        </strong>{' '}
                        {SHARED_FOUNDATION_EN.clarification}
                      </div>
                      <p className="text-sm leading-relaxed text-[#bdb7ab]">
                        {SHARED_FOUNDATION_EN.inclusivity}
                      </p>
                    </section>
                  )}
                </div>
              )}

              {/* Five Universal Core Values */}
              <section aria-label="Die fünf verbindenden Grundwerte" className="space-y-1">
                <div className="border-t border-white/10">
                  {CORE_VALUES.map((val, idx) => {
                    const trVal =
                      translationPack.coreValues.find((c) => c.id === val.id) ??
                      translationPack.coreValues[idx];
                    return (
                      <div
                        key={val.id}
                        className={`grid gap-5 border-b border-white/10 py-4 ${
                          langMode === 'both'
                            ? 'lg:grid-cols-2 lg:gap-8'
                            : 'max-w-3xl'
                        }`}
                      >
                        {isTranslated ? (
                          <>
                            {(langMode === 'both' || langMode === 'de') && (
                              <div className="flex gap-4" dir={translationPack.direction}>
                                <span className="font-display pt-0.5 text-lg text-[#dfb86b] tabular-nums">
                                  {val.indexLabel}
                                </span>
                                <div className="space-y-1">
                                  <h4 className="font-display text-xl font-semibold text-[#fbf6ec]">
                                    {trVal?.title || val.deTitle}
                                  </h4>
                                  {trVal?.transcription && (
                                    <p dir="ltr" className="text-xs italic text-[#9cc9f7]">
                                      {trVal.transcription}
                                    </p>
                                  )}
                                  <p className="text-sm leading-relaxed text-[#cec8bc]">
                                    {trVal?.body || val.deBody}
                                  </p>
                                </div>
                              </div>
                            )}

                            {(langMode === 'both' || langMode === 'en') && (
                              <div className="flex gap-4">
                                <span className="font-display pt-0.5 text-lg text-[#8bc2f5] tabular-nums">
                                  {val.indexLabel}
                                </span>
                                <div className="space-y-1">
                                  <h4 className="font-display text-lg font-medium text-[#e7e1d4]">
                                    {val.deTitle} · {val.enTitle}
                                  </h4>
                                  <p className="text-xs leading-relaxed text-[#a8a49a]">
                                    {val.deBody}
                                  </p>
                                </div>
                              </div>
                            )}
                          </>
                        ) : (
                          <>
                            {(langMode === 'both' || langMode === 'de') && (
                              <div className="flex gap-4">
                                <span className="font-display pt-0.5 text-lg text-[#dfb86b] tabular-nums">
                                  {val.indexLabel}
                                </span>
                                <div className="space-y-1">
                                  <h4 className="font-display text-xl font-semibold text-[#fbf6ec]">
                                    {val.deTitle}
                                  </h4>
                                  <p className="text-sm leading-relaxed text-[#cec8bc]">
                                    {val.deBody}
                                  </p>
                                </div>
                              </div>
                            )}

                            {(langMode === 'both' || langMode === 'en') && (
                              <div className="flex gap-4">
                                <span className="font-display pt-0.5 text-lg text-[#8bc2f5] tabular-nums">
                                  {val.indexLabel}
                                </span>
                                <div className="space-y-1">
                                  <h4 className="font-display text-xl font-semibold text-[#fbf6ec]">
                                    {val.enTitle}
                                  </h4>
                                  <p className="text-sm leading-relaxed text-[#cec8bc]">
                                    {val.enBody}
                                  </p>
                                </div>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Short Dedication Edition */}
              <section
                aria-label="Kurze Widmungs-Version"
                className="rounded-xl border border-[#dfb86b]/25 bg-[#0d152d]/80 p-5 sm:p-6"
              >
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div dir={translationPack.direction}>
                    <h3 className="font-display text-xl font-medium text-[#fae3ad]">
                      {isTranslated
                        ? translationPack.dedicationHeading
                        : `${DEDICATION_SHORT.headingDe} · ${DEDICATION_SHORT.headingEn}`}
                    </h3>
                    <p className="text-xs text-[#aba69c]">
                      {isTranslated
                        ? translationPack.dedicationSubline
                        : `${DEDICATION_SHORT.sublineDe} / ${DEDICATION_SHORT.sublineEn}`}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      handleCopyText(
                        'dedication',
                        isTranslated
                          ? `${translationPack.dedicationText}\n\n${translationPack.dedicationTranscription}`
                          : formatDedicationClipboardText(langMode),
                      )
                    }
                    className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-[#f4efe6] transition-colors hover:border-[#dfb86b]/45 hover:text-[#fae3ad] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfb86b]"
                  >
                    {copiedKey === 'dedication' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#f3d99b]" aria-hidden="true" />
                        Widmung kopiert
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        Widmung kopieren
                      </>
                    )}
                  </button>
                </div>

                {isTranslated ? (
                  <div className="space-y-3">
                    <blockquote
                      dir={translationPack.direction}
                      className="font-display text-xl leading-relaxed text-[#f7f2e7]"
                    >
                      {translationPack.dedicationText}
                    </blockquote>
                    {translationPack.dedicationTranscription && (
                      <p className="text-sm italic leading-relaxed text-[#c6dcf4]">
                        {translationPack.dedicationTranscription}
                      </p>
                    )}
                  </div>
                ) : (
                  <div
                    className={`grid gap-6 ${
                      langMode === 'both' ? 'lg:grid-cols-2' : 'max-w-3xl'
                    }`}
                  >
                    {(langMode === 'both' || langMode === 'de') && (
                      <blockquote className="font-display text-lg italic leading-relaxed text-[#f7f2e7]">
                        „{DEDICATION_SHORT.de}“
                      </blockquote>
                    )}
                    {(langMode === 'both' || langMode === 'en') && (
                      <blockquote className="font-display text-lg italic leading-relaxed text-[#d9e3f0]">
                        “{DEDICATION_SHORT.en}”
                      </blockquote>
                    )}
                  </div>
                )}
              </section>

              {/* Four Bilingual Editorial Title Variants */}
              <section aria-label="Titel- und Deckblatt-Varianten" className="space-y-3">
                <div>
                  <p className="text-xs tracking-[0.06em] text-[#dfb86b]">
                    Portal-, Urkunden- &amp; Deckblatt-Varianten (DE / EN)
                  </p>
                  <h3 className="font-display text-xl font-medium text-[#fbf6ec]">
                    Vier zweisprachige Titel- &amp; Widmungsfassungen
                  </h3>
                </div>

                <div className="grid gap-3 md:grid-cols-2">
                  {EDITORIAL_TITLE_VARIANTS.map((variant) => {
                    const copyId = `variant-${variant.id}`;
                    const copyPayload = `${variant.de}\n${variant.en}`;
                    return (
                      <div
                        key={variant.id}
                        className="rounded-xl border border-white/10 bg-[#070c1b]/82 p-4 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-xs font-medium text-[#fae3ad]">
                              <span className="font-code text-[#dfb86b] mr-1.5 tabular-nums">
                                {variant.order}
                              </span>
                              {variant.labelDe}
                            </p>
                            <p className="text-[11px] text-[#9b968d]">{variant.usageDe}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleCopyText(copyId, copyPayload)}
                            className="inline-flex shrink-0 items-center gap-1 rounded-md border border-white/14 bg-white/[0.04] px-2.5 py-1 text-[11px] text-[#e4dfd4] hover:border-[#dfb86b]/45 hover:text-[#fae3ad]"
                          >
                            {copiedKey === copyId ? (
                              <>
                                <Check className="h-3 w-3 text-[#dfb86b]" aria-hidden="true" />
                                Kopiert
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" aria-hidden="true" />
                                Kopieren
                              </>
                            )}
                          </button>
                        </div>
                        {(langMode === 'both' || langMode === 'de') && (
                          <p className="font-display text-base leading-snug text-[#fbf6ec]">
                            {variant.de}
                          </p>
                        )}
                        {(langMode === 'both' || langMode === 'en') && (
                          <p className="text-xs leading-relaxed text-[#b8c6db]">{variant.en}</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          )}

          {/* TAB 2: COMPLETE INTEGRATED PDF COMPENDIUMS & REGISTERS */}
          {activeTab === 'compendiums' && (
            <div className="space-y-6">
              {/* Dedicated Präambel / Vorschaltseite Preceding the Combined PDF Bundle & All Registers */}
              <section
                aria-label="Vorschaltseite (Präambel) vor der PDF-Gesamtbündelung"
                className="rounded-xl border border-[#dfb86b]/35 bg-[#12192f]/92 p-5 space-y-3.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-3">
                  <div className="min-w-0 flex-1 space-y-1.5" dir={translationPack.direction}>
                    <p className="text-xs tracking-[0.06em] text-[#dfb86b]">
                      {translationPack.preambleKicker}
                    </p>
                    <h3 className="font-display text-xl font-medium leading-snug text-[#fbf6ec] sm:text-2xl">
                      {translationPack.bannerDedication}
                    </h3>
                    <p dir="ltr" className="font-display text-sm italic leading-snug text-[#c5dbf4] sm:text-base">
                      {translationPack.bannerTranscription}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenInPip('doc-11-gesamtbuendelung-mit-praeambel')}
                      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#8bc2f5]/45 bg-[#8bc2f5]/12 px-3 py-2 text-xs font-medium text-[#d8ebff] transition-colors hover:border-[#dfb86b]/50 hover:text-[#fae3ad]"
                    >
                      <PictureInPicture2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Bild-in-Bild (Chronologisch)
                    </button>
                    <a
                      href="/assets/aistudio/Praeambel_Vorschaltseite_Himmlische_Familie_DE_EN.pdf"
                      download="Praeambel_Vorschaltseite_Himmlische_Familie_DE_EN.pdf"
                      onClick={() =>
                        triggerTemporaryNotice('Präambel-Vorschaltseite (PDF) wird heruntergeladen.')
                      }
                      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/16 bg-white/[0.05] px-3 py-2 text-xs font-medium text-[#e9e3d7] transition-colors hover:border-[#dfb86b]/45 hover:text-[#fae3ad]"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      Präambel (S. 1 PDF)
                    </a>
                    <a
                      href="/assets/aistudio/Gesamtbuendelung_All_In_One_mit_Praeambel.pdf"
                      download="Gesamtbuendelung_All_In_One_mit_Praeambel.pdf"
                      onClick={() =>
                        triggerTemporaryNotice(
                          'PDF-Gesamtbündelung inkl. Präambel-Vorschaltseite (51 S.) wird heruntergeladen.',
                        )
                      }
                      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#dfb86b]/55 bg-[#dfb86b]/18 px-3.5 py-2 text-xs font-medium text-[#fff3d4] transition-colors hover:bg-[#dfb86b]/28"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      Gesamtbündelung + Präambel (51 S.)
                    </a>
                  </div>
                </div>
                <div className="grid gap-4 text-xs leading-relaxed lg:grid-cols-2">
                  <p dir={translationPack.direction} className="text-[#e3ddd0]">
                    {translationPack.nonBindingBody}
                  </p>
                  <p className="text-[#b8c4d6]">
                    {isTranslated ? NON_BINDING_NOTICE.bodyDe : NON_BINDING_NOTICE.bodyEn}
                  </p>
                </div>
              </section>

              {/* Register Sub-Navigation */}
              <nav
                aria-label="Vollständige PDF-Register"
                className="flex flex-wrap items-center gap-1 rounded-xl border border-white/12 bg-[#060a18] p-1.5"
              >
                {REGISTER_SUBTABS.map((tab) => {
                  const isActive = registerSubTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setRegisterSubTab(tab.id)}
                      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfb86b] ${
                        isActive
                          ? 'bg-[#dfb86b]/20 text-[#fff3d4] ring-1 ring-[#dfb86b]/40'
                          : 'text-[#b5b0a6] hover:bg-white/[0.05] hover:text-[#f4efe6]'
                      }`}
                    >
                      {tab.id === 'masterbook' && <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />}
                      {tab.id === 'pdfs' && <FileText className="h-3.5 w-3.5" aria-hidden="true" />}
                      {tab.id === 'zeropoints' && <Compass className="h-3.5 w-3.5" aria-hidden="true" />}
                      {tab.id === 'governments' && <Landmark className="h-3.5 w-3.5" aria-hidden="true" />}
                      {tab.id === 'states-borders' && <Globe className="h-3.5 w-3.5" aria-hidden="true" />}
                      {tab.id === 'focus-countries' && <MapPin className="h-3.5 w-3.5" aria-hidden="true" />}
                      {tab.id === 'oversight' && <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />}
                      <span>{tab.label}</span>
                      <span className="font-code text-[11px] text-[#dfb86b] tabular-nums">
                        {tab.countLabel}
                      </span>
                    </button>
                  );
                })}
              </nav>

              {/* Active Register View */}
              {registerSubTab === 'masterbook' && (
                <DpMasterbookView onNotify={triggerTemporaryNotice} />
              )}
              {registerSubTab === 'pdfs' && (
                <OriginalPdfsView
                  attachedPdfs={attachedPdfs}
                  onAttachFiles={handleAttachPdfFiles}
                  onNotify={triggerTemporaryNotice}
                  onOpenInPip={(originalPdfId) =>
                    onOpenInPip(findChronologicalDocIdByOriginalPdfId(originalPdfId) ?? undefined)
                  }
                  onOpenLocalInPip={(localDocId) => onOpenInPip(localDocId)}
                />
              )}
              {registerSubTab === 'zeropoints' && <ZeroPointsView />}
              {registerSubTab === 'governments' && <GovernmentsRegistryView />}
              {registerSubTab === 'states-borders' && <StatesAndBordersView />}
              {registerSubTab === 'focus-countries' && <FocusCountriesView />}
              {registerSubTab === 'oversight' && <OversightArchiveView />}
            </div>
          )}

          {/* TAB 3: 3D MODEL & OPEN3D PIPELINE */}
          {activeTab === 'pipeline' && (
            <div className="space-y-6">
              <div className="grid gap-6 lg:grid-cols-12">
                {/* Left: Custom GLB Loader + Automatic Fallback */}
                <section className="space-y-4 rounded-xl border border-white/12 bg-[#070c1b]/85 p-5 lg:col-span-5">
                  <div className="space-y-1" dir={translationPack.direction}>
                    <p className="text-xs text-[#dfb86b]">
                      Three.js · {translationPack.tabPipeline}
                    </p>
                    <h3 className="font-display text-2xl font-medium text-[#fbf6ec]">
                      {translationPack.pipelineHeading}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#bdb7ab]">
                      {translationPack.pipelineIntro}
                    </p>
                  </div>

                  <div className="rounded-lg border border-white/10 bg-[#0d152c] p-4 space-y-1">
                    <p className="text-xs text-[#a5a096]">Aktives 3D-Modell</p>
                    <p className="text-sm font-medium text-[#fae3ad]">{modelStatus.label}</p>
                    {modelStatus.error && (
                      <p className="pt-1 text-xs text-[#f6b88e]">{modelStatus.error}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    <input
                      ref={glbInputRef}
                      type="file"
                      accept=".glb,.gltf"
                      onChange={handleGlbChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => glbInputRef.current?.click()}
                      className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-[#dfb86b]/50 bg-[#dfb86b]/18 px-4 py-2.5 text-xs font-medium text-[#fff2d2] transition-colors hover:bg-[#dfb86b]/28 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfb86b]"
                    >
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      GLB-Modell laden
                    </button>

                    <button
                      type="button"
                      onClick={onResetProceduralAngel}
                      disabled={modelStatus.mode === 'procedural'}
                      className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-white/15 bg-white/[0.04] px-4 py-2.5 text-xs font-medium text-[#e4dfd4] transition-colors hover:border-white/30 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfb86b]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      Licht-Engel wiederherstellen
                    </button>
                  </div>

                  <div className="space-y-2 border-t border-white/10 pt-4 text-xs leading-relaxed text-[#a8a49a]">
                    <p>
                      <strong className="text-[#e6e0d4]">Automatische Zentrierung:</strong> Hochgeladene GLB-Dateien werden im Browser exakt auf den Nullpunkt (0, 0, 0) zentriert und einheitlich skaliert.
                    </p>
                    <p>
                      <strong className="text-[#e6e0d4]">Ausfallsicherheit:</strong> Sollte eine Datei beschädigt oder leer sein, bleibt der integrierte Licht-Engel nahtlos sichtbar.
                    </p>
                  </div>
                </section>

                {/* Right: Open3D Python Pipeline Script */}
                <section className="flex flex-col space-y-3 rounded-xl border border-white/12 bg-[#070c1b]/85 p-5 lg:col-span-7">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs text-[#8bc2f5]">
                        Open3D-Pipeline (Python) · Geometrie-Veredelung
                      </p>
                      <h3 className="font-display text-xl font-medium text-[#fbf6ec]">
                        Vorbereitung für Web &amp; Smartphones (.glb)
                      </h3>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopyText('open3d', OPEN3D_PIPELINE_SCRIPT)}
                        className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-[#e9e3d7] transition-colors hover:border-[#dfb86b]/45 hover:text-[#fae3ad]"
                      >
                        {copiedKey === 'open3d' ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#f3d99b]" aria-hidden="true" />
                            Kopiert
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            Kopieren
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={handleDownloadPythonScript}
                        className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#dfb86b]/45 bg-[#dfb86b]/14 px-3 py-1.5 text-xs font-medium text-[#fae3ad] transition-colors hover:bg-[#dfb86b]/24"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        .py laden
                      </button>
                    </div>
                  </div>

                  <pre className="celestial-scroll max-h-[340px] flex-1 overflow-auto rounded-lg border border-white/10 bg-[#040712] p-4 font-code text-xs leading-relaxed text-[#d6dfee]">
                    <code>{OPEN3D_PIPELINE_SCRIPT}</code>
                  </pre>
                </section>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
