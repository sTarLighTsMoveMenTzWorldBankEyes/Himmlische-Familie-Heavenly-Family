import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import {
  ATLAS_ARCHITECTURE,
  BORDERS_MATRIX,
  STATES_MASTER,
} from '../../data/registers/types';
import {
  BorderTypeFilter,
  filterBordersMatrix,
  filterStatesMaster,
  paginateItems,
} from '../../utils/registerLogic';
import { PaginationBar } from './PaginationBar';

type SubMode = 'states' | 'borders';

export function StatesAndBordersView() {
  const [mode, setMode] = useState<SubMode>('states');
  const [query, setQuery] = useState('');
  const [borderFilter, setBorderFilter] = useState<BorderTypeFilter>('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number | 'all'>(25);

  const filteredStates = useMemo(
    () => filterStatesMaster(STATES_MASTER, query),
    [query],
  );
  const pagedStates = useMemo(
    () => paginateItems(filteredStates, page, pageSize),
    [filteredStates, page, pageSize],
  );

  const filteredBorders = useMemo(
    () => filterBordersMatrix(BORDERS_MATRIX, query, borderFilter),
    [query, borderFilter],
  );
  const pagedBorders = useMemo(
    () => paginateItems(filteredBorders, page, pageSize),
    [filteredBorders, page, pageSize],
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-2xl font-medium text-[#fbf6ec]">
            {mode === 'states'
              ? 'Staaten der Erde – Vollständige Stammdaten (Erde + 205 Staaten)'
              : 'Terrestrische Landgrenzen & Nachbarstaaten (204 Einträge)'}
          </h3>
          <p className="text-xs text-[#b5b0a6]">
            {mode === 'states'
              ? 'Teil I aus „Staaten der Erde, Landgrenzen & Global Earth Zero Points“ mit Langform, Hauptstadt, Einwohner 2024, Fläche, Dichte, ISO-3/2, TLD, Englisch & Eigenname.'
              : 'Teil II Grenzmatrix mit direkter Anzahl (Anzahl 1) sowie Gesamtzahl inkl. De-facto-Gebieten & Sonderverbindungen (Anzahl 2).'}
          </p>
        </div>

        <div className="flex items-center rounded-lg border border-white/12 bg-[#060a18] p-1">
          <button
            type="button"
            onClick={() => {
              setMode('states');
              setPage(1);
            }}
            className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors tabular-nums ${
              mode === 'states'
                ? 'bg-[#dfb86b]/22 text-[#fff3d4]'
                : 'text-[#a8a49a] hover:text-[#f4efe6]'
            }`}
          >
            Stammdaten (206)
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('borders');
              setPage(1);
            }}
            className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors tabular-nums ${
              mode === 'borders'
                ? 'bg-[#dfb86b]/22 text-[#fff3d4]'
                : 'text-[#a8a49a] hover:text-[#f4efe6]'
            }`}
          >
            Landgrenzen (204)
          </button>
        </div>
      </div>

      {/* Search & Border Filter */}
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
            placeholder={
              mode === 'states'
                ? 'Staat, Hauptstadt, ISO, TLD, Eigenname…'
                : 'Staat oder Nachbarstaat suchen…'
            }
            aria-label="Staaten oder Grenzen durchsuchen"
            className="h-10 w-72 rounded-lg border border-white/14 bg-[#060a18] pr-3 pl-9 text-sm text-[#f4efe6] placeholder:text-[#86827a] focus:border-[#dfb86b]/55 focus:outline-none"
          />
        </div>

        {mode === 'borders' && (
          <div className="flex flex-wrap items-center gap-1 rounded-lg border border-white/10 bg-[#060a18] p-1">
            {(
              [
                { id: 'all', label: 'Alle (204)' },
                { id: 'land', label: 'Mit Landgrenzen' },
                { id: 'island', label: 'Inselstaaten (0)' },
                { id: 'special', label: 'Sonder-/De-facto-Grenzen' },
              ] as Array<{ id: BorderTypeFilter; label: string }>
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setBorderFilter(opt.id);
                  setPage(1);
                }}
                className={`whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  borderFilter === opt.id
                    ? 'bg-[#dfb86b]/22 text-[#fff3d4]'
                    : 'text-[#a8a49a] hover:text-[#f4efe6]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* MODE A: 206 STATES MASTER TABLE */}
      {mode === 'states' ? (
        <>
          <div className="overflow-x-auto rounded-xl border border-white/12 bg-[#070c1b]/88">
            <table className="w-full min-w-[1060px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-white/12 bg-[#0b1228] font-medium text-[#d4cfc3]">
                  <th className="px-3 py-3 w-12 tabular-nums">Nr.</th>
                  <th className="px-3 py-3">Staat / Gebiet</th>
                  <th className="px-3 py-3">Langform</th>
                  <th className="px-3 py-3">Hauptstadt</th>
                  <th className="px-3 py-3 text-right">Einwohner (2024)</th>
                  <th className="px-3 py-3 text-right">Fläche (km²)</th>
                  <th className="px-3 py-3 text-right">Einw./km²</th>
                  <th className="px-3 py-3">ISO-3 / 2</th>
                  <th className="px-3 py-3">TLD</th>
                  <th className="px-3 py-3">Englisch / Eigenname</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8">
                {pagedStates.items.map((st) => (
                  <tr
                    key={`${st.nr}-${st.state}`}
                    className={
                      st.state === 'Erde'
                        ? 'bg-[#121b34]/90 font-medium'
                        : 'hover:bg-white/[0.025]'
                    }
                  >
                    <td className="px-3 py-2.5 font-code text-[#dfb86b] tabular-nums">{st.nr}</td>
                    <td className="px-3 py-2.5 font-medium text-[#fbf6ec]">{st.state}</td>
                    <td className="px-3 py-2.5 text-[#cec8bc]">{st.longName || '—'}</td>
                    <td className="px-3 py-2.5 text-[#e6e0d4]">{st.capital || '—'}</td>
                    <td className="px-3 py-2.5 text-right font-code text-[#e6e0d4] tabular-nums">
                      {st.population2024 || '—'}
                    </td>
                    <td className="px-3 py-2.5 text-right font-code text-[#cec8bc] tabular-nums">
                      {st.areaKm2 || '—'}
                    </td>
                    <td className="px-3 py-2.5 text-right font-code text-[#b5b0a6] tabular-nums">
                      {st.densityPerKm2 || '—'}
                    </td>
                    <td className="px-3 py-2.5 font-code text-[#fae3ad] whitespace-nowrap">
                      {st.iso3}
                      {st.iso2 && st.iso2 !== '—' ? ` / ${st.iso2}` : ''}
                    </td>
                    <td className="px-3 py-2.5 font-code text-[#8bc2f5] whitespace-nowrap">
                      {st.tld || '—'}
                    </td>
                    <td className="px-3 py-2.5 text-[#bdb7ab]">
                      <div className="text-[#e3ddd0]">{st.englishName || '—'}</div>
                      {st.nativeName && st.nativeName !== '—' && (
                        <div className="text-[11px] text-[#969188]">{st.nativeName}</div>
                      )}
                    </td>
                  </tr>
                ))}
                {pagedStates.items.length === 0 && (
                  <tr>
                    <td colSpan={10} className="px-4 py-8 text-center text-sm text-[#9b968d]">
                      Keine Staaten passend zur Suche „{query}“ gefunden.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <PaginationBar
            currentPage={pagedStates.currentPage}
            totalPages={pagedStates.totalPages}
            totalItems={pagedStates.totalItems}
            startIndex={pagedStates.startIndex}
            endIndex={pagedStates.endIndex}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setPage(1);
            }}
          />
        </>
      ) : (
        /* MODE B: 204 BORDERS MATRIX TABLE */
        <>
          <div className="overflow-x-auto rounded-xl border border-white/12 bg-[#070c1b]/88">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-white/12 bg-[#0b1228] text-xs font-medium text-[#d4cfc3]">
                  <th className="px-3.5 py-3 w-12 tabular-nums">#</th>
                  <th className="px-3.5 py-3">Staat / Territorium</th>
                  <th className="px-3.5 py-3 text-right w-24 tabular-nums">Anzahl 1</th>
                  <th className="px-3.5 py-3 text-right w-24 tabular-nums">Anzahl 2</th>
                  <th className="px-3.5 py-3">Angrenzende Nachbarstaaten &amp; Kommentare</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8">
                {pagedBorders.items.map((b) => (
                  <tr key={b.index} className="hover:bg-white/[0.025]">
                    <td className="px-3.5 py-2.5 font-code text-xs text-[#dfb86b] tabular-nums">
                      {b.index}
                    </td>
                    <td className="px-3.5 py-2.5 font-medium text-[#fbf6ec]">{b.state}</td>
                    <td className="px-3.5 py-2.5 text-right font-code text-xs text-[#e6e0d4] tabular-nums">
                      {b.countRecognized}
                    </td>
                    <td className="px-3.5 py-2.5 text-right font-code text-xs text-[#fae3ad] tabular-nums">
                      {b.countTotal}
                    </td>
                    <td className="px-3.5 py-2.5 text-xs leading-relaxed text-[#cec8bc]">
                      {b.neighborsAndNotes}
                    </td>
                  </tr>
                ))}
                {pagedBorders.items.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-sm text-[#9b968d]">
                      Keine Grenzeinträge passend zur Suche „{query}“ gefunden.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <PaginationBar
            currentPage={pagedBorders.currentPage}
            totalPages={pagedBorders.totalPages}
            totalItems={pagedBorders.totalItems}
            startIndex={pagedBorders.startIndex}
            endIndex={pagedBorders.endIndex}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setPage(1);
            }}
          />

          <div className="rounded-xl border border-white/10 bg-[#0b1226]/80 p-4 space-y-1 text-xs text-[#bdb7ab]">
            <p className="font-medium text-[#fae3ad]">Legende Landgrenzen-Matrix</p>
            {ATLAS_ARCHITECTURE.bordersLegend.map((item) => (
              <p key={item}>· {item}</p>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
