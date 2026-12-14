import { Fragment, ReactNode, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Download,
  FileCode2,
  GitBranch,
  Layers,
  Search,
} from 'lucide-react';
import { DP_MASTERBOOK, MasterbookChapter } from '../../data/registers/types';
import {
  filterMasterbookChapters,
  filterRawConcepts,
  paginateItems,
  RawConceptFileTypeFilter,
} from '../../utils/registerLogic';
import { PaginationBar } from './PaginationBar';

type MasterbookSectionMode = 'chapters' | 'raw' | 'index-matrix' | 'corpora-rota';

interface DpMasterbookViewProps {
  onNotify?: (message: string) => void;
}

/**
 * Renders inline Markdown (**bold**, *italic*, `code`) safely as React nodes without innerHTML.
 */
function renderInlineMarkdown(text: string): ReactNode[] {
  const tokens: ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*\n]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      tokens.push(
        <strong key={keyIdx} className="font-semibold text-[#fbf6ec]">
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      tokens.push(
        <code
          key={keyIdx}
          className="rounded bg-white/[0.07] px-1.5 py-0.5 font-code text-[12px] text-[#fae3ad]"
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      tokens.push(
        <em key={keyIdx} className="italic text-[#dce5f2]">
          {token.slice(1, -1)}
        </em>,
      );
    } else {
      tokens.push(token);
    }
    keyIdx += 1;
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex));
  }
  return tokens;
}

function parseTableRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  return trimmed.split('|').map((cell) => cell.trim());
}

function isTableSeparator(line: string): boolean {
  const trimmed = line.trim();
  return /^\|?[\s:-]+(\|[\s:-]+)+\|?$/.test(trimmed);
}

/**
 * Safe block-level Markdown renderer for verbatim DP Masterbook chapters.
 */
