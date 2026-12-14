import { ChangeEvent, useMemo, useRef, useState } from 'react';
import {
  Download,
  ExternalLink,
  Eye,
  FileText,
  FolderPlus,
  PictureInPicture2,
  Search,
} from 'lucide-react';
import { ORIGINAL_PDFS, OriginalPdfRecord } from '../../data/registers/types';
import { formatBytes } from '../../utils/registerLogic';
import { downloadDedicationCertificatePdf } from '../../utils/pdfExporter';
import { PdfCanvasRenderer } from '../PdfCanvasRenderer';

export interface AttachedLocalPdf {
  id: string;
  name: string;
  sizeBytes: number;
  objectUrl: string;
}

interface OriginalPdfsViewProps {
  attachedPdfs: AttachedLocalPdf[];
  onAttachFiles: (files: FileList) => void;
  onNotify: (message: string) => void;
  onOpenInPip?: (originalPdfId: string) => void;
  onOpenLocalInPip?: (localDocId: string) => void;
}

export function OriginalPdfsView({
  attachedPdfs,
  onAttachFiles,
  onNotify,
  onOpenInPip,
  onOpenLocalInPip,
}: OriginalPdfsViewProps) {
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(ORIGINAL_PDFS[0].id);
  const [selectedAttachedId, setSelectedAttachedId] = useState<string | null>(null);
  const [showEmbeddedViewer, setShowEmbeddedViewer] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filteredPdfs = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('de-DE');
    if (!q) return ORIGINAL_PDFS;
    return ORIGINAL_PDFS.filter((p) => {
      const hay = `${p.code} ${p.titleDe} ${p.titleEn} ${p.summaryDe} ${p.summaryEn} ${p.sections.join(' ')} ${p.filename}`.toLocaleLowerCase('de-DE');
      return hay.includes(q);
    });
  }, [query]);

  const activePdf: OriginalPdfRecord = useMemo(() => {
    const found = filteredPdfs.find((p) => p.id === selectedId);
    if (found) return found;
    if (filteredPdfs.length > 0) return filteredPdfs[0];
    return ORIGINAL_PDFS[0];
  }, [filteredPdfs, selectedId]);

  const activeAttached = useMemo(
    () => attachedPdfs.find((a) => a.id === selectedAttachedId) ?? null,
    [attachedPdfs, selectedAttachedId],
  );

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onAttachFiles(e.target.files);
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-5">
      {/* Search & Utility Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#9b968d]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedAttachedId(null);
            }}
            placeholder="Original-PDFs durchsuchen…"
            aria-label="Original-PDFs durchsuchen"
            className="h-10 w-64 rounded-lg border border-white/14 bg-[#060a18] pr-3 pl-9 text-sm text-[#f4efe6] placeholder:text-[#86827a] focus:border-[#dfb86b]/55 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            multiple
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-white/16 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-[#e9e3d7] transition-colors hover:border-[#dfb86b]/45 hover:text-[#fae3ad]"
          >
            <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
            Weitere lokale PDF öffnen
          </button>

          <a
            href="/assets/aistudio/Praeambel_Vorschaltseite_Himmlische_Familie_DE_EN.pdf"
            download="Praeambel_Vorschaltseite_Himmlische_Familie_DE_EN.pdf"
            onClick={() => onNotify('Präambel-Vorschaltseite (PDF) wird heruntergeladen.')}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-white/16 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-[#e9e3d7] transition-colors hover:border-[#dfb86b]/45 hover:text-[#fae3ad]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Präambel-Vorschaltseite (PDF)
          </a>

          <button
            type="button"
            onClick={() => {
              downloadDedicationCertificatePdf();
              onNotify('Zweisprachige Widmungs-Urkunde (PDF) erstellt.');
            }}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-[#dfb86b]/45 bg-[#dfb86b]/14 px-3.5 py-2 text-xs font-medium text-[#fae3ad] transition-colors hover:bg-[#dfb86b]/24"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Widmungs-Urkunde (PDF)
          </button>
        </div>
      </div>

      {/* Master-Detail List & Original PDF Reader */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-2 lg:col-span-5">
          {attachedPdfs.length > 0 && (
            <div className="mb-3 space-y-1.5 border-b border-white/10 pb-3">
              <p className="px-1 text-xs text-[#dfb86b]">
                Zusätzlich lokal geöffnete PDFs ({attachedPdfs.length})
              </p>
              {attachedPdfs.map((pdf) => (
                <button
                  key={pdf.id}
                  type="button"
                  onClick={() => setSelectedAttachedId(pdf.id)}
                  className={`flex w-full items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                    selectedAttachedId === pdf.id
                      ? 'border-[#dfb86b]/50 bg-[#141d37] text-[#fff3d4]'
                      : 'border-white/10 bg-[#070c1b]/70 text-[#d8d3c8] hover:border-white/25'
                  }`}
                >
                  <span className="truncate text-sm font-medium">{pdf.name}</span>
                  <span className="shrink-0 text-xs text-[#9b968d] tabular-nums">
                    {formatBytes(pdf.sizeBytes)}
                  </span>
                </button>
              ))}
            </div>
          )}

          {filteredPdfs.map((pdf) => {
            const isSelected = !selectedAttachedId && activePdf.id === pdf.id;
            return (
              <button
                key={pdf.id}
                type="button"
                onClick={() => {
                  setSelectedAttachedId(null);
                  setSelectedId(pdf.id);
                  setShowEmbeddedViewer(false);
                }}
                className={`block w-full rounded-xl border px-4 py-3.5 text-left transition-colors ${
                  isSelected
                    ? 'border-[#dfb86b]/55 bg-[#141d37] text-[#fbf6ec]'
                    : 'border-white/10 bg-[#070c1b]/75 text-[#d7d2c6] hover:border-white/22 hover:bg-[#0d142a]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs text-[#b5ae9f]">
                  <span>
                    {pdf.code} · {pdf.categoryLabelDe}
                  </span>
                  <span className="tabular-nums">
                    {pdf.pages} S. · {formatBytes(pdf.sizeBytes)}
                  </span>
                </div>
                <p className="mt-1 font-display text-lg font-medium leading-snug text-[#fbf6ec]">
                  {pdf.titleDe}
                </p>
                <p className="mt-1 text-xs text-[#9e9a90] tabular-nums">
                  Stand: {pdf.date}
                </p>
              </button>
            );
          })}
          {filteredPdfs.length === 0 && (
            <div className="rounded-xl border border-white/10 bg-[#070c1b]/75 p-5 text-center text-xs text-[#9b968d]">
              Keine Original-PDFs passend zur Suche „{query}“ gefunden.
            </div>
          )}
        </div>

        <div className="rounded-xl border border-white/12 bg-[#070c1b]/88 p-5 sm:p-6 lg:col-span-7">
          {activeAttached ? (
            <div className="flex h-full flex-col space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <p className="text-xs text-[#dfb86b]">
                    Lokale PDF-Datei · Unverbindliche Sitzungsansicht
                  </p>
                  <h4 className="mt-1 font-display text-2xl font-medium text-[#fbf6ec]">
                    {activeAttached.name}
                  </h4>
                  <p className="mt-1 text-xs text-[#a5a096] tabular-nums">
                    {formatBytes(activeAttached.sizeBytes)} · Nur lokal im Browser
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {onOpenLocalInPip && (
                    <button
                      type="button"
                      onClick={() => onOpenLocalInPip(activeAttached.id)}
                      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#8bc2f5]/45 bg-[#8bc2f5]/12 px-3.5 py-2 text-xs font-medium text-[#d8ebff] transition-colors hover:border-[#dfb86b]/50 hover:text-[#fae3ad]"
                    >
                      <PictureInPicture2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Bild-in-Bild
                    </button>
                  )}
                  <a
                    href={activeAttached.objectUrl}
                    download={activeAttached.name}
                    className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-[#dfb86b]/45 bg-[#dfb86b]/14 px-4 py-2 text-xs font-medium text-[#fae3ad] hover:bg-[#dfb86b]/24"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Herunterladen
                  </a>
                </div>
              </div>
              <div className="h-[460px] w-full overflow-hidden rounded-lg border border-white/10">
                <PdfCanvasRenderer
                  url={activeAttached.objectUrl}
                  title={activeAttached.name}
                  filename={activeAttached.name}
                />
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
                <div className="space-y-1">
                  <p className="text-xs text-[#dfb86b] tabular-nums">
                    {activePdf.code} · {activePdf.pages} Seiten · {formatBytes(activePdf.sizeBytes)} · Stand {activePdf.date}
                  </p>
                  <h4 className="font-display text-2xl font-medium text-[#fbf6ec]">
                    {activePdf.titleDe}
                  </h4>
                  <p className="text-xs text-[#9cb0c9]">{activePdf.titleEn}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {onOpenInPip && (
                    <button
                      type="button"
                      onClick={() => onOpenInPip(activePdf.id)}
                      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#8bc2f5]/45 bg-[#8bc2f5]/12 px-3.5 py-2 text-xs font-medium text-[#d8ebff] transition-colors hover:border-[#dfb86b]/50 hover:text-[#fae3ad]"
                    >
                      <PictureInPicture2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Bild-in-Bild
                    </button>
                  )}

                  {activePdf.previewable !== false && (
                    <button
                      type="button"
                      onClick={() => setShowEmbeddedViewer((v) => !v)}
                      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/16 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-[#e9e3d7] transition-colors hover:border-[#dfb86b]/45 hover:text-[#fae3ad]"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      {showEmbeddedViewer ? 'Übersicht anzeigen' : 'Original-PDF Vorschau'}
                    </button>
                  )}

                  <a
                    href={activePdf.url}
                    download={activePdf.filename}
                    onClick={() =>
                      onNotify(`Original-PDF „${activePdf.filename}“ wird heruntergeladen.`)
                    }
                    className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#dfb86b]/50 bg-[#dfb86b]/18 px-4 py-2 text-xs font-medium text-[#fff2d2] transition-colors hover:bg-[#dfb86b]/28"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Original-PDF laden
                  </a>
                </div>
              </div>

              {showEmbeddedViewer && activePdf.previewable !== false ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-[#a8a49a]">
                    <span className="truncate font-code">{activePdf.filename}</span>
                    <a
                      href={activePdf.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#8bc2f5] hover:underline"
                    >
                      In neuem Tab öffnen
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </div>
                  <div className="h-[480px] w-full overflow-hidden rounded-lg border border-white/10">
                    <PdfCanvasRenderer
                      url={activePdf.url}
                      title={activePdf.titleDe}
                      filename={activePdf.filename}
                    />
                  </div>
                </div>
              ) : (
                <>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <p className="text-xs font-medium text-[#dfb86b]">
                        Unverbindlicher Inhalt (DE)
                      </p>
                      <p className="text-sm leading-relaxed text-[#e3ddd0]">
                        {activePdf.summaryDe}
                      </p>
                    </div>
                    <div className="space-y-1.5">
                      <p className="text-xs font-medium text-[#8bc2f5]">
                        Non-Binding Overview (EN)
                      </p>
                      <p className="text-sm leading-relaxed text-[#c2cfe0]">
                        {activePdf.summaryEn}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-medium text-[#b5b0a5]">
                      Vollständig integrierte Kapitel &amp; Register dieses Dokuments
                    </p>
                    <ul className="divide-y divide-white/10 border-y border-white/10 text-sm">
                      {activePdf.sections.map((sec, idx) => (
                        <li key={sec} className="flex items-baseline gap-3 py-2.5 text-[#ece6da]">
                          <span className="font-code text-xs text-[#dfb86b] tabular-nums">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span>{sec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-[#9b968d]">
                    <span className="inline-flex items-center gap-2 font-code">
                      <FileText className="h-3.5 w-3.5 text-[#dfb86b]" aria-hidden="true" />
                      {activePdf.filename}
                    </span>
                    <span className="tabular-nums">Zeitstempel: {activePdf.timestamp}</span>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
