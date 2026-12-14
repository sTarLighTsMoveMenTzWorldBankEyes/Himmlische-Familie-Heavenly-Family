import { ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownUp,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  FileImage,
  FileText,
  FolderPlus,
  Loader2,
  Maximize2,
  Minimize2,
  PictureInPicture2,
  Search,
  X,
} from 'lucide-react';
import {
  ChronologicalDocumentItem,
  ChronologicalSortOrder,
  DocumentFileFormat,
  filterChronologicalDocuments,
  formatChronologicalTimestamp,
  sortDocumentsChronologically,
} from '../data/chronologicalDocuments';
import { formatBytes } from '../utils/registerLogic';
import { PdfCanvasRenderer } from './PdfCanvasRenderer';

interface DocumentPipViewerProps {
  isOpen: boolean;
  documents: ChronologicalDocumentItem[];
  activeDocId: string | null;
  onSelectDocId: (id: string) => void;
  onClose: () => void;
  onAttachMultiFormatFiles: (files: FileList) => void;
  onLoadGlbFile?: (file: File) => void;
}

export function DocumentPipViewer({
  isOpen,
  documents,
  activeDocId,
  onSelectDocId,
  onClose,
  onAttachMultiFormatFiles,
}: DocumentPipViewerProps) {
  const [sortOrder, setSortOrder] = useState<ChronologicalSortOrder>('asc');
  const [formatFilter, setFormatFilter] = useState<'ALL' | DocumentFileFormat | 'LOCAL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);
  const [textContent, setTextContent] = useState<string>('');
  const [textLoading, setTextLoading] = useState(false);
  const [textError, setTextError] = useState<string | null>(null);
  const [textSearch, setTextSearch] = useState('');
  const [copiedText, setCopiedText] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const orderedDocs = useMemo(() => {
    const filtered = filterChronologicalDocuments(documents, searchQuery, formatFilter);
    return sortDocumentsChronologically(filtered, sortOrder);
  }, [documents, searchQuery, formatFilter, sortOrder]);

  const activeIndex = useMemo(() => {
    if (orderedDocs.length === 0) return -1;
    const idx = orderedDocs.findIndex((d) => d.id === activeDocId);
    return idx >= 0 ? idx : 0;
  }, [orderedDocs, activeDocId]);

  const activeDoc = activeIndex >= 0 ? orderedDocs[activeIndex] : null;

  // Keep activeDocId aligned if filters change
  useEffect(() => {
    if (isOpen && activeDoc && activeDoc.id !== activeDocId) {
      onSelectDocId(activeDoc.id);
    }
  }, [isOpen, activeDoc, activeDocId, onSelectDocId]);

  // Fetch Markdown / Text / JSON / CSV content cleanly when active document is text-based
  useEffect(() => {
    if (!isOpen || !activeDoc) return;
    if (activeDoc.previewKind !== 'markdown' && activeDoc.previewKind !== 'text') {
      setTextContent('');
      setTextError(null);
      setTextLoading(false);
      return;
    }

    const controller = new AbortController();
    setTextLoading(true);
    setTextError(null);
    setTextSearch('');

    fetch(activeDoc.url, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        return res.text();
      })
      .then((txt) => {
        setTextContent(txt);
        setTextLoading(false);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setTextError(
          err instanceof Error
            ? `Datei konnte nicht geladen werden (${err.message}).`
            : 'Datei konnte nicht geladen werden.',
        );
        setTextLoading(false);
      });

    return () => {
      controller.abort();
    };
  }, [isOpen, activeDoc]);

  // Keyboard navigation (Left/Right arrow to step chronologically, Escape to close)
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && orderedDocs.length > 1) {
        const nextIdx = (activeIndex + 1) % orderedDocs.length;
        onSelectDocId(orderedDocs[nextIdx].id);
      } else if (e.key === 'ArrowLeft' && orderedDocs.length > 1) {
        const prevIdx = (activeIndex - 1 + orderedDocs.length) % orderedDocs.length;
        onSelectDocId(orderedDocs[prevIdx].id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, activeIndex, orderedDocs, onSelectDocId, onClose]);

  const filteredTextLines = useMemo(() => {
    if (!textContent) return [];
    const lines = textContent.split(/\r?\n/);
    const q = textSearch.trim().toLocaleLowerCase('de-DE');
    if (!q) return lines;
    return lines.filter((line) => line.toLocaleLowerCase('de-DE').includes(q));
  }, [textContent, textSearch]);

  const availableFormats = useMemo(() => {
    const set = new Set<DocumentFileFormat>();
    documents.forEach((d) => set.add(d.format));
    return Array.from(set);
  }, [documents]);

  const localCount = useMemo(
    () => documents.filter((d) => d.source === 'local-session').length,
    [documents],
  );

  if (!isOpen) return null;

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onAttachMultiFormatFiles(e.target.files);
    }
    e.target.value = '';
  };

  const handlePrev = () => {
    if (orderedDocs.length <= 1) return;
    const prevIdx = (activeIndex - 1 + orderedDocs.length) % orderedDocs.length;
    onSelectDocId(orderedDocs[prevIdx].id);
  };

  const handleNext = () => {
    if (orderedDocs.length <= 1) return;
    const nextIdx = (activeIndex + 1) % orderedDocs.length;
    onSelectDocId(orderedDocs[nextIdx].id);
  };

  const handleCopyTextContent = async () => {
    if (!textContent) return;
    try {
      await navigator.clipboard.writeText(textContent);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = textContent;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedText(true);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedText(false);
      copyTimerRef.current = null;
    }, 2000);
  };

  const activeTime = activeDoc ? formatChronologicalTimestamp(activeDoc.timestampIso) : null;

  const renderFormatIcon = (format: DocumentFileFormat) => {
    if (format === 'IMAGE') return <FileImage className="h-3.5 w-3.5 text-[#8bc2f5]" aria-hidden="true" />;
    if (format === 'MD' || format === 'JSON' || format === 'CSV' || format === 'HTML') {
      return <FileCode2 className="h-3.5 w-3.5 text-[#8bc2f5]" aria-hidden="true" />;
    }
    return <FileText className="h-3.5 w-3.5 text-[#dfb86b]" aria-hidden="true" />;
  };

  const handleToggleSortOrder = () => {
    const nextOrder: ChronologicalSortOrder = sortOrder === 'asc' ? 'desc' : 'asc';
    setSortOrder(nextOrder);
    const nextFiltered = filterChronologicalDocuments(documents, searchQuery, formatFilter);
    const nextSorted = sortDocumentsChronologically(nextFiltered, nextOrder);
    if (nextSorted.length > 0) {
      onSelectDocId(nextSorted[0].id);
    }
  };

  return (
    <aside
      aria-label="Chronologische Bild-in-Bild Dokumentenansicht"
      data-testid="document-pip-viewer"
      data-pip-expanded={isExpanded ? 'true' : 'false'}
      className={`fixed z-30 flex flex-col overflow-hidden rounded-2xl border border-[#dfb86b]/42 bg-[#070d1f]/97 text-[#f4efe6] shadow-[0_24px_70px_rgba(0,0,0,0.78),0_0_24px_rgba(223,184,107,0.12)] transition-[width,height,top,bottom,left,right] duration-200 ${
        isExpanded
          ? 'inset-x-3 top-16 bottom-20 sm:left-auto sm:right-5 sm:top-[72px] sm:bottom-20 sm:w-[680px] xl:w-[780px]'
          : 'inset-x-3 top-16 bottom-20 sm:left-auto sm:top-auto sm:right-4 sm:bottom-20 sm:h-[620px] sm:w-[465px]'
      }`}
    >
      {/* Top PiP Title Bar */}
      <div className="flex items-center justify-between gap-2 border-b border-[#dfb86b]/20 bg-[#0a1229] px-3.5 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#dfb86b]/40 bg-[#dfb86b]/14 text-[#f3d99b]">
            <PictureInPicture2 className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="truncate font-display text-sm font-semibold tracking-wide text-[#fbf6ec] sm:text-base">
              Bild-in-Bild · Chronologisches Archiv
            </h2>
            <p className="truncate text-[11px] text-[#a9a49a] tabular-nums">
              {orderedDocs.length > 0
                ? `${activeIndex + 1} / ${orderedDocs.length} Dateien · Alle Formate mit Zeitstempel`
                : '0 passende Dateien'}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={handleToggleSortOrder}
            aria-label={
              sortOrder === 'asc'
                ? 'Chronologische Sortierung: Älteste zuerst. Klicken für Neueste zuerst.'
                : 'Chronologische Sortierung: Neueste zuerst. Klicken für Älteste zuerst.'
            }
            title={sortOrder === 'asc' ? 'Älteste → Neueste' : 'Neueste → Älteste'}
            className="inline-flex items-center gap-1 rounded-lg border border-white/12 bg-white/[0.04] px-2 py-1.5 text-[11px] font-medium text-[#d8ebff] transition-colors hover:border-[#dfb86b]/45 hover:text-[#fae3ad] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfb86b]"
          >
            <ArrowDownUp className="h-3 w-3 text-[#8bc2f5]" aria-hidden="true" />
            <span className="hidden sm:inline">
              {sortOrder === 'asc' ? 'Älteste → Neu' : 'Neu → Älteste'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-label={isExpanded ? 'Bild-in-Bild verkleinern' : 'Bild-in-Bild vergrößern'}
            className="hidden h-7 w-7 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-[#d7d2c6] transition-colors hover:border-[#dfb86b]/45 hover:text-[#fae3ad] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfb86b] sm:inline-flex"
          >
            {isExpanded ? (
              <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Bild-in-Bild schließen"
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-[#d7d2c6] transition-colors hover:border-[#dfb86b]/45 hover:bg-[#dfb86b]/15 hover:text-[#fff6e0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfb86b]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Format Filters, Search & Local Multi-Format Attachment Bar */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-white/10 bg-[#060b19] px-3 py-2">
        <div className="relative min-w-[130px] flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#8c877e]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Datei, Datum, Format…"
            aria-label="Chronologische Dateien durchsuchen"
            className="h-7 w-full rounded-md border border-white/12 bg-[#0b1228] pr-2 pl-7 text-xs text-[#f4efe6] placeholder:text-[#7c7870] focus:border-[#dfb86b]/55 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1 overflow-x-auto">
          <button
            type="button"
            onClick={() => setFormatFilter('ALL')}
            className={`whitespace-nowrap rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
              formatFilter === 'ALL'
                ? 'bg-[#dfb86b]/22 text-[#fae3ad]'
                : 'text-[#a6a197] hover:bg-white/[0.05] hover:text-[#f4efe6]'
            }`}
          >
            Alle ({documents.length})
          </button>
          {availableFormats.map((fmt) => (
            <button
              key={fmt}
              type="button"
              onClick={() => setFormatFilter(fmt)}
              className={`whitespace-nowrap rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                formatFilter === fmt
                  ? 'bg-[#8bc2f5]/22 text-[#d8ebff]'
                  : 'text-[#a6a197] hover:bg-white/[0.05] hover:text-[#f4efe6]'
              }`}
            >
              {fmt}
            </button>
          ))}
          {localCount > 0 && (
            <button
              type="button"
              onClick={() => setFormatFilter('LOCAL')}
              className={`whitespace-nowrap rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                formatFilter === 'LOCAL'
                  ? 'bg-[#dfb86b]/22 text-[#fae3ad]'
                  : 'text-[#a6a197] hover:bg-white/[0.05] hover:text-[#f4efe6]'
              }`}
            >
              Lokal ({localCount})
            </button>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.md,.markdown,.txt,.json,.csv,.html,.htm,.png,.jpg,.jpeg,.webp,.gif,.svg,.glb,.gltf"
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-[#dfb86b]/40 bg-[#dfb86b]/14 px-2 py-1 text-[11px] font-medium text-[#fae3ad] transition-colors hover:bg-[#dfb86b]/24 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfb86b]"
        >
          <FolderPlus className="h-3 w-3" aria-hidden="true" />
          + Datei
        </button>
      </div>

      {/* Chronological Timeline Strip with Timestamps & Stepper */}
      <div className="flex items-center gap-1.5 border-b border-white/10 bg-[#080f24] px-2.5 py-2">
        <button
          type="button"
          onClick={handlePrev}
          disabled={orderedDocs.length <= 1}
          aria-label="Vorheriges chronologisches Dokument"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-white/12 bg-white/[0.04] text-[#e8e2d6] transition-colors hover:border-[#dfb86b]/45 hover:text-[#fae3ad] disabled:opacity-35"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>

        <div
          className="celestial-scroll flex flex-1 items-center gap-1.5 overflow-x-auto pb-0.5"
          role="listbox"
          aria-label="Chronologische Dokumentenliste"
        >
          {orderedDocs.map((doc) => {
            const isSelected = activeDoc?.id === doc.id;
            const ts = formatChronologicalTimestamp(doc.timestampIso);
            return (
              <button
                key={doc.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => onSelectDocId(doc.id)}
                className={`flex shrink-0 flex-col rounded-lg border px-2.5 py-1.5 text-left transition-colors ${
                  isSelected
                    ? 'border-[#dfb86b]/65 bg-[#162040] text-[#fff4d6]'
                    : 'border-white/10 bg-[#0a1126] text-[#c7c2b7] hover:border-white/25 hover:text-[#f4efe6]'
                }`}
              >
                <span className="flex items-center gap-1.5 text-[10px] font-medium tabular-nums">
                  <span className="font-code text-[#dfb86b]">{doc.format}</span>
                  <span className="text-[#8bc2f5]">{ts.dateLabel}</span>
                </span>
                <span className="max-w-[155px] truncate text-[11px] font-medium">
                  {doc.titleDe}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleNext}
          disabled={orderedDocs.length <= 1}
          aria-label="Nächstes chronologisches Dokument"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-white/12 bg-white/[0.04] text-[#e8e2d6] transition-colors hover:border-[#dfb86b]/45 hover:text-[#fae3ad] disabled:opacity-35"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Active Document Metadata Strip with Exact Timestamp & Quick Actions */}
      {activeDoc && activeTime ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0b132b] px-3.5 py-2">
            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <span className="inline-flex items-center gap-1 font-code text-[#dfb86b]">
                  {renderFormatIcon(activeDoc.format)}
                  {activeDoc.orderCode} · .{activeDoc.format}
                </span>
                <span className="inline-flex items-center gap-1 text-[#9cc9f7] tabular-nums">
                  <Clock className="h-3 w-3" aria-hidden="true" />
                  {activeTime.fullLabel}
                </span>
                <span className="text-[#9e9a90] tabular-nums">
                  {formatBytes(activeDoc.sizeBytes)}
                </span>
              </div>
              <p className="truncate text-xs font-medium text-[#fbf6ec]" title={activeDoc.titleDe}>
                {activeDoc.titleDe}
              </p>
              <p className="truncate text-[10px] text-[#9b968d]">
                {activeDoc.timestampSourceDe} · {activeDoc.detailLabelDe}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <a
                href={activeDoc.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${activeDoc.filename} in neuem Tab öffnen`}
                className="inline-flex items-center gap-1 rounded-md border border-white/14 bg-white/[0.04] px-2 py-1 text-[11px] font-medium text-[#d8ebff] transition-colors hover:border-[#dfb86b]/45 hover:text-[#fae3ad]"
              >
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
                Tab
              </a>
              <a
                href={activeDoc.url}
                download={activeDoc.filename}
                aria-label={`${activeDoc.filename} herunterladen`}
                className="inline-flex items-center gap-1 rounded-md border border-[#dfb86b]/45 bg-[#dfb86b]/16 px-2.5 py-1 text-[11px] font-medium text-[#fae3ad] transition-colors hover:bg-[#dfb86b]/26"
              >
                <Download className="h-3 w-3" aria-hidden="true" />
                Laden
              </a>
            </div>
          </div>

          {/* Live Multi-Format Preview Stage */}
          <div className="relative flex flex-1 flex-col overflow-hidden bg-[#050916]">
            {(activeDoc.previewKind === 'pdf' || activeDoc.previewKind === 'pdf-large') && (
              <PdfCanvasRenderer
                key={activeDoc.id}
                url={activeDoc.url}
                title={activeDoc.titleDe}
                filename={activeDoc.filename}
                compact={!isExpanded}
              />
            )}

            {(activeDoc.previewKind === 'markdown' || activeDoc.previewKind === 'text') && (
              <div className="flex flex-1 flex-col overflow-hidden">
                <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-[#081026] px-3 py-1.5">
                  <input
                    type="search"
                    value={textSearch}
                    onChange={(e) => setTextSearch(e.target.value)}
                    placeholder="Im Dokumenttext suchen…"
                    aria-label="Im Dokumenttext suchen"
                    className="h-7 flex-1 rounded-md border border-white/12 bg-[#050916] px-2.5 text-xs text-[#f4efe6] placeholder:text-[#7c7870] focus:border-[#dfb86b]/55 focus:outline-none"
                  />
                  <span className="shrink-0 font-code text-[10px] text-[#9b968d] tabular-nums">
                    {filteredTextLines.length} Zeilen
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyTextContent}
                    disabled={!textContent}
                    className="inline-flex shrink-0 items-center gap-1 rounded-md border border-white/14 bg-white/[0.04] px-2 py-1 text-[11px] text-[#e4dfd4] hover:border-[#dfb86b]/45 hover:text-[#fae3ad] disabled:opacity-40"
                  >
                    {copiedText ? (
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

                <div
                  data-testid="pip-text-reader"
                  className="celestial-scroll flex-1 overflow-y-auto p-4 font-code text-xs leading-relaxed text-[#e6e0d4]"
                >
                  {textLoading ? (
                    <div className="flex h-full items-center justify-center gap-2 text-[#9cc9f7]">
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Dokument wird geladen…</span>
                    </div>
                  ) : textError ? (
                    <p className="text-[#f6b88e]">{textError}</p>
                  ) : (
                    <pre className="whitespace-pre-wrap break-words font-code text-[11.5px] leading-relaxed text-[#e6e0d4]">
                      {filteredTextLines.slice(0, 1200).join('\n')}
                      {filteredTextLines.length > 1200
                        ? `\n\n… (${filteredTextLines.length - 1200} weitere Zeilen über Suche filterbar oder via Download vollständig abrufbar)`
                        : ''}
                    </pre>
                  )}
                </div>
              </div>
            )}

            {activeDoc.previewKind === 'image' && (
              <div className="flex flex-1 items-center justify-center overflow-auto bg-[#040712] p-4">
                <img
                  src={activeDoc.url}
                  alt={activeDoc.titleDe}
                  className="max-h-full max-w-full rounded-lg border border-white/12 object-contain"
                />
              </div>
            )}

            {activeDoc.previewKind === 'other' && (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
                <FileText className="h-8 w-8 text-[#dfb86b]" aria-hidden="true" />
                <p className="font-display text-base text-[#fbf6ec]">{activeDoc.filename}</p>
                <p className="max-w-xs text-xs text-[#bdb7ab]">{activeDoc.summaryDe}</p>
                <a
                  href={activeDoc.url}
                  download={activeDoc.filename}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#dfb86b]/50 bg-[#dfb86b]/18 px-3.5 py-2 text-xs font-medium text-[#fae3ad]"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Datei herunterladen
                </a>
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center text-xs text-[#9b968d]">
          <p>Keine Dokumente für den gewählten Filter gefunden.</p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setFormatFilter('ALL');
            }}
            className="rounded-md border border-[#dfb86b]/45 bg-[#dfb86b]/14 px-3 py-1.5 text-xs text-[#fae3ad]"
          >
            Filter zurücksetzen
          </button>
        </div>
      )}
    </aside>
  );
}
