import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Gauge,
  Globe,
  Loader2,
  Pause,
  PictureInPicture2,
  Play,
} from 'lucide-react';
import { AngelEmblem } from './components/AngelEmblem';
import { DocumentPipViewer } from './components/DocumentPipViewer';
import {
  CameraPresetId,
  CustomGlbRequest,
  HeavenlyAngelCanvas,
} from './components/HeavenlyAngelCanvas';
import { LanguageSelectorModal } from './components/LanguageSelectorModal';
import { ModalTabId, PeacePortalModal } from './components/PeacePortalModal';
import { WrittenFoundationSection } from './components/WrittenFoundationSection';
import type { AttachedLocalPdf } from './components/registers/OriginalPdfsView';
import {
  CHRONOLOGICAL_UPLOADED_DOCUMENTS,
  ChronologicalDocumentItem,
  detectFileFormat,
} from './data/chronologicalDocuments';
import { WORLD_OFFICIAL_LANGUAGES } from './data/worldOfficialLanguages';
import { usePortalTranslation } from './hooks/usePortalTranslation';
import type { BannerFlowSpeed } from './types/portalTranslation';

const FLOW_ORDER: BannerFlowSpeed[] = ['slow', 'harmonic', 'flowing'];

export default function App() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLanguageModalOpen, setIsLanguageModalOpen] = useState(false);
  const [isPipOpen, setIsPipOpen] = useState(false);
  const [activePipDocId, setActivePipDocId] = useState<string>(
    CHRONOLOGICAL_UPLOADED_DOCUMENTS[0].id,
  );
  const [localChronoDocs, setLocalChronoDocs] = useState<ChronologicalDocumentItem[]>([]);
  const localObjectUrlsRef = useRef<string[]>([]);
  const [activeTab, setActiveTab] = useState<ModalTabId>('values');
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('sanctuary');
  const [cameraPresetTrigger, setCameraPresetTrigger] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [bannerFlowSpeed, setBannerFlowSpeed] = useState<BannerFlowSpeed>('harmonic');
  const [controlsExpanded, setControlsExpanded] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);
  const [customGlb, setCustomGlb] = useState<CustomGlbRequest | null>(null);
  const [modelStatus, setModelStatus] = useState<{
    mode: 'procedural' | 'custom-glb';
    label: string;
    error: string | null;
  }>({
    mode: 'procedural',
    label: 'Integrierter Geometrischer Licht-Engel',
    error: null,
  });

  useEffect(() => {
    const urls = localObjectUrlsRef.current;
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const allChronologicalDocs = useMemo(
    () => [...CHRONOLOGICAL_UPLOADED_DOCUMENTS, ...localChronoDocs],
    [localChronoDocs],
  );

  const attachedLocalPdfs: AttachedLocalPdf[] = useMemo(
    () =>
      localChronoDocs
        .filter((d) => d.format === 'PDF')
        .map((d) => ({
          id: d.id,
          name: d.filename,
          sizeBytes: d.sizeBytes,
          objectUrl: d.url,
        })),
    [localChronoDocs],
  );

  const {
    activeLanguageId,
    activePack,
    isTranslating,
    translatingLabel,
    translationError,
    cachedLanguageIds,
    selectLanguage,
    resetToDefault,
    clearError,
  } = usePortalTranslation();

  const cameraViews: Array<{ id: CameraPresetId; label: string }> = [
    { id: 'sanctuary', label: activePack.cameraSanctuary },
    { id: 'banner', label: activePack.cameraBanner },
    { id: 'wings', label: activePack.cameraWings },
    { id: 'zeroPoints', label: activePack.cameraZeroPoints },
    { id: 'halo', label: activePack.cameraHalo },
  ];

  const flowLabel =
    bannerFlowSpeed === 'slow'
      ? activePack.flowSlowLabel
      : bannerFlowSpeed === 'flowing'
        ? activePack.flowFlowingLabel
        : activePack.flowHarmonicLabel;

  const cycleFlowSpeed = useCallback(() => {
    setBannerFlowSpeed((prev) => {
      const idx = FLOW_ORDER.indexOf(prev);
      return FLOW_ORDER[(idx + 1) % FLOW_ORDER.length];
    });
  }, []);

  const openModalToTab = useCallback((tab: ModalTabId) => {
    setActiveTab(tab);
    setIsModalOpen(true);
  }, []);

  const handleSelectCameraPreset = useCallback((preset: CameraPresetId) => {
    setCameraPreset(preset);
    setCameraPresetTrigger((n) => n + 1);
  }, []);

  const handleUploadGlb = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (reader.result instanceof ArrayBuffer) {
        setCustomGlb({
          id: Date.now(),
          buffer: reader.result,
          filename: file.name,
        });
      }
    };
    reader.onerror = () => {
      setModelStatus({
        mode: 'procedural',
        label: 'Integrierter Geometrischer Licht-Engel',
        error: 'Die Datei konnte nicht gelesen werden. Der integrierte Licht-Engel bleibt aktiv.',
      });
    };
    reader.readAsArrayBuffer(file);
  }, []);

  const handleResetProceduralAngel = useCallback(() => {
    setCustomGlb(null);
  }, []);

  const handleAttachMultiFormatFiles = useCallback(
    (files: FileList): number => {
      const added: ChronologicalDocumentItem[] = [];
      const baseIndex = CHRONOLOGICAL_UPLOADED_DOCUMENTS.length + localChronoDocs.length;

      for (let i = 0; i < files.length; i += 1) {
        const f = files[i];
        const url = URL.createObjectURL(f);
        localObjectUrlsRef.current.push(url);
        const { format, previewKind } = detectFileFormat(f.name, f.type);
        const tsMs = f.lastModified && Number.isFinite(f.lastModified) ? f.lastModified : Date.now();
        const timestampIso = new Date(tsMs).toISOString();
        const effectivePreview =
          format === 'PDF' && f.size > 15 * 1024 * 1024 ? 'pdf-large' : previewKind;

        added.push({
          id: `local-${Date.now()}-${i}-${f.name.replace(/[^a-zA-Z0-9]/g, '').slice(0, 16)}`,
          orderCode: `LOKAL ${String(baseIndex + i + 1).padStart(2, '0')}`,
          titleDe: f.name,
          titleEn: f.name,
          filename: f.name,
          url,
          format,
          previewKind: effectivePreview,
          timestampIso,
          timestampSourceDe: `Lokale Sitzungsdatei · Zeitstempel ${timestampIso.replace('T', ' ').slice(0, 19)} UTC`,
          sizeBytes: f.size,
          detailLabelDe: `Format .${format} · Nur lokal im Browser`,
          summaryDe: `Lokal hinzugefügte Datei (${f.name}) in der chronologischen Bild-in-Bild-Ansicht.`,
          source: 'local-session',
        });
      }

      if (added.length > 0) {
        setLocalChronoDocs((prev) => [...prev, ...added]);
        setActivePipDocId(added[0].id);
      }
      return added.length;
    },
    [localChronoDocs.length],
  );

  const handleOpenInPip = useCallback((docId?: string) => {
    if (docId) {
      setActivePipDocId(docId);
    }
    setIsModalOpen(false);
    setIsPipOpen(true);
  }, []);

  // Keyboard shortcut 'H' toggles Cinema/Zen dock visibility when modals are closed
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isModalOpen || isLanguageModalOpen) return;
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key.toLowerCase() === 'h') {
        setControlsExpanded((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isModalOpen, isLanguageModalOpen]);

  return (
    <div
      className="relative min-h-full w-full overflow-x-hidden bg-[#050814] text-[#f4efe6]"
      data-modal-open={isModalOpen ? 'true' : 'false'}
      data-language-modal-open={isLanguageModalOpen ? 'true' : 'false'}
      data-pip-open={isPipOpen ? 'true' : 'false'}
      data-active-language={activeLanguageId}
      data-camera-preset={cameraPreset}
      data-banner-flow={bannerFlowSpeed}
      data-live-banner="active"
    >
      {/* Semantic Bilingual/Transcribed Heading synced with the 3D Live-Sync Circular Banner */}
      <h1 className="sr-only">
        {activePack.bannerDedication} — {activePack.bannerTranscription}
      </h1>

      {/* Subtle Top Gradient Scrim for Effortless Text Contrast over Hero */}
      {!isScrolled && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 z-10 h-28 bg-gradient-to-b from-[#040712]/90 via-[#040712]/45 to-transparent"
        />
      )}

      {/* Minimal 3-Zone Top Bar Contract */}
      <header
        className={`fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-2 px-3 py-3.5 transition-colors duration-200 sm:gap-8 sm:px-8 sm:py-4 ${
          isScrolled
            ? 'pointer-events-auto border-b border-[#dfb86b]/25 bg-[#050814] shadow-[0_10px_30px_rgba(0,0,0,0.75)]'
            : 'pointer-events-none sm:py-5'
        }`}
      >
        {/* Zone 1: Single-line wordmark */}
        <a
          href="#sanctuary"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
            handleSelectCameraPreset('sanctuary');
          }}
          className="pointer-events-auto font-display text-base font-medium tracking-[0.03em] text-[#fbf6ec] whitespace-nowrap shrink-0 transition-colors hover:text-[#f3d99b] sm:text-2xl sm:tracking-[0.04em]"
        >
          {activePack.brandTitle}
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Hauptnavigation"
          className="pointer-events-auto hidden items-center gap-7 text-sm font-medium text-[#d4cfc3] lg:flex"
        >
          <button
            type="button"
            onClick={() => openModalToTab('values')}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#f6de9f] hover:underline hover:underline-offset-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfb86b]"
          >
            {activePack.navValues}
          </button>
          <button
            type="button"
            onClick={() => openModalToTab('compendiums')}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#f6de9f] hover:underline hover:underline-offset-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfb86b]"
          >
            {activePack.navCompendiums}
          </button>
          <button
            type="button"
            onClick={() => openModalToTab('pipeline')}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#f6de9f] hover:underline hover:underline-offset-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfb86b]"
          >
            {activePack.navPipeline}
          </button>
        </nav>

        {/* Zone 3: Toggleable Picture-in-Picture Archive + Language Switcher (237) + Masterbook Button */}
        <div className="pointer-events-auto flex items-center gap-1.5 shrink-0 sm:gap-2">
          <button
            type="button"
            onClick={() => setIsPipOpen((prev) => !prev)}
            aria-pressed={isPipOpen}
            aria-label={
              isPipOpen
                ? 'Chronologische Bild-in-Bild PDF-Ansicht ausblenden'
                : 'Chronologische Bild-in-Bild PDF-Ansicht einblenden'
            }
            data-testid="toggle-pip-viewer"
            className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfb86b] sm:px-3 sm:py-2 ${
              isPipOpen
                ? 'border-[#dfb86b]/75 bg-[#dfb86b]/24 text-[#fff4d4]'
                : 'border-[#dfb86b]/38 bg-[#0a1228]/90 text-[#f5dda0] hover:border-[#dfb86b]/65 hover:bg-[#dfb86b]/16'
            }`}
          >
            <PictureInPicture2 className="h-3.5 w-3.5 text-[#dfb86b]" aria-hidden="true" />
            <span className="hidden max-w-[140px] truncate sm:inline">
              {activePack.pipButtonLabel ?? 'Bild-in-Bild'}
            </span>
            <span className="font-code text-[10px] text-[#8bc2f5] tabular-nums">
              {allChronologicalDocs.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setIsLanguageModalOpen(true)}
            aria-label={`Sprache & Transkription wählen (${WORLD_OFFICIAL_LANGUAGES.length} Amtssprachen)`}
            data-testid="open-language-selector"
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[#8bc2f5]/40 bg-[#0a132b]/90 px-2 py-1.5 text-xs font-medium text-[#d8ebff] transition-colors hover:border-[#dfb86b]/65 hover:bg-[#dfb86b]/16 hover:text-[#fae3ad] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfb86b] sm:px-3 sm:py-2"
          >
            {isTranslating ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#dfb86b]" aria-hidden="true" />
            ) : (
              <Globe className="h-3.5 w-3.5 text-[#8bc2f5]" aria-hidden="true" />
            )}
            <span className="max-w-[74px] truncate sm:max-w-[140px]">
              {activePack.languageButtonLabel}
            </span>
            <span className="font-code text-[10px] text-[#dfb86b] tabular-nums">
              {WORLD_OFFICIAL_LANGUAGES.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => openModalToTab('compendiums')}
            className="hidden whitespace-nowrap shrink-0 rounded-lg border border-[#dfb86b]/35 bg-[#0a1024]/85 px-3.5 py-2 text-xs font-medium text-[#f5dda0] transition-colors hover:border-[#dfb86b]/65 hover:bg-[#dfb86b]/16 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfb86b] xl:inline-flex"
          >
            {activePack.headerActionLabel}
          </button>
        </div>
      </header>

      <main>
        {/* Full-Viewport Interactive 3D Heavenly Angel Sanctuary Hero */}
        <section
          id="sanctuary"
          aria-label="3D Himmlischer Engel & Live-Banner"
          className="relative h-[100dvh] min-h-[620px] w-full overflow-hidden"
        >
          <HeavenlyAngelCanvas
            cameraPreset={cameraPreset}
            cameraPresetTrigger={cameraPresetTrigger}
            isPaused={isPaused}
            bannerFlowSpeed={bannerFlowSpeed}
            bannerPrimaryText={activePack.bannerDedication}
            bannerSecondaryText={activePack.bannerTranscription}
            bannerDirection={activePack.direction}
            customGlb={customGlb}
            onModelStatusChange={setModelStatus}
          />

          {/* Bottom Gradient Scrim inside Hero */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-44 bg-gradient-to-t from-[#050814] via-[#050814]/55 to-transparent"
          />

          {/* Bottom Center Focal Action: Gold-Framed Friedens-Button + Collapsible Camera & Flow Dock */}
          <div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 flex flex-col items-center gap-2 px-4 sm:bottom-5">
        {/* Central Gold-Framed Peace Button */}
        <button
          type="button"
          onClick={() => openModalToTab('values')}
          aria-label={`${activePack.peaceButtonTitle} öffnen`}
          className="pointer-events-auto group relative flex max-w-full items-center gap-3.5 rounded-full border border-[#e6c170]/75 bg-[#0b1228]/92 px-5 py-3 text-left shadow-[0_12px_42px_rgba(0,0,0,0.65),0_0_28px_rgba(223,184,107,0.18)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#f6de9f] hover:bg-[#111a36]/96 hover:shadow-[0_16px_48px_rgba(0,0,0,0.75),0_0_36px_rgba(223,184,107,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3d99b] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050814] sm:px-7 sm:py-3.5"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#e6c170]/55 bg-[#dfb86b]/14 text-[#f6de9f] transition-transform duration-200 group-hover:scale-105">
            <AngelEmblem className="h-5 w-5" />
          </span>

          <span className="flex min-w-0 flex-col" dir={activePack.direction}>
            <span className="truncate font-display text-lg font-semibold tracking-[0.02em] text-[#fdf7ea] sm:text-xl">
              {activePack.peaceButtonTitle}
            </span>
            <span className="truncate text-[11px] tracking-[0.05em] text-[#d6c297] sm:text-xs">
              {activePack.peaceButtonSubtitle}
            </span>
          </span>
        </button>

        {/* Collapsible Scene Camera, Reading Flow & Motion Control Dock (Desktop / Expanded) */}
        <div className="pointer-events-auto hidden flex-col items-center sm:flex">
          <button
            type="button"
            onClick={() => setControlsExpanded((prev) => !prev)}
            aria-expanded={controlsExpanded}
            aria-label={
              controlsExpanded
                ? (activePack.hideControlsLabel ?? 'Ansichten ausblenden')
                : (activePack.showControlsLabel ?? '3D-Ansichten einblenden')
            }
            className="mb-1 inline-flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-0.5 text-[11px] font-medium text-[#aba69c] transition-colors hover:text-[#f3d99b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfb86b]"
          >
            {controlsExpanded ? (
              <>
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                {activePack.hideControlsLabel ?? 'Ansichten ausblenden'}
              </>
            ) : (
              <>
                <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                {activePack.showControlsLabel ?? '3D-Ansichten einblenden'}
              </>
            )}
          </button>

          {controlsExpanded && (
            <div className="flex items-center gap-1 rounded-full border border-white/12 bg-[#080d20]/88 p-1 shadow-[0_8px_28px_rgba(0,0,0,0.5)]">
              {cameraViews.map((view) => {
                const isActive = cameraPreset === view.id;
                return (
                  <button
                    key={view.id}
                    type="button"
                    onClick={() => handleSelectCameraPreset(view.id)}
                    className={`whitespace-nowrap shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfb86b] ${
                      isActive
                        ? 'bg-[#dfb86b]/22 text-[#fae3ad]'
                        : 'text-[#b5b0a6] hover:bg-white/[0.06] hover:text-[#f4efe6]'
                    }`}
                  >
                    {view.label}
                  </button>
                );
              })}

              <span aria-hidden="true" className="mx-1 h-4 w-px bg-white/12" />

              {/* Harmonious Live Scroll Rhythm Control */}
              <button
                type="button"
                onClick={cycleFlowSpeed}
                aria-label={`Laufschrift-Rhythmus ändern (aktuell: ${flowLabel})`}
                title="Laufschrift-Geschwindigkeit (Sanft / Harmonisch / Fließend)"
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-full px-3 py-1.5 text-xs font-medium text-[#b5b0a6] transition-colors hover:bg-white/[0.06] hover:text-[#fae3ad] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfb86b]"
              >
                <Gauge className="h-3.5 w-3.5 text-[#8bc2f5]" aria-hidden="true" />
                {flowLabel}
              </button>

              <button
                type="button"
                onClick={() => setIsPaused((prev) => !prev)}
                aria-label={isPaused ? 'Schwebebewegung fortsetzen' : 'Schwebebewegung pausieren'}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-full px-3 py-1.5 text-xs font-medium text-[#b5b0a6] transition-colors hover:bg-white/[0.06] hover:text-[#f4efe6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfb86b]"
              >
                {isPaused ? (
                  <>
                    <Play className="h-3.5 w-3.5 text-[#f3d99b]" aria-hidden="true" />
                    {activePack.resumeLabel}
                  </>
                ) : (
                  <>
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    {activePack.pauseLabel}
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Subtle Anchor Cue to the Written Statement of Values Below the Angel */}
        <a
          href="#wertebekenntnis"
          className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-[11px] font-medium tracking-[0.04em] text-[#d6c297]/85 transition-colors hover:text-[#fff3d4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfb86b]"
        >
          <span>Gemeinsames Fundament &amp; Wertebekenntnis</span>
          <ChevronDown className="h-3.5 w-3.5 text-[#dfb86b]" aria-hidden="true" />
        </a>
        </div>
        </section>

        {/* Written Shared Foundation, Explicit Clarification & Dedication Directly Below the 3D Angel */}
        <WrittenFoundationSection
          activePack={activePack}
          isTranslated={activeLanguageId !== 'deutsch'}
          onOpenCompendiums={() => openModalToTab('compendiums')}
          onOpenLanguageSelector={() => setIsLanguageModalOpen(true)}
          onOpenPip={() => setIsPipOpen(true)}
        />
      </main>

      {/* Toggleable Floating Picture-in-Picture (Bild-in-Bild) Chronological Multi-Format Document Viewer */}
      <DocumentPipViewer
        isOpen={isPipOpen}
        documents={allChronologicalDocs}
        activeDocId={activePipDocId}
        onSelectDocId={setActivePipDocId}
        onClose={() => setIsPipOpen(false)}
        onAttachMultiFormatFiles={handleAttachMultiFormatFiles}
      />

      {/* Translucent Celestial-Glass Peace & Compendiums Modal */}
      <PeacePortalModal
        isOpen={isModalOpen}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onClose={() => setIsModalOpen(false)}
        modelStatus={modelStatus}
        onUploadGlb={handleUploadGlb}
        onResetProceduralAngel={handleResetProceduralAngel}
        translationPack={activePack}
        onOpenLanguageSelector={() => setIsLanguageModalOpen(true)}
        attachedPdfs={attachedLocalPdfs}
        onAttachMultiFormatFiles={handleAttachMultiFormatFiles}
        onOpenInPip={handleOpenInPip}
      />

      {/* Complete 237-Language Official World Languages & Live Transcription Selector */}
      <LanguageSelectorModal
        isOpen={isLanguageModalOpen}
        onClose={() => setIsLanguageModalOpen(false)}
        activeLanguageId={activeLanguageId}
        cachedLanguageIds={cachedLanguageIds}
        isTranslating={isTranslating}
        translatingLabel={translatingLabel}
        translationError={translationError}
        onSelectLanguage={selectLanguage}
        onResetDefault={resetToDefault}
        onClearError={clearError}
      />
    </div>
  );
}
