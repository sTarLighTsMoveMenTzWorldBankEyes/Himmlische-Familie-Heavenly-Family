import { useMemo, useState } from 'react';
import { ExternalLink, Search, ShieldCheck } from 'lucide-react';
import {
  ATLAS_ARCHITECTURE,
  GERMAN_STATES,
  OVERSIGHT_BODIES,
} from '../../data/registers/types';
import { filterOversightBodies, paginateItems } from '../../utils/registerLogic';
import { PaginationBar } from './PaginationBar';

export function OversightArchiveView() {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number | 'all'>(25);

  const uniqueCategories = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const item of OVERSIGHT_BODIES) {
      if (!seen.has(item.category)) {
        seen.add(item.category);
        list.push(item.category);
      }
    }
    return list;
  }, []);

  const filteredBodies = useMemo(
    () => filterOversightBodies(OVERSIGHT_BODIES, query, categoryFilter),
    [query, categoryFilter],
  );

  const pagedBodies = useMemo(
    () => paginateItems(filteredBodies, page, pageSize),
    [filteredBodies, page, pageSize],
  );

  return (
    <div className="space-y-8">
      {/* Obergremium Principle & German 4-Pillar Architecture */}
      <section aria-label="Kontrollarchitektur" className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-[#dfb86b]/25 bg-[#0b1228]/90 p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs text-[#dfb86b]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>Teil C · Kontrollarchitektur</span>
          </div>
          <h3 className="font-display text-xl font-medium text-[#fbf6ec]">
            {ATLAS_ARCHITECTURE.obergremiumPrinciple.title}
          </h3>
          <p className="text-sm leading-relaxed text-[#cec8bc]">
            {ATLAS_ARCHITECTURE.obergremiumPrinciple.body}
          </p>
        </div>

        <div className="rounded-xl border border-white/12 bg-[#070c1b]/90 p-5 space-y-2.5">
          <p className="text-xs text-[#8bc2f5]">Strukturmodell Deutschland</p>
          <h3 className="font-display text-xl font-medium text-[#fbf6ec]">
            {ATLAS_ARCHITECTURE.germanFourPillars.title}
          </h3>
          <ol className="space-y-1.5 text-xs text-[#e3ddd0]">
            {ATLAS_ARCHITECTURE.germanFourPillars.pillars.map((p) => (
              <li key={p.step} className="flex gap-2.5">
                <span className="font-code text-[#dfb86b] tabular-nums">{p.step}.</span>
                <span>
                  <strong className="text-[#fbf6ec]">{p.label}:</strong> {p.detail}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* C.1: All 16 German Federal States */}
      <section aria-label="Alle 16 Deutschen Bundesländer" className="space-y-3">
        <h3 className="font-display text-2xl font-medium text-[#fbf6ec]">
          C.1 · Alle 16 Deutschen Bundesländer (Landes-PKGr/PKK, G-10 &amp; Landtagsportale)
        </h3>
        <div className="overflow-x-auto rounded-xl border border-white/12 bg-[#070c1b]/88">
          <table className="w-full min-w-[740px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-white/12 bg-[#0b1228] font-medium text-[#d4cfc3]">
                <th className="px-3 py-3 w-10 tabular-nums">#</th>
                <th className="px-3 py-3">Bundesland</th>
                <th className="px-3 py-3">Kontrollgremien auf Landesebene</th>
                <th className="px-3 py-3">Kontrollierter Dienst</th>
                <th className="px-3 py-3">Offizielles Landtagsportal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {GERMAN_STATES.map((st) => (
                <tr key={st.index} className="hover:bg-white/[0.025]">
                  <td className="px-3 py-2.5 font-code text-[#dfb86b] tabular-nums">{st.index}</td>
                  <td className="px-3 py-2.5 font-medium text-[#fbf6ec]">{st.bundesland}</td>
                  <td className="px-3 py-2.5 leading-relaxed text-[#cec8bc]">
                    {st.oversightBodies}
                  </td>
                  <td className="px-3 py-2.5 text-[#e6e0d4]">{st.supervisedService}</td>
                  <td className="px-3 py-2.5 font-code">
                    <a
                      href={st.portalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#8bc2f5] hover:underline"
                    >
                      {st.portalDomain}
                      <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* C.2: Complete 132 Global Oversight Bodies Archive */}
      <section aria-label="Vollständiges Verzeichnis aller 132 Kontrollgremien" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/12 pt-6">
          <div>
            <h3 className="font-display text-2xl font-medium text-[#fbf6ec]">
              C.2 · Vollständiges Verzeichnis aller 132 Kontrollgremien weltweit
            </h3>
            <p className="text-xs text-[#b5b0a6]">
              Lückenloses Archiv (#1–#132) über Deutschland, Europa, transatlantische und globale Kontrollinstanzen.
            </p>
          </div>
        </div>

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
              placeholder="Gremium, Land, Mandat durchsuchen…"
              aria-label="132 Kontrollgremien durchsuchen"
              className="h-10 w-64 rounded-lg border border-white/14 bg-[#060a18] pr-3 pl-9 text-sm text-[#f4efe6] placeholder:text-[#86827a] focus:border-[#dfb86b]/55 focus:outline-none"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Kategorie der Kontrollgremien filtern"
            className="h-10 max-w-full rounded-lg border border-white/14 bg-[#060a18] px-3 text-xs text-[#f4efe6] focus:border-[#dfb86b]/55 focus:outline-none"
          >
            <option value="all">Alle Kategorien (132)</option>
            {uniqueCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto rounded-xl border border-white/12 bg-[#070c1b]/88">
          <table className="w-full min-w-[780px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-white/12 bg-[#0b1228] font-medium text-[#d4cfc3]">
                <th className="px-3 py-3 w-12 tabular-nums">#</th>
                <th className="px-3 py-3 w-[22%]">Kategorie</th>
                <th className="px-3 py-3 w-[24%]">Kontrollgremium / Instanz</th>
                <th className="px-3 py-3 w-[14%]">Land / Raum</th>
                <th className="px-3 py-3">Mandat &amp; Befugnisse</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {pagedBodies.items.map((item) => (
                <tr key={item.id} className="hover:bg-white/[0.025]">
                  <td className="px-3 py-2.5 font-code text-[#dfb86b] tabular-nums">{item.id}</td>
                  <td className="px-3 py-2.5 text-[#9cb0c9]">{item.category}</td>
                  <td className="px-3 py-2.5 font-medium text-[#fbf6ec]">{item.name}</td>
                  <td className="px-3 py-2.5 text-[#fae3ad]">{item.countryRegion}</td>
                  <td className="px-3 py-2.5 leading-relaxed text-[#cec8bc]">{item.mandate}</td>
                </tr>
              ))}
              {pagedBodies.items.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-sm text-[#9b968d]">
                    Keine Kontrollgremien passend zur Suche „{query}“ gefunden.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <PaginationBar
          currentPage={pagedBodies.currentPage}
          totalPages={pagedBodies.totalPages}
          totalItems={pagedBodies.totalItems}
          startIndex={pagedBodies.startIndex}
          endIndex={pagedBodies.endIndex}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setPage(1);
          }}
        />
      </section>
    </div>
  );
}
