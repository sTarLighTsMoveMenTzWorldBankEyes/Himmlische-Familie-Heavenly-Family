import { FormEvent, useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Download,
  ExternalLink,
  Loader2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface PdfCanvasRendererProps {
  url: string;
  title: string;
  filename: string;
  compact?: boolean;
}

export function PdfCanvasRenderer({
  url,
  title,
  filename,
  compact = false,
}: PdfCanvasRendererProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pdfDocRef = useRef<pdfjsLib.PDFDocumentProxy | null>(null);

  const [numPages, setNumPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageInput, setPageInput] = useState('1');
  const [zoom, setZoom] = useState(1);
  const [containerWidth, setContainerWidth] = useState(420);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [pageRendered, setPageRendered] = useState(false);

  // Track container width so every PDF page fits cleanly without horizontal clipping
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const measure = () => {
      const w = Math.max(240, Math.floor(el.clientWidth - 20));
      setContainerWidth(w);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Keep page input field synchronized with active page number
  useEffect(() => {
    setPageInput(String(pageNumber));
  }, [pageNumber]);

  // Load PDF document via HTTP byte-range streaming (handles up to 17,033+ pages smoothly),
  // with automatic fallback to standard fetch if a range request is ever unavailable.
  useEffect(() => {
    let cancelled = false;
    let activeTask: pdfjsLib.PDFDocumentLoadingTask | null = null;

    setStatus('loading');
    setErrorMessage(null);
    setPageRendered(false);
    setNumPages(0);
    setPageNumber(1);
    setPageInput('1');
    setZoom(1);

    const openDocument = (disableRange: boolean) => {
      const loadingTask = pdfjsLib.getDocument({
        url,
        disableAutoFetch: !disableRange,
        disableRange,
        disableStream: false,
        rangeChunkSize: 65536 * 4,
        verbosity: pdfjsLib.VerbosityLevel.ERRORS,
      });
      activeTask = loadingTask;

      loadingTask.promise
        .then((doc) => {
          if (cancelled) {
            doc.cleanup().catch(() => {});
            return;
          }
          pdfDocRef.current?.cleanup().catch(() => {});
          pdfDocRef.current = doc;
          setNumPages(doc.numPages);
          setPageNumber(1);
          setStatus('ready');
        })
        .catch((err) => {
          if (cancelled) return;
          if (!disableRange) {
            loadingTask.destroy().catch(() => {});
            openDocument(true);
            return;
          }
          setStatus('error');
          setErrorMessage(
            err instanceof Error
              ? `PDF-Vorschau konnte nicht geladen werden (${err.message}).`
              : 'PDF-Vorschau konnte nicht geladen werden.',
          );
        });
    };

    openDocument(false);

    return () => {
      cancelled = true;
      if (pdfDocRef.current) {
        pdfDocRef.current.cleanup().catch(() => {});
        pdfDocRef.current = null;
      }
      if (activeTask) {
        activeTask.destroy().catch(() => {});
      }
    };
  }, [url]);

  // Render active page onto high-DPI canvas
  useEffect(() => {
    const doc = pdfDocRef.current;
    const canvas = canvasRef.current;
    if (status !== 'ready' || !doc || !canvas || pageNumber < 1 || pageNumber > numPages) {
      return;
    }

    let cancelled = false;
    let renderTask: pdfjsLib.RenderTask | null = null;
    setPageRendered(false);

    doc
      .getPage(pageNumber)
      .then((page) => {
        if (cancelled) return;
        const baseViewport = page.getViewport({ scale: 1 });
        const fitScale = Math.max(0.35, Math.min(2.6, (containerWidth / baseViewport.width) * zoom));
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const viewport = page.getViewport({ scale: fitScale });
        const outputViewport = page.getViewport({ scale: fitScale * dpr });

        canvas.width = Math.max(1, Math.floor(outputViewport.width));
        canvas.height = Math.max(1, Math.floor(outputViewport.height));
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        renderTask = page.render({
          canvasContext: ctx,
          viewport: outputViewport,
          canvas,
        });

        return renderTask.promise.then(() => {
          if (!cancelled) {
            setPageRendered(true);
          }
        });
      })
      .catch((err) => {
        if (cancelled) return;
        const name = err instanceof Error ? err.name : '';
        if (name === 'RenderingCancelledException') return;
        setErrorMessage(
          err instanceof Error ? err.message : 'PDF-Seite konnte nicht gerendert werden.',
        );
      });

    return () => {
      cancelled = true;
      if (renderTask) {
        try {
          renderTask.cancel();
        } catch {
          // Ignore cancellation error
        }
      }
    };
  }, [status, numPages, pageNumber, containerWidth, zoom]);

  const canPrev = pageNumber > 1;
  const canNext = pageNumber < numPages;
  const isLargeArchive = numPages > 20;

  const commitPageJump = (rawValue: string) => {
    if (numPages <= 0) return;
    const parsed = Number.parseInt(rawValue, 10);
    if (Number.isFinite(parsed)) {
      const clamped = Math.max(1, Math.min(numPages, parsed));
      setPageNumber(clamped);
      setPageInput(String(clamped));
    } else {
      setPageInput(String(pageNumber));
    }
  };

  const handlePageJumpSubmit = (e: FormEvent) => {
    e.preventDefault();
    commitPageJump(pageInput);
  };

  return (
    <div
      data-testid="pdf-canvas-renderer"
      data-pdf-status={status}
      data-pdf-pages={numPages}
      data-pdf-page={pageNumber}
      data-pdf-rendered={pageRendered ? 'true' : 'false'}
      className="flex h-full w-full flex-1 flex-col overflow-hidden bg-[#060b19]"
    >
      {/* Compact Page, Direct Page-Jump & Zoom Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#091127] px-2.5 py-1.5 text-[11px]">
        <div className="flex items-center gap-1">
          {isLargeArchive && (
            <button
              type="button"
              onClick={() => setPageNumber(1)}
              disabled={!canPrev}
              aria-label="Zur ersten PDF-Seite"
              title="Erste Seite"
              className="flex h-6 w-6 items-center justify-center rounded border border-white/12 bg-white/[0.04] text-[#e8e2d6] transition-colors hover:border-[#dfb86b]/50 hover:text-[#fae3ad] disabled:opacity-35"
            >
              <ChevronsLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
            disabled={!canPrev}
            aria-label="Vorherige PDF-Seite"
            className="flex h-6 w-6 items-center justify-center rounded border border-white/12 bg-white/[0.04] text-[#e8e2d6] transition-colors hover:border-[#dfb86b]/50 hover:text-[#fae3ad] disabled:opacity-35"
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          {numPages > 0 ? (
            <form onSubmit={handlePageJumpSubmit} className="flex items-center gap-1 px-1">
              <span className="font-code text-[10px] text-[#9b968d]">S.</span>
              <input
                type="text"
                inputMode="numeric"
                value={pageInput}
                onChange={(e) => setPageInput(e.target.value.replace(/[^0-9]/g, ''))}
                onBlur={() => commitPageJump(pageInput)}
                aria-label={`Seitenzahl eingeben (1 bis ${numPages})`}
                className="h-6 w-14 rounded border border-white/15 bg-[#050916] px-1.5 text-center font-code text-[11px] text-[#fbf6ec] tabular-nums focus:border-[#dfb86b]/60 focus:outline-none"
              />
              <span className="font-code text-[11px] text-[#d7d2c6] tabular-nums">
                / {numPages.toLocaleString('de-DE')}
              </span>
            </form>
          ) : (
            <span className="px-1.5 font-code text-[11px] text-[#e9e3d7]">Lädt…</span>
          )}

          <button
            type="button"
            onClick={() => setPageNumber((p) => Math.min(numPages, p + 1))}
            disabled={!canNext}
            aria-label="Nächste PDF-Seite"
            className="flex h-6 w-6 items-center justify-center rounded border border-white/12 bg-white/[0.04] text-[#e8e2d6] transition-colors hover:border-[#dfb86b]/50 hover:text-[#fae3ad] disabled:opacity-35"
          >
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          {isLargeArchive && (
            <button
              type="button"
              onClick={() => setPageNumber(numPages)}
              disabled={!canNext}
              aria-label="Zur letzten PDF-Seite"
              title="Letzte Seite"
              className="flex h-6 w-6 items-center justify-center rounded border border-white/12 bg-white/[0.04] text-[#e8e2d6] transition-colors hover:border-[#dfb86b]/50 hover:text-[#fae3ad] disabled:opacity-35"
            >
              <ChevronsRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.6, Number((z - 0.15).toFixed(2))))}
            aria-label="PDF verkleinern"
            className="flex h-6 w-6 items-center justify-center rounded border border-white/12 bg-white/[0.04] text-[#d7d2c6] hover:border-[#dfb86b]/50 hover:text-[#fae3ad]"
          >
            <ZoomOut className="h-3 w-3" aria-hidden="true" />
          </button>
          <span className="w-10 text-center font-code text-[10px] text-[#9cc9f7] tabular-nums">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.0, Number((z + 0.15).toFixed(2))))}
            aria-label="PDF vergrößern"
            className="flex h-6 w-6 items-center justify-center rounded border border-white/12 bg-white/[0.04] text-[#d7d2c6] hover:border-[#dfb86b]/50 hover:text-[#fae3ad]"
          >
            <ZoomIn className="h-3 w-3" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Scrollable High-DPI Canvas Viewport */}
      <div
        ref={containerRef}
        className={`celestial-scroll relative flex flex-1 items-start justify-center overflow-auto bg-[#0c1324] ${
          compact ? 'p-2.5' : 'p-4'
        }`}
      >
        {status === 'error' ? (
          <div className="my-auto flex max-w-sm flex-col items-center gap-3 rounded-xl border border-white/12 bg-[#080f24] p-5 text-center">
            <p className="text-xs text-[#f6b88e]">{errorMessage}</p>
            <div className="flex flex-wrap justify-center gap-2">
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/[0.05] px-3 py-1.5 text-xs text-[#d8ebff]"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                In neuem Tab öffnen
              </a>
              <a
                href={url}
                download={filename}
                className="inline-flex items-center gap-1 rounded-md border border-[#dfb86b]/45 bg-[#dfb86b]/18 px-3 py-1.5 text-xs text-[#fae3ad]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Download
              </a>
            </div>
          </div>
        ) : (
          <div className="relative flex flex-col items-center">
            {(!pageRendered || status === 'loading') && (
              <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-[#8bc2f5]/30 bg-[#081026]/95 px-3 py-1 text-[11px] text-[#9cc9f7]">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#dfb86b]" aria-hidden="true" />
                <span>
                  {numPages > 0
                    ? `PDF-Seite ${pageNumber.toLocaleString('de-DE')} von ${numPages.toLocaleString('de-DE')} wird gerendert…`
                    : 'PDF-Dokument wird gestreamt…'}
                </span>
              </div>
            )}
            <canvas
              ref={canvasRef}
              aria-label={`PDF-Seite ${pageNumber} von ${title}`}
              className="rounded shadow-[0_8px_28px_rgba(0,0,0,0.55)]"
            />
          </div>
        )}
      </div>
    </div>
  );
}