function SafeMarkdownContent({ markdown }: { markdown: string }) {
  const blocks = useMemo(() => {
    const lines = markdown.replace(/\r\n/g, '\n').split('\n');
    const nodes: ReactNode[] = [];
    let i = 0;
    let blockKey = 0;

    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();

      if (!trimmed) {
        i += 1;
        continue;
      }

      // Fenced code block
      if (trimmed.startsWith('```')) {
        const codeLines: string[] = [];
        i += 1;
        while (i < lines.length && !lines[i].trim().startsWith('```')) {
          codeLines.push(lines[i]);
          i += 1;
        }
        i += 1; // skip closing fence
        nodes.push(
          <pre
            key={blockKey++}
            className="celestial-scroll overflow-x-auto rounded-lg border border-white/10 bg-[#040712] p-3.5 font-code text-xs leading-relaxed text-[#d6dfee]"
          >
            <code>{codeLines.join('\n')}</code>
          </pre>,
        );
        continue;
      }

      // Horizontal rule
      if (/^[-*_]{3,}$/.test(trimmed)) {
        nodes.push(<hr key={blockKey++} className="border-white/10 my-3" />);
        i += 1;
        continue;
      }

      // Headings
      const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
      if (headingMatch) {
        const level = headingMatch[1].length;
        const headingText = headingMatch[2];
        if (level <= 2) {
          nodes.push(
            <h5
              key={blockKey++}
              className="pt-2 font-display text-xl font-medium text-[#fae3ad]"
            >
              {renderInlineMarkdown(headingText)}
            </h5>,
          );
        } else if (level === 3) {
          nodes.push(
            <h6
              key={blockKey++}
              className="pt-1.5 font-display text-lg font-medium text-[#fbf6ec]"
            >
              {renderInlineMarkdown(headingText)}
            </h6>,
          );
        } else {
          nodes.push(
            <p key={blockKey++} className="pt-1 text-sm font-semibold text-[#8bc2f5]">
              {renderInlineMarkdown(headingText)}
            </p>,
          );
        }
        i += 1;
        continue;
      }

      // Markdown table
      if (trimmed.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
        const headers = parseTableRow(trimmed);
        i += 2;
        const rows: string[][] = [];
        while (i < lines.length && lines[i].trim().includes('|') && lines[i].trim() !== '') {
          rows.push(parseTableRow(lines[i]));
          i += 1;
        }
        nodes.push(
          <div
            key={blockKey++}
            className="overflow-x-auto rounded-lg border border-white/12 bg-[#050916]"
          >
            <table className="w-full min-w-[460px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-white/12 bg-[#0c142a] font-medium text-[#e6e0d4]">
                  {headers.map((h, hIdx) => (
                    <th key={hIdx} className="px-3 py-2">
                      {renderInlineMarkdown(h)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8">
                {rows.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-white/[0.02]">
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="px-3 py-2 text-[#cec8bc] align-top">
                        {renderInlineMarkdown(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>,
        );
        continue;
      }

      // Blockquote
      if (trimmed.startsWith('>')) {
        const quoteLines: string[] = [];
        while (i < lines.length && lines[i].trim().startsWith('>')) {
          quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
          i += 1;
        }
        nodes.push(
          <blockquote
            key={blockKey++}
            className="rounded-lg border border-[#dfb86b]/25 bg-[#0d152c]/80 px-4 py-3 text-xs italic leading-relaxed text-[#e6dfd1]"
          >
            {quoteLines.map((ql, idx) => (
              <Fragment key={idx}>
                {idx > 0 && <br />}
                {renderInlineMarkdown(ql)}
              </Fragment>
            ))}
          </blockquote>,
        );
        continue;
      }

      // Unordered list
      if (/^[-*•]\s+/.test(trimmed)) {
        const items: string[] = [];
        while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
          items.push(lines[i].trim().replace(/^[-*•]\s+/, ''));
          i += 1;
        }
        nodes.push(
          <ul key={blockKey++} className="list-disc space-y-1 pl-5 text-sm text-[#dbd5c8]">
            {items.map((item, idx) => (
              <li key={idx} className="leading-relaxed">
                {renderInlineMarkdown(item)}
              </li>
            ))}
          </ul>,
        );
        continue;
      }

      // Ordered list
      if (/^\d+\.\s+/.test(trimmed)) {
        const items: string[] = [];
        while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
          items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
          i += 1;
        }
        nodes.push(
          <ol key={blockKey++} className="list-decimal space-y-1 pl-5 text-sm text-[#dbd5c8]">
            {items.map((item, idx) => (
              <li key={idx} className="leading-relaxed">
                {renderInlineMarkdown(item)}
              </li>
            ))}
          </ol>,
        );
        continue;
      }

      // Regular paragraph (consume contiguous plain lines)
      const paraLines: string[] = [];
      while (
        i < lines.length &&
        lines[i].trim() !== '' &&
        !lines[i].trim().startsWith('#') &&
        !lines[i].trim().startsWith('```') &&
        !lines[i].trim().startsWith('>') &&
        !/^[-*•]\s+/.test(lines[i].trim()) &&
        !/^\d+\.\s+/.test(lines[i].trim()) &&
        !/^[-*_]{3,}$/.test(lines[i].trim()) &&
        !(
          lines[i].trim().includes('|') &&
          i + 1 < lines.length &&
          isTableSeparator(lines[i + 1])
        )
      ) {
        paraLines.push(lines[i].trim());
        i += 1;
      }

      if (paraLines.length > 0) {
        nodes.push(
          <p key={blockKey++} className="text-sm leading-relaxed text-[#dbd5c8]">
            {paraLines.map((pl, idx) => (
              <Fragment key={idx}>
                {idx > 0 && <br />}
                {renderInlineMarkdown(pl)}
              </Fragment>
            ))}
          </p>,
        );
      } else {
        // Safety advance to avoid infinite loops on unexpected markdown syntax
        nodes.push(
          <p key={blockKey++} className="text-sm leading-relaxed text-[#dbd5c8]">
            {renderInlineMarkdown(trimmed)}
          </p>,
        );
        i += 1;
      }
    }

    return nodes;
  }, [markdown]);

  return <div className="space-y-3">{blocks}</div>;
}

export function DpMasterbookView({ onNotify }: DpMasterbookViewProps) {
  const [sectionMode, setSectionMode] = useState<MasterbookSectionMode>('chapters');
  const [chapterQuery, setChapterQuery] = useState('');
  const [selectedChapterNumber, setSelectedChapterNumber] = useState<number>(1);
  const [rawQuery, setRawQuery] = useState('');
  const [rawFileType, setRawFileType] = useState<RawConceptFileTypeFilter>('all');
  const [rawPage, setRawPage] = useState(1);
  const [rawPageSize, setRawPageSize] = useState<number | 'all'>(25);

  const readerTopRef = useRef<HTMLDivElement | null>(null);

  const filteredChapters = useMemo(
    () => filterMasterbookChapters(DP_MASTERBOOK.chapters, chapterQuery),
    [chapterQuery],
  );

  const activeChapter: MasterbookChapter = useMemo(() => {
    const exact = filteredChapters.find((c) => c.number === selectedChapterNumber);
    if (exact) return exact;
    if (filteredChapters.length > 0) return filteredChapters[0];
    return DP_MASTERBOOK.chapters[0];
  }, [filteredChapters, selectedChapterNumber]);

  const activeCrossRefs = useMemo(() => {
    const numStr = String(activeChapter.number).padStart(2, '0');
    const key = `Konzept ${numStr}`;
    const outgoing =
      DP_MASTERBOOK.crossReferences.outgoing.find((r) => r.from === key)?.references ?? [];
    const incoming =
      DP_MASTERBOOK.crossReferences.incoming.find((r) => r.concept === key)?.referencedBy ?? [];
    return { outgoing, incoming };
  }, [activeChapter.number]);

  const rawFileTypeCounts = useMemo(() => {
    const counts: Record<string, number> = { md: 0, html: 0, txt: 0, pdf: 0 };
    for (const item of DP_MASTERBOOK.rawConcepts) {
      if (item.fileType in counts) {
        counts[item.fileType] += 1;
      }
    }
    return counts;
  }, []);

  const filteredRawConcepts = useMemo(
    () => filterRawConcepts(DP_MASTERBOOK.rawConcepts, rawQuery, rawFileType),
    [rawQuery, rawFileType],
  );

  const pagedRawConcepts = useMemo(
    () => paginateItems(filteredRawConcepts, rawPage, rawPageSize),
    [filteredRawConcepts, rawPage, rawPageSize],
  );

  const jumpToChapter = (chapterNum: number) => {
    const clamped = Math.min(Math.max(1, chapterNum), DP_MASTERBOOK.chapters.length);
    setChapterQuery('');
    setSelectedChapterNumber(clamped);
    setSectionMode('chapters');
    window.requestAnimationFrame(() => {
      readerTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  };

  const chapterIndex = DP_MASTERBOOK.chapters.findIndex((c) => c.number === activeChapter.number);
  const prevChapter = chapterIndex > 0 ? DP_MASTERBOOK.chapters[chapterIndex - 1] : null;
  const nextChapter =
    chapterIndex >= 0 && chapterIndex < DP_MASTERBOOK.chapters.length - 1
      ? DP_MASTERBOOK.chapters[chapterIndex + 1]
      : null;

  return (
    <div className="space-y-6">
      {/* Header Banner: MyVision from Daniel Pohl · DP Masterbook v2.3 */}
      <section
        aria-label="MyVision from Daniel Pohl – DP Masterbook v2.3"
        className="rounded-xl border border-[#dfb86b]/32 bg-[#0c142b]/92 p-5 space-y-4"
      >
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div className="space-y-1.5">
            <p className="text-xs tracking-[0.06em] text-[#dfb86b]">
              {DP_MASTERBOOK.meta.visionLabel} · {DP_MASTERBOOK.meta.documentId} ·{' '}
              <span className="font-code tabular-nums">Stand {DP_MASTERBOOK.meta.created}</span>
            </p>
            <h3 className="font-display text-2xl font-medium text-[#fbf6ec] sm:text-[1.7rem]">
              DP MASTERBOOK — {DP_MASTERBOOK.meta.version}
            </h3>
            <p className="text-xs leading-relaxed text-[#cec8bc] max-w-4xl">
              {DP_MASTERBOOK.meta.foreword}
            </p>
          </div>

          <a
            href={DP_MASTERBOOK.meta.downloadUrl}
            download={DP_MASTERBOOK.meta.downloadFilename}
            onClick={() =>
              onNotify?.('DP Masterbook v2.3 (.md · ohne Kontakt-E-Mails) wird heruntergeladen.')
            }
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-[#dfb86b]/55 bg-[#dfb86b]/18 px-4 py-2.5 text-xs font-medium text-[#fff3d4] transition-colors hover:bg-[#dfb86b]/28 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfb86b]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Masterbook v2.3 (.md) laden
          </a>
        </div>

        {/* Key Metadata Strip */}
        <div className="grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg border border-white/10 bg-[#060a18]/90 px-3.5 py-2.5">
            <p className="text-[#9b968d]">Teil I · Kuratierte Konzepte</p>
            <p className="mt-0.5 font-display text-xl font-medium text-[#fbf6ec] tabular-nums">
              {DP_MASTERBOOK.chapters.length} Kapitel
            </p>
            <p className="text-[11px] text-[#8bc2f5] tabular-nums">15.994 Wörter · Volltext</p>
          </div>

          <div className="rounded-lg border border-white/10 bg-[#060a18]/90 px-3.5 py-2.5">
            <p className="text-[#9b968d]">Teil V · Roh-Konzepte Index</p>
            <p className="mt-0.5 font-display text-xl font-medium text-[#fbf6ec] tabular-nums">
              {DP_MASTERBOOK.rawConcepts.length} Dateien
            </p>
            <p className="text-[11px] text-[#8bc2f5] tabular-nums">478.148 Wörter · ~1.366 S.</p>
          </div>

          <div className="rounded-lg border border-white/10 bg-[#060a18]/90 px-3.5 py-2.5">
            <p className="text-[#9b968d]">Teil VI · Vollkorpora</p>
            <p className="mt-0.5 font-display text-xl font-medium text-[#fbf6ec] tabular-nums">
              1.242 Dateien
            </p>
            <p className="text-[11px] text-[#8bc2f5] tabular-nums">1.673.663 Wörter · 3 Korpora</p>
          </div>

          <div className="rounded-lg border border-white/10 bg-[#060a18]/90 px-3.5 py-2.5">
            <p className="text-[#9b968d]">Teil VII · Rota-Vatican</p>
            <p className="mt-0.5 font-display text-xl font-medium text-[#fbf6ec] tabular-nums">
              {DP_MASTERBOOK.rotaVatican.length} Bereiche
            </p>
            <p className="text-[11px] text-[#8bc2f5] tabular-nums">428 Dok. · 3.120.567 Wörter</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#a5a096]">
          <span>
            Konzeptgeber: <strong className="text-[#e6e0d4]">{DP_MASTERBOOK.meta.author}</strong> · Lizenz:{' '}
            {DP_MASTERBOOK.meta.license}
          </span>
          <span className="font-code text-[#8bc2f5]">
            CheckUp: {DP_MASTERBOOK.meta.checkUpRef}
          </span>
        </div>
      </section>

      {/* Internal Section Switcher */}
      <div
        className="flex flex-wrap items-center gap-1.5 rounded-xl border border-white/12 bg-[#060a18] p-1.5"
        role="tablist"
        aria-label="Teile des DP Masterbook v2.3"
      >
        {(
          [
            {
              id: 'chapters',
              label: 'Teil I · 27 Konzepte (Volltext)',
              icon: BookOpen,
            },
            {
              id: 'raw',
              label: 'Teil V · 133 Roh-Konzepte',
              icon: FileCode2,
            },
            {
              id: 'index-matrix',
              label: 'Teil II–IV · Index C, Matrix & Quellen',
              icon: GitBranch,
            },
            {
              id: 'corpora-rota',
              label: 'Teil VI–VII · Vollkorpora & Rota-Vatican (18)',
              icon: Layers,
            },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = sectionMode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSectionMode(tab.id)}
              className={`inline-flex items-center gap-2 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfb86b] ${
                active
                  ? 'bg-[#dfb86b]/22 text-[#fff3d4] ring-1 ring-[#dfb86b]/40'
                  : 'text-[#b5b0a6] hover:bg-white/[0.05] hover:text-[#f4efe6]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* SECTION 1: TEIL I — ALL 27 CURATED CONCEPTS IN FULL TEXT */}
      {sectionMode === 'chapters' && (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Left Chapter Index */}
          <div className="space-y-3 lg:col-span-4">
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#9b968d]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={chapterQuery}
                onChange={(e) => setChapterQuery(e.target.value)}
                placeholder="Alle 27 Konzepte im Volltext suchen…"
                aria-label="27 Konzepte im Volltext durchsuchen"
                className="h-10 w-full rounded-lg border border-white/14 bg-[#060a18] pr-3 pl-9 text-sm text-[#f4efe6] placeholder:text-[#86827a] focus:border-[#dfb86b]/55 focus:outline-none"
              />
            </div>

            <div className="celestial-scroll max-h-[640px] space-y-1.5 overflow-y-auto pr-1">
              {filteredChapters.map((ch) => {
                const selected = ch.number === activeChapter.number;
                return (
                  <button
                    key={ch.number}
                    type="button"
                    onClick={() => setSelectedChapterNumber(ch.number)}
                    className={`block w-full rounded-xl border px-3.5 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfb86b] ${
                      selected
                        ? 'border-[#dfb86b]/55 bg-[#141d37] text-[#fbf6ec]'
                        : 'border-white/10 bg-[#070c1b]/75 text-[#d7d2c6] hover:border-white/22 hover:bg-[#0d142a]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#b5ae9f]">
                      <span className="font-code text-[#dfb86b] tabular-nums">{ch.code}</span>
                      <span className="font-code tabular-nums">{ch.wordCount} W.</span>
                    </div>
                    <p className="mt-1 text-sm font-medium leading-snug text-[#fbf6ec]">
                      {ch.title}
                    </p>
                  </button>
                );
              })}

              {filteredChapters.length === 0 && (
                <div className="rounded-xl border border-white/10 bg-[#070c1b]/75 p-5 text-center text-xs text-[#9b968d]">
                  Kein Kapitel passend zur Suche „{chapterQuery}“ gefunden.
                </div>
              )}
            </div>
          </div>

          {/* Right Verbatim Chapter Reader */}
          <article
            ref={readerTopRef}
            aria-label={`${activeChapter.code}: ${activeChapter.title}`}
            className="rounded-xl border border-white/12 bg-[#070c1b]/90 p-5 sm:p-6 lg:col-span-8 space-y-5"
          >
            <div className="space-y-1.5 border-b border-white/10 pb-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-code text-[#dfb86b] tabular-nums">
                  {activeChapter.code} von {DP_MASTERBOOK.chapters.length}
                </span>
                <span className="font-code text-[#8bc2f5] tabular-nums">{activeChapter.stats}</span>
              </div>
              <h4 className="font-display text-2xl font-medium text-[#fbf6ec] sm:text-[1.7rem]">
                {activeChapter.title}
              </h4>
              {activeChapter.shortName && (
                <p className="text-xs text-[#b8c4d6]">{activeChapter.shortName}</p>
              )}
            </div>

            {/* Verbatim Full Chapter Markdown */}
            <SafeMarkdownContent markdown={activeChapter.content} />

            {/* Interactive Cross-References for this Chapter */}
            {(activeCrossRefs.outgoing.length > 0 || activeCrossRefs.incoming.length > 0) && (
              <div className="space-y-3 border-t border-white/10 pt-4 text-xs">
                {activeCrossRefs.outgoing.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[#a5a096] mr-1">Verweist auf:</span>
                    {activeCrossRefs.outgoing.map((refNum) => (
                      <button
                        key={`out-${refNum}`}
                        type="button"
                        onClick={() => jumpToChapter(Number(refNum))}
                        className="rounded-md border border-[#dfb86b]/35 bg-[#dfb86b]/12 px-2 py-1 font-code text-[11px] text-[#fae3ad] transition-colors hover:bg-[#dfb86b]/25 tabular-nums"
                      >
                        Kapitel {refNum}
                      </button>
                    ))}
                  </div>
                )}

                {activeCrossRefs.incoming.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[#a5a096] mr-1">Verwiesen von:</span>
                    {activeCrossRefs.incoming.map((refNum) => (
                      <button
                        key={`in-${refNum}`}
                        type="button"
                        onClick={() => jumpToChapter(Number(refNum))}
                        className="rounded-md border border-[#8bc2f5]/30 bg-[#8bc2f5]/10 px-2 py-1 font-code text-[11px] text-[#b9d9f7] transition-colors hover:bg-[#8bc2f5]/22 tabular-nums"
                      >
                        Kapitel {refNum}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Prev / Next Chapter Navigation */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
              <button
                type="button"
                disabled={!prevChapter}
                onClick={() => prevChapter && jumpToChapter(prevChapter.number)}
                className="inline-flex items-center gap-2 rounded-lg border border-white/14 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-[#e9e3d7] transition-colors hover:border-[#dfb86b]/45 hover:text-[#fae3ad] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                {prevChapter ? `${prevChapter.code}` : 'Erstes Kapitel'}
              </button>

              <button
                type="button"
                disabled={!nextChapter}
                onClick={() => nextChapter && jumpToChapter(nextChapter.number)}
                className="inline-flex items-center gap-2 rounded-lg border border-[#dfb86b]/40 bg-[#dfb86b]/14 px-3.5 py-2 text-xs font-medium text-[#fae3ad] transition-colors hover:bg-[#dfb86b]/24 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {nextChapter ? `${nextChapter.code}` : 'Letztes Kapitel'}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </article>
        </div>
      )}

      {/* SECTION 2: TEIL V — ALL 133 RAW CONCEPTS */}
      {sectionMode === 'raw' && (
        <section aria-label="Teil V: 133 Roh-Konzepte" className="space-y-4">
          <div className="space-y-1">
            <h4 className="font-display text-2xl font-medium text-[#fbf6ec]">
              Teil V · Vollständiger Index aller 133 Roh-Konzepte (RK-001 bis RK-133)
            </h4>
            <p className="text-xs text-[#b5b0a6]">
              Lückenloses Verzeichnis aus dem Repository-Ableger-Scan: 133 Roh-Konzept-Dateien · 478.148 Wörter · ~1.366,4 Seiten (Format: .pdf, .md, .html, .txt).
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#9b968d]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={rawQuery}
                onChange={(e) => {
                  setRawQuery(e.target.value);
                  setRawPage(1);
                }}
                placeholder="RK-ID, Dateiname, Seite suchen…"
                aria-label="133 Roh-Konzepte durchsuchen"
                className="h-10 w-72 max-w-full rounded-lg border border-white/14 bg-[#060a18] pr-3 pl-9 text-sm text-[#f4efe6] placeholder:text-[#86827a] focus:border-[#dfb86b]/55 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1 rounded-lg border border-white/10 bg-[#060a18] p-1">
              {(
                [
                  { id: 'all', label: `Alle (${DP_MASTERBOOK.rawConcepts.length})` },
                  { id: 'md', label: `.md (${rawFileTypeCounts.md})` },
                  { id: 'html', label: `.html (${rawFileTypeCounts.html})` },
                  { id: 'txt', label: `.txt (${rawFileTypeCounts.txt})` },
                  { id: 'pdf', label: `.pdf (${rawFileTypeCounts.pdf})` },
                ] as Array<{ id: RawConceptFileTypeFilter; label: string }>
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setRawFileType(opt.id);
                    setRawPage(1);
                  }}
                  className={`whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors tabular-nums ${
                    rawFileType === opt.id
                      ? 'bg-[#dfb86b]/22 text-[#fff3d4]'
                      : 'text-[#a8a49a] hover:text-[#f4efe6]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-white/12 bg-[#070c1b]/88">
            <table className="w-full min-w-[680px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-white/12 bg-[#0b1228] font-medium text-[#d4cfc3]">
                  <th className="px-3.5 py-3 w-24">ID</th>
                  <th className="px-3.5 py-3">Datei</th>
                  <th className="px-3.5 py-3 w-20">Typ</th>
                  <th className="px-3.5 py-3 text-right w-24">~Seiten</th>
                  <th className="px-3.5 py-3 text-right w-28">Wörter</th>
                  <th className="px-3.5 py-3 text-right w-24">Start</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8">
                {pagedRawConcepts.items.map((rk) => (
                  <tr key={rk.id} className="hover:bg-white/[0.025]">
                    <td className="px-3.5 py-2.5 font-code text-[#dfb86b] tabular-nums">{rk.id}</td>
                    <td className="px-3.5 py-2.5 font-code text-[#fbf6ec] break-all">
                      {rk.filename}
                    </td>
                    <td className="px-3.5 py-2.5 font-code uppercase text-[#8bc2f5]">
                      .{rk.fileType}
                    </td>
                    <td className="px-3.5 py-2.5 text-right font-code text-[#e6e0d4] tabular-nums">
                      {rk.approxPages}
                    </td>
                    <td className="px-3.5 py-2.5 text-right font-code text-[#fae3ad] tabular-nums">
                      {rk.words}
                    </td>
                    <td className="px-3.5 py-2.5 text-right font-code text-[#b5b0a6] tabular-nums">
                      {rk.startPage}
                    </td>
                  </tr>
                ))}
                {pagedRawConcepts.items.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-sm text-[#9b968d]">
                      Keine Roh-Konzepte passend zur Suche „{rawQuery}“ gefunden.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <PaginationBar
            currentPage={pagedRawConcepts.currentPage}
            totalPages={pagedRawConcepts.totalPages}
            totalItems={pagedRawConcepts.totalItems}
            startIndex={pagedRawConcepts.startIndex}
            endIndex={pagedRawConcepts.endIndex}
            pageSize={rawPageSize}
            onPageChange={setRawPage}
            onPageSizeChange={(size) => {
              setRawPageSize(size);
              setRawPage(1);
            }}
          />
        </section>
      )}

      {/* SECTION 3: TEIL II–IV — 9 SOURCE DOCS, INDEX C, CROSS-REFERENCE MATRIX & SOURCES */}
      {sectionMode === 'index-matrix' && (
        <div className="space-y-8">
          {/* 9 Meta Source Documents */}
          <section aria-label="9 Basis-Quelldokumente" className="space-y-3">
            <h4 className="font-display text-2xl font-medium text-[#fbf6ec]">
              Die 9 Basis-Quelldokumente (DOC-001 bis DOC-009)
            </h4>
            <div className="overflow-x-auto rounded-xl border border-white/12 bg-[#070c1b]/88">
              <table className="w-full min-w-[640px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-white/12 bg-[#0b1228] font-medium text-[#d4cfc3]">
                    <th className="px-3.5 py-3 w-24">ID</th>
                    <th className="px-3.5 py-3">Quelle</th>
                    <th className="px-3.5 py-3">Erwartet</th>
                    <th className="px-3.5 py-3">Vorhanden</th>
                    <th className="px-3.5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/8">
                  {DP_MASTERBOOK.nineSourceDocs.map((doc) => (
                    <tr key={doc.id} className="hover:bg-white/[0.025]">
                      <td className="px-3.5 py-2.5 font-code text-[#dfb86b]">{doc.id}</td>
                      <td className="px-3.5 py-2.5 font-medium text-[#fbf6ec]">{doc.source}</td>
                      <td className="px-3.5 py-2.5 text-[#cec8bc] tabular-nums">{doc.expected}</td>
                      <td className="px-3.5 py-2.5 text-[#e6e0d4] tabular-nums">{doc.available}</td>
                      <td className="px-3.5 py-2.5 text-[#8bc2f5]">{doc.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Teil II: Index C */}
          <section aria-label="Teil II: Index C" className="space-y-3">
            <div>
              <h4 className="font-display text-2xl font-medium text-[#fbf6ec]">
                Teil II · Index C — Seitenzahlen- &amp; Stichwort-Register (27 Konzepte)
              </h4>
              <p className="text-xs text-[#b5b0a6]">
                Klicken Sie auf ein Kapitel, um direkt in den vollständigen Konzepttext zu springen.
              </p>
            </div>
            <div className="overflow-x-auto rounded-xl border border-white/12 bg-[#070c1b]/88">
              <table className="w-full min-w-[660px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-white/12 bg-[#0b1228] font-medium text-[#d4cfc3]">
                    <th className="px-3.5 py-3 w-12 tabular-nums">#</th>
                    <th className="px-3.5 py-3">Konzept</th>
                    <th className="px-3.5 py-3 w-28">Kapitel</th>
                    <th className="px-3.5 py-3 text-right w-24">Start</th>
                    <th className="px-3.5 py-3 text-right w-24">~Seiten</th>
                    <th className="px-3.5 py-3 text-right w-24">Wörter</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/8">
                  {DP_MASTERBOOK.indexC.map((row) => (
                    <tr key={row.number} className="hover:bg-white/[0.025]">
                      <td className="px-3.5 py-2.5 font-code text-[#dfb86b] tabular-nums">
                        {String(row.number).padStart(2, '0')}
                      </td>
                      <td className="px-3.5 py-2.5">
                        <button
                          type="button"
                          onClick={() => jumpToChapter(row.number)}
                          className="text-left font-medium text-[#fbf6ec] hover:text-[#fae3ad] hover:underline"
                        >
                          {row.concept}
                        </button>
                      </td>
                      <td className="px-3.5 py-2.5 font-code text-[#8bc2f5]">{row.chapter}</td>
                      <td className="px-3.5 py-2.5 text-right font-code text-[#e6e0d4] tabular-nums">
                        {row.startPage}
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-code text-[#cec8bc] tabular-nums">
                        {row.approxPages}
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-code text-[#fae3ad] tabular-nums">
                        {row.words}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Teil III: Cross-Reference Matrix */}
          <section aria-label="Teil III: Querverweis-Matrix" className="space-y-4">
            <h4 className="font-display text-2xl font-medium text-[#fbf6ec]">
              Teil III · Querverweis-Matrix ({DP_MASTERBOOK.crossReferences.outgoing.length}{' '}
              Ausgehend · {DP_MASTERBOOK.crossReferences.incoming.length} Eingehend)
            </h4>

            <div className="grid gap-5 lg:grid-cols-2">
              <div className="overflow-x-auto rounded-xl border border-white/12 bg-[#070c1b]/88">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/12 bg-[#0b1228] font-medium text-[#d4cfc3]">
                      <th className="px-3.5 py-3 w-28">Ausgehend von</th>
                      <th className="px-3.5 py-3">Verweist auf Konzepte</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/8">
                    {DP_MASTERBOOK.crossReferences.outgoing.map((row) => {
                      const fromNum = Number(row.from.replace(/\D/g, ''));
                      return (
                        <tr key={row.from} className="hover:bg-white/[0.025]">
                          <td className="px-3.5 py-2.5">
                            <button
                              type="button"
                              onClick={() => jumpToChapter(fromNum)}
                              className="font-code text-[#dfb86b] hover:underline tabular-nums"
                            >
                              {row.from}
                            </button>
                          </td>
                          <td className="px-3.5 py-2.5">
                            <div className="flex flex-wrap gap-1">
                              {row.references.map((r) => (
                                <button
                                  key={`${row.from}-${r}`}
                                  type="button"
                                  onClick={() => jumpToChapter(Number(r))}
                                  className="rounded border border-white/12 bg-white/[0.04] px-1.5 py-0.5 font-code text-[11px] text-[#e6e0d4] hover:border-[#dfb86b]/50 hover:text-[#fae3ad] tabular-nums"
                                >
                                  {r}
                                </button>
                              ))}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="overflow-x-auto rounded-xl border border-white/12 bg-[#070c1b]/88">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/12 bg-[#0b1228] font-medium text-[#d4cfc3]">
                      <th className="px-3.5 py-3 w-28">Konzept</th>
                      <th className="px-3.5 py-3">Verwiesen von</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/8">
                    {DP_MASTERBOOK.crossReferences.incoming.map((row) => {
                      const targetNum = Number(row.concept.replace(/\D/g, ''));
                      return (
                        <tr key={row.concept} className="hover:bg-white/[0.025]">
                          <td className="px-3.5 py-2.5">
                            <button
                              type="button"
                              onClick={() => jumpToChapter(targetNum)}
                              className="font-code text-[#8bc2f5] hover:underline tabular-nums"
                            >
                              {row.concept}
                            </button>
                          </td>
                          <td className="px-3.5 py-2.5">
                            <div className="flex flex-wrap gap-1">
                              {row.referencedBy.map((r) => (
                                <button
                                  key={`${row.concept}-${r}`}
                                  type="button"
                                  onClick={() => jumpToChapter(Number(r))}
                                  className="rounded border border-white/12 bg-white/[0.04] px-1.5 py-0.5 font-code text-[11px] text-[#c7d9ef] hover:border-[#8bc2f5]/50 hover:text-[#fbf6ec] tabular-nums"
                                >
                                  {r}
                                </button>
                              ))}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* Teil IV: Sources & Methodology */}
          <section
            aria-label="Teil IV: Quellen und Methodik"
            className="grid gap-4 lg:grid-cols-2"
          >
            <div className="rounded-xl border border-white/12 bg-[#070c1b]/90 p-5 space-y-3 text-xs">
              <h4 className="font-display text-xl font-medium text-[#fae3ad]">
                Teil IV · Primär-, Sekundärquellen &amp; Read-Only-Archive
              </h4>
              <p className="text-[#e6e0d4]">
                <strong className="text-[#dfb86b]">Primärquelle:</strong>{' '}
                {DP_MASTERBOOK.sources.primarySource}
              </p>
              <p className="text-[#e6e0d4]">
                <strong className="text-[#dfb86b]">Sekundärquelle:</strong>{' '}
                {DP_MASTERBOOK.sources.secondarySource}
              </p>
              <ul className="divide-y divide-white/10 border-y border-white/10">
                {DP_MASTERBOOK.sources.archives.map((arch) => (
                  <li key={arch.name} className="py-2">
                    <div className="font-medium text-[#fbf6ec]">{arch.name}</div>
                    <div className="font-code text-[11px] text-[#8bc2f5]">{arch.path}</div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-white/12 bg-[#070c1b]/90 p-5 space-y-3 text-xs">
              <h4 className="font-display text-xl font-medium text-[#8bc2f5]">
                Methodik &amp; Zusammenführung
              </h4>
              <ul className="space-y-2 text-[#d6d0c4]">
                {DP_MASTERBOOK.sources.methodology.map((step) => (
                  <li key={step} className="leading-relaxed">
                    {step}
                  </li>
                ))}
              </ul>
              <p className="border-t border-white/10 pt-3 text-[11px] text-[#9b968d]">
                {DP_MASTERBOOK.meta.creationSupport}
              </p>
            </div>
          </section>
        </div>
      )}

      {/* SECTION 4: TEIL VI–VII — VOLLKORPORA & 18 ROTA-VATICAN CONCEPT AREAS */}
      {sectionMode === 'corpora-rota' && (
        <div className="space-y-8">
          {/* Teil VI: Vollkorpora */}
          <section aria-label="Teil VI: Vollkorpora" className="space-y-3">
            <div>
              <h4 className="font-display text-2xl font-medium text-[#fbf6ec]">
                Teil VI · Vollkorpora (PNIA, Rota-Vatican &amp; Finance)
              </h4>
              <p className="text-xs text-[#b5b0a6]">
                Gesamtumfang der 3 Vollkorpora: 1.242 vorhandene Dateien · ~4.782 Seiten · 1.673.663 Wörter.
              </p>
            </div>
            <div className="overflow-x-auto rounded-xl border border-white/12 bg-[#070c1b]/88">
              <table className="w-full min-w-[640px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-white/12 bg-[#0b1228] font-medium text-[#d4cfc3]">
                    <th className="px-3.5 py-3">Korpus</th>
                    <th className="px-3.5 py-3">DOC-ID</th>
                    <th className="px-3.5 py-3 text-right">Erwartet</th>
                    <th className="px-3.5 py-3 text-right">Vorhanden</th>
                    <th className="px-3.5 py-3 text-right">~Seiten</th>
                    <th className="px-3.5 py-3 text-right">Wörter</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/8">
                  {DP_MASTERBOOK.corpora.map((corp) => (
                    <tr key={corp.docId} className="hover:bg-white/[0.025]">
                      <td className="px-3.5 py-2.5 font-medium text-[#fbf6ec]">{corp.name}</td>
                      <td className="px-3.5 py-2.5 font-code text-[#dfb86b]">{corp.docId}</td>
                      <td className="px-3.5 py-2.5 text-right font-code text-[#cec8bc] tabular-nums">
                        {corp.expected}
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-code text-[#8bc2f5] tabular-nums">
                        {corp.available}
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-code text-[#e6e0d4] tabular-nums">
                        {corp.approxPages}
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-code text-[#fae3ad] tabular-nums">
                        {corp.words}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-[#121b34]/90 font-medium">
                    <td className="px-3.5 py-2.5 text-[#fbf6ec]">Gesamt (Teil VI)</td>
                    <td className="px-3.5 py-2.5 font-code text-[#dfb86b]">3 Korpora</td>
                    <td className="px-3.5 py-2.5 text-right font-code text-[#cec8bc] tabular-nums">
                      3.113
                    </td>
                    <td className="px-3.5 py-2.5 text-right font-code text-[#8bc2f5] tabular-nums">
                      1.242
                    </td>
                    <td className="px-3.5 py-2.5 text-right font-code text-[#fbf6ec] tabular-nums">
                      ~4.782
                    </td>
                    <td className="px-3.5 py-2.5 text-right font-code text-[#fae3ad] tabular-nums">
                      1.673.663
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* Teil VII: Rota-Vatican 18 Concept Areas */}
          <section aria-label="Teil VII: Rota-Vatican Konzeptbereiche" className="space-y-3">
            <div>
              <h4 className="font-display text-2xl font-medium text-[#fbf6ec]">
                Teil VII · Rota-Vatican Volltext-Übersicht (18 Konzeptbereiche)
              </h4>
              <p className="text-xs text-[#b5b0a6]">
                Alle 17 nummerierten Konzeptbereiche (01–17) plus Root-Bereich (00): 428 Dokumente · 3.120.567 Wörter · ~8.918 Seiten.
              </p>
            </div>
            <div className="overflow-x-auto rounded-xl border border-white/12 bg-[#070c1b]/88">
              <table className="w-full min-w-[660px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-white/12 bg-[#0b1228] font-medium text-[#d4cfc3]">
                    <th className="px-3.5 py-3 w-16">Nr.</th>
                    <th className="px-3.5 py-3">Konzeptbereich</th>
                    <th className="px-3.5 py-3 text-right w-28">Dokumente</th>
                    <th className="px-3.5 py-3 text-right w-32">Wörter</th>
                    <th className="px-3.5 py-3 text-right w-28">~Seiten</th>
                    <th className="px-3.5 py-3 text-right w-24">Archive</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/8">
                  {DP_MASTERBOOK.rotaVatican.map((rv) => (
                    <tr key={`${rv.code}-${rv.area}`} className="hover:bg-white/[0.025]">
                      <td className="px-3.5 py-2.5 font-code text-[#dfb86b] tabular-nums">
                        {rv.code}
                      </td>
                      <td className="px-3.5 py-2.5 font-code text-[#fbf6ec]">{rv.area}</td>
                      <td className="px-3.5 py-2.5 text-right font-code text-[#8bc2f5] tabular-nums">
                        {rv.documents}
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-code text-[#fae3ad] tabular-nums">
                        {rv.words}
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-code text-[#e6e0d4] tabular-nums">
                        {rv.approxPages}
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-code text-[#cec8bc] tabular-nums">
                        {rv.archives}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-[#121b34]/90 font-medium">
                    <td className="px-3.5 py-2.5 font-code text-[#dfb86b]">Σ</td>
                    <td className="px-3.5 py-2.5 text-[#fbf6ec]">Gesamt (18 Bereiche)</td>
                    <td className="px-3.5 py-2.5 text-right font-code text-[#8bc2f5] tabular-nums">
                      428
                    </td>
                    <td className="px-3.5 py-2.5 text-right font-code text-[#fae3ad] tabular-nums">
                      3.120.567
                    </td>
                    <td className="px-3.5 py-2.5 text-right font-code text-[#fbf6ec] tabular-nums">
                      ~8.918
                    </td>
                    <td className="px-3.5 py-2.5 text-right font-code text-[#cec8bc] tabular-nums">
                      —
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
