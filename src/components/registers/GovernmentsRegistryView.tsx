import { Fragment, useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, ExternalLink, Search } from 'lucide-react';
import { ATLAS_ARCHITECTURE, GOVERNMENTS_REGISTRY } from '../../data/registers/types';
import {
  countGovernmentStatuses,
  filterGovernments,
  GovernmentStatusFilter,
  paginateItems,
} from '../../utils/registerLogic';
import { PaginationBar } from './PaginationBar';

export function GovernmentsRegistryView() {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<GovernmentStatusFilter>('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number | 'all'>(25);
  const [expandedId, setExpandedId] = useState<number | null>(38); // Deutschland pre-expanded as reference example

  const counts = useMemo(() => countGovernmentStatuses(GOVERNMENTS_REGISTRY), []);

  const filtered = useMemo(
    () => filterGovernments(GOVERNMENTS_REGISTRY, query, statusFilter),
    [query, statusFilter],
  );

  const paged = useMemo(
    () => paginateItems(filtered, page, pageSize),
    [filtered, page, pageSize],
  );

  const statusButtons: Array<{ id: GovernmentStatusFilter; label: string }> = [
    { id: 'all', label: `Alle (${counts.total})` },
    { id: 'Souveräner Staat', label: `Souverän (${counts.sovereign})` },
    { id: 'De-facto / Umstritten', label: `De-facto (${counts.deFacto})` },
    { id: 'Parallele Regierung', label: `Parallel (${counts.parallel})` },
  ];

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h3 className="font-display text-2xl font-medium text-[#fbf6ec]">
          Globales 208-Staaten Regierungs-, Kontroll- &amp; API-Register
        </h3>
        <p className="text-xs leading-relaxed text-[#b5b0a6]">
          Vollständige Zusammenführung aller 208 Datensätze aus dem Universal Earth &amp; Governance Atlas, der Liste der aktuellen Staatsregierungen (inkl. Einzelnachweisen [1]–[48]) sowie dem Kontrollgremien-, Placement-, Dev-/Open-Data-API- und Portalregister (Stand 26.11.2026 / 04.12.2026 · ohne Kontakt-E-Mail-Adressen). Klicken Sie auf eine Zeile für alle Details.
        </p>
      </div>

      {/* Controls */}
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
              setPage(1);
            }}
            placeholder="Staat, Kabinett, Hauptstadt, ISO, API…"
            aria-label="208 Staatsregierungen durchsuchen"
            className="h-10 w-80 max-w-full rounded-lg border border-white/14 bg-[#060a18] pr-3 pl-9 text-sm text-[#f4efe6] placeholder:text-[#86827a] focus:border-[#dfb86b]/55 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-lg border border-white/10 bg-[#060a18] p-1">
          {statusButtons.map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => {
                setStatusFilter(btn.id);
                setPage(1);
              }}
              className={`whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors tabular-nums ${
                statusFilter === btn.id
                  ? 'bg-[#dfb86b]/22 text-[#fff3d4]'
                  : 'text-[#a8a49a] hover:text-[#f4efe6]'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main 208-Row Registry Table */}
      <div className="overflow-x-auto rounded-xl border border-white/12 bg-[#070c1b]/88">
        <table className="w-full min-w-[920px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-white/12 bg-[#0b1228] text-xs font-medium text-[#d4cfc3]">
              <th className="px-3 py-3 w-12 tabular-nums">#</th>
              <th className="px-3 py-3">Staat &amp; Status</th>
              <th className="px-3 py-3">Regierung (Kabinett)</th>
              <th className="px-3 py-3">Amtsantritt</th>
              <th className="px-3 py-3">Hauptstadt</th>
              <th className="px-3 py-3 text-right">Einw. (2024)</th>
              <th className="px-3 py-3">ISO / TLD</th>
              <th className="px-3 py-3">Kontrollgremium / Parlament</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/8">
            {paged.items.map((row) => {
              const isExpanded = expandedId === row.id;
              return (
                <Fragment key={row.id}>
                  <tr
                    onClick={() => setExpandedId(isExpanded ? null : row.id)}
                    className={`cursor-pointer transition-colors ${
                      isExpanded ? 'bg-[#121b34]' : 'hover:bg-white/[0.025]'
                    }`}
                  >
                    <td className="px-3 py-2.5 font-code text-xs text-[#dfb86b] tabular-nums">
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        aria-label={`Details für ${row.state} ${isExpanded ? 'zuklappen' : 'aufklappen'}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setExpandedId(isExpanded ? null : row.id);
                        }}
                        className="inline-flex items-center gap-1 rounded px-1 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfb86b]"
                      >
                        {isExpanded ? (
                          <ChevronDown className="h-3.5 w-3.5 text-[#dfb86b]" aria-hidden="true" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5 text-[#7f7a70]" aria-hidden="true" />
                        )}
                        {row.id}
                      </button>
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="font-medium text-[#fbf6ec]">{row.state}</div>
                      <div className="text-[11px] text-[#9cb0c9]">{row.status}</div>
                    </td>
                    <td className="px-3 py-2.5 text-xs text-[#ece6da]">{row.government}</td>
                    <td className="px-3 py-2.5 font-code text-xs text-[#fae3ad] tabular-nums whitespace-nowrap">
                      {row.inOfficeSince}
                      {row.citationRef && row.citationUrl && (
                        <a
                          href={row.citationUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="ml-1.5 text-[#8bc2f5] hover:underline"
                          title="Quellennachweis öffnen"
                        >
                          {row.citationRef}
                        </a>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-xs text-[#d6d0c4]">{row.capital || '—'}</td>
                    <td className="px-3 py-2.5 text-right font-code text-xs text-[#d6d0c4] tabular-nums">
                      {row.population2024 || '—'}
                    </td>
                    <td className="px-3 py-2.5 font-code text-xs text-[#b5b0a6] whitespace-nowrap">
                      {row.iso3}
                      {row.iso2 && row.iso2 !== '—' ? ` / ${row.iso2}` : ''}{' '}
                      {row.tld && row.tld !== '—' ? `· ${row.tld}` : ''}
                    </td>
                    <td className="px-3 py-2.5 text-xs text-[#cec8bc] max-w-[260px] truncate">
                      {row.oversightAndParliament || '—'}
                    </td>
                  </tr>

                  {isExpanded && (
                    <tr className="bg-[#0b1227]">
                      <td colSpan={8} className="px-5 py-4 border-t border-[#dfb86b]/18">
                        <div className="grid gap-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
                          <div className="space-y-1">
                            <p className="font-medium text-[#dfb86b]">
                              Kenndaten &amp; Zero-Point-Placement
                            </p>
                            <p className="text-[#e6e0d4]">
                              Fläche: <span className="font-code tabular-nums">{row.areaKm2 || '—'} km²</span>
                            </p>
                            <p className="leading-relaxed text-[#bdb7ab]">
                              {row.placementAndBorders || 'WGS84 / ITRS / UTC'}
                            </p>
                          </div>

                          <div className="space-y-1">
                            <p className="font-medium text-[#dfb86b]">
                              Kontrollgremium / Parlament
                            </p>
                            <p className="leading-relaxed text-[#e6e0d4]">
                              {row.oversightAndParliament || '—'}
                            </p>
                          </div>

                          <div className="space-y-1">
                            <p className="font-medium text-[#8bc2f5]">
                              Dev- / Open-Data-API &amp; Partner
                            </p>
                            <p className="leading-relaxed text-[#c9d6e8] break-words">
                              {row.devApiAndPartners || '—'}
                            </p>
                          </div>

                          <div className="space-y-1">
                            <p className="font-medium text-[#fae3ad]">
                              Offizielles Portal / Verweis
                            </p>
                            <p className="font-code text-[11px] leading-relaxed text-[#e6e0d4] break-all">
                              {row.officialPortal || '—'}
                            </p>
                            {row.citationUrl && (
                              <a
                                href={row.citationUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 pt-1 text-[#8bc2f5] hover:underline"
                              >
                                Quellenverweis {row.citationRef}
                                <ExternalLink className="h-3 w-3" aria-hidden="true" />
                              </a>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
            {paged.items.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-sm text-[#9b968d]">
                  Keine Regierungsdatensätze passend zur Suche „{query}“ gefunden.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <PaginationBar
        currentPage={paged.currentPage}
        totalPages={paged.totalPages}
        totalItems={paged.totalItems}
        startIndex={paged.startIndex}
        endIndex={paged.endIndex}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setPage(1);
        }}
      />

      {/* Hinweise & Legende from Liste_aktueller_Staatsregierungen */}
      <section className="rounded-xl border border-white/10 bg-[#0b1226]/80 p-4 space-y-1.5 text-xs text-[#bdb7ab]">
        <p className="font-medium text-[#fae3ad]">Hinweise &amp; Legende (Liste der aktuellen Staatsregierungen)</p>
        {ATLAS_ARCHITECTURE.governmentsLegend.map((note) => (
          <p key={note} className="leading-relaxed">
            · {note}
          </p>
        ))}
      </section>
    </div>
  );
}
