import { useMemo, useState } from 'react';
import { Globe, Search } from 'lucide-react';
import { ATLAS_ARCHITECTURE, EARTH_ZERO_POINTS } from '../../data/registers/types';
import { AUTHOR_VISION, DEDICATION_SHORT } from '../../data/valuesAndCompendiums';
import { filterZeroPoints } from '../../utils/registerLogic';

export function ZeroPointsView() {
  const [query, setQuery] = useState('');
  const [categoryId, setCategoryId] = useState<string>('all');

  const filteredPoints = useMemo(
    () => filterZeroPoints(EARTH_ZERO_POINTS.points, query, categoryId),
    [query, categoryId],
  );

  return (
    <div className="space-y-7">
      {/* Vision Prelude directly before 6-Pillar Architecture & Earth Zero Points */}
      <section
        aria-label="My Vision Wish for the Global Worlds"
        className="rounded-xl border border-[#dfb86b]/28 bg-[#0c142b]/88 p-5 space-y-2.5"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="text-xs tracking-[0.06em] text-[#dfb86b]">
            {AUTHOR_VISION.visionTitle} · {AUTHOR_VISION.author}
          </p>
          <span className="text-xs text-[#8bc2f5]">
            Vorangestellt vor 6-Pillar Architecture &amp; Earth Zero Points
          </span>
        </div>
        <h3 className="font-display text-2xl font-medium text-[#fbf6ec]">
          Eine Himmlische Familie – Vereint in Frieden, Freiheit, Vergebung, Nächstenliebe, Hoffnung und Zuversicht
        </h3>
        <div className="grid gap-3 pt-1 text-xs leading-relaxed lg:grid-cols-2">
          <p className="italic text-[#e9e1d2]">„{DEDICATION_SHORT.de}“</p>
          <p className="italic text-[#bed0e6]">“{DEDICATION_SHORT.en}”</p>
        </div>
      </section>

      {/* 6-Pillar Architecture */}
      <section aria-label="DP Masterbook 6-Pillar Architecture" className="space-y-3.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-display text-2xl font-medium text-[#fbf6ec]">
            DP Masterbook 6-Pillar Architecture
          </h3>
          <span className="text-xs text-[#a5a096]">{ATLAS_ARCHITECTURE.edition}</span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ATLAS_ARCHITECTURE.pillars.map((pillar) => (
            <div
              key={pillar.id}
              className="rounded-xl border border-white/10 bg-[#070c1b]/80 p-4 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-code text-[#dfb86b]">{pillar.roman}</span>
                <span className="text-[#8bc2f5]">{pillar.metric}</span>
              </div>
              <h4 className="font-display text-lg font-medium text-[#fbf6ec]">{pillar.title}</h4>
              <p className="text-xs leading-relaxed text-[#bdb7ab]">{pillar.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Planetarer Referenzdatensatz Erde */}
      <section
        aria-label="Planetarer Referenzdatensatz Erde"
        className="rounded-xl border border-[#dfb86b]/25 bg-[#0c142a]/85 p-4 sm:p-5"
      >
        <div className="mb-3 flex items-center gap-2 text-xs text-[#dfb86b]">
          <Globe className="h-4 w-4" aria-hidden="true" />
          <span>Planetarer Referenzdatensatz · {ATLAS_ARCHITECTURE.planetEarth.name}</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <p className="text-xs text-[#9b968d]">Weltbevölkerung (2024)</p>
            <p className="mt-1 font-display text-2xl font-medium text-[#fbf6ec] tabular-nums">
              {ATLAS_ARCHITECTURE.planetEarth.population2024}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#9b968d]">Oberfläche (km²)</p>
            <p className="mt-1 font-display text-2xl font-medium text-[#fbf6ec] tabular-nums">
              {ATLAS_ARCHITECTURE.planetEarth.surfaceAreaKm2}
            </p>
            <p className="text-xs text-[#a5a096] tabular-nums">
              Festland ohne Antarktis: {ATLAS_ARCHITECTURE.planetEarth.landAreaWithoutAntarcticaKm2} km²
            </p>
          </div>
          <div>
            <p className="text-xs text-[#9b968d]">Bevölkerungsdichte (/km²)</p>
            <p className="mt-1 font-display text-2xl font-medium text-[#fbf6ec] tabular-nums">
              {ATLAS_ARCHITECTURE.planetEarth.densityTotal}
            </p>
            <p className="text-xs text-[#a5a096] tabular-nums">
              Festland ohne Antarktis: {ATLAS_ARCHITECTURE.planetEarth.densityWithoutAntarctica}
            </p>
          </div>
        </div>
      </section>

      {/* 50 Global Earth Zero Points */}
      <section aria-label="50 Global Earth Zero Points" className="space-y-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-display text-2xl font-medium text-[#fbf6ec]">
              Global Earth Zero Points (50 Referenzpunkte)
            </h3>
            <span className="text-xs text-[#9b968d] tabular-nums">
              Stand: {EARTH_ZERO_POINTS.stand}
            </span>
          </div>
          <p className="text-xs text-[#8bc2f5]">{EARTH_ZERO_POINTS.subtitle}</p>
          <p className="text-sm leading-relaxed text-[#cec8bc]">{EARTH_ZERO_POINTS.intro}</p>
        </div>

        {/* Search & Category Filter */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#9b968d]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Nullpunkte, Orte, Systeme suchen…"
              aria-label="Global Earth Zero Points durchsuchen"
              className="h-10 w-64 rounded-lg border border-white/14 bg-[#060a18] pr-3 pl-9 text-sm text-[#f4efe6] placeholder:text-[#86827a] focus:border-[#dfb86b]/55 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-lg border border-white/10 bg-[#060a18] p-1">
            <button
              type="button"
              onClick={() => setCategoryId('all')}
              className={`whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors tabular-nums ${
                categoryId === 'all'
                  ? 'bg-[#dfb86b]/22 text-[#fff3d4]'
                  : 'text-[#a8a49a] hover:text-[#f4efe6]'
              }`}
            >
              Alle (50)
            </button>
            {EARTH_ZERO_POINTS.categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryId(cat.id)}
                className={`whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors tabular-nums ${
                  categoryId === cat.id
                    ? 'bg-[#dfb86b]/22 text-[#fff3d4]'
                    : 'text-[#a8a49a] hover:text-[#f4efe6]'
                }`}
              >
                {cat.number}. {cat.title.split(' ')[0]} ({cat.count})
              </button>
            ))}
          </div>
        </div>

        {/* Full 50-Row Table */}
        <div className="overflow-x-auto rounded-xl border border-white/12 bg-[#070c1b]/85">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-white/12 bg-[#0b1228] text-xs font-medium text-[#d4cfc3]">
                <th className="px-3.5 py-3 w-12 tabular-nums">#</th>
                <th className="px-3.5 py-3">Kategorie</th>
                <th className="px-3.5 py-3">Bezeichnung / Land / System</th>
                <th className="px-3.5 py-3">Position / Referenzpunkt</th>
                <th className="px-3.5 py-3">Funktion / Beschreibung</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {filteredPoints.map((pt) => (
                <tr key={pt.id} className="hover:bg-white/[0.025]">
                  <td className="px-3.5 py-2.5 font-code text-xs text-[#dfb86b] tabular-nums">
                    {pt.id}
                  </td>
                  <td className="px-3.5 py-2.5 text-xs text-[#9cb0c9]">{pt.categoryLabel}</td>
                  <td className="px-3.5 py-2.5 font-medium text-[#fbf6ec]">{pt.name}</td>
                  <td className="px-3.5 py-2.5 font-code text-xs text-[#fae3ad]">
                    {pt.locationOrCode}
                  </td>
                  <td className="px-3.5 py-2.5 text-xs leading-relaxed text-[#cec8bc]">
                    {pt.description}
                  </td>
                </tr>
              ))}
              {filteredPoints.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-sm text-[#9b968d]">
                    Keine Earth Zero Points passend zur Suche „{query}“ gefunden.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Section 6 Completeness Note */}
        <div className="rounded-xl border border-white/10 bg-[#0b1226]/80 p-4 text-xs leading-relaxed text-[#bdb7ab]">
          <strong className="text-[#fae3ad]">6. Hinweise zur geometrischen Struktur &amp; Vollständigkeit:</strong>{' '}
          {EARTH_ZERO_POINTS.completenessNote}
        </div>
      </section>
    </div>
  );
}
