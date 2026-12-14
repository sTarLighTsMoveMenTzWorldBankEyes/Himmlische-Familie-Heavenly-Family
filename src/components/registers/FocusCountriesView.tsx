import { useMemo, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { ATLAS_ARCHITECTURE, FOCUS_COUNTRIES } from '../../data/registers/types';

export function FocusCountriesView() {
  const [selectedRank, setSelectedRank] = useState<number | 'all'>('all');

  const visibleCountries = useMemo(
    () =>
      selectedRank === 'all'
        ? FOCUS_COUNTRIES
        : FOCUS_COUNTRIES.filter((c) => c.rank === selectedRank),
    [selectedRank],
  );

  return (
    <div className="space-y-7">
      {/* International Partner & Umbrella Networks (No contact emails) */}
      <section aria-label="Internationale Partner- und Dachnetzwerke" className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-display text-2xl font-medium text-[#fbf6ec]">
            Teil A · 8 Fokus-Länder &amp; Internationale Dachnetzwerke
          </h3>
          <span className="text-xs text-[#8bc2f5] tabular-nums">
            Stand: 04.12.2026 · Ohne Kontakt-E-Mail-Adressen
          </span>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {ATLAS_ARCHITECTURE.internationalNetworks.map((net) => (
            <div
              key={net.name}
              className="rounded-xl border border-white/10 bg-[#070c1b]/85 p-3.5 text-xs space-y-1"
            >
              <div className="flex items-start justify-between gap-2">
                <a
                  href={net.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-[#fbf6ec] hover:text-[#fae3ad] inline-flex items-center gap-1"
                >
                  {net.name}
                  <ExternalLink className="h-3 w-3 shrink-0 text-[#8bc2f5]" aria-hidden="true" />
                </a>
                <span className="shrink-0 font-code text-[11px] text-[#dfb86b]">{net.status}</span>
              </div>
              <p className="font-code text-[11px] text-[#9cb0c9] truncate">{net.url}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 8 Focus Country Selector */}
      <section aria-label="8 Fokus-Länder-Dossiers" className="space-y-4">
        <div className="flex flex-wrap items-center gap-1 rounded-lg border border-white/10 bg-[#060a18] p-1">
          <button
            type="button"
            onClick={() => setSelectedRank('all')}
            className={`whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
              selectedRank === 'all'
                ? 'bg-[#dfb86b]/22 text-[#fff3d4]'
                : 'text-[#a8a49a] hover:text-[#f4efe6]'
            }`}
          >
            Alle 8 Fokus-Länder
          </button>
          {FOCUS_COUNTRIES.map((c) => (
            <button
              key={c.rank}
              type="button"
              onClick={() => setSelectedRank(c.rank)}
              className={`whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                selectedRank === c.rank
                  ? 'bg-[#dfb86b]/22 text-[#fff3d4]'
                  : 'text-[#a8a49a] hover:text-[#f4efe6]'
              }`}
            >
              {c.rank}. {c.country}
            </button>
          ))}
        </div>

        {/* Full Dossier Cards */}
        <div className="space-y-5">
          {visibleCountries.map((country) => (
            <article
              key={country.rank}
              className="rounded-xl border border-[#dfb86b]/24 bg-[#080e20]/90 p-5 space-y-4"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-white/10 pb-3">
                <div>
                  <p className="font-code text-xs text-[#dfb86b] tabular-nums">
                    FOKUS {country.rank}/8 · {country.iso} · DP Masterbook #{country.masterbookId}
                  </p>
                  <h4 className="mt-0.5 font-display text-2xl font-medium text-[#fbf6ec]">
                    {country.country}
                  </h4>
                </div>
                <span className="font-code text-[11px] text-[#9cb0c9] tabular-nums">
                  Verifiziert: {country.verifiedAt}
                </span>
              </div>

              <div className="grid gap-3 text-xs sm:grid-cols-2">
                <p className="text-[#e3ddd0]">
                  <strong className="text-[#fae3ad]">Staatsregierung:</strong> {country.government}
                </p>
                <p className="text-[#e3ddd0]">
                  <strong className="text-[#fae3ad]">Hauptstadt &amp; Kenndaten:</strong>{' '}
                  {country.capitalAndStats}
                </p>
                <p className="text-[#cec8bc]">
                  <strong className="text-[#8bc2f5]">Orte &amp; Zero-Point-Placements:</strong>{' '}
                  {country.zeroPoints}
                </p>
                <p className="text-[#cec8bc]">
                  <strong className="text-[#8bc2f5]">Landgrenzen-Matrix:</strong> {country.borders}
                </p>
              </div>

              {/* Oversight Bodies Table */}
              <div className="overflow-x-auto rounded-lg border border-white/10 bg-[#050916]">
                <table className="w-full min-w-[640px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 bg-[#0c142a] font-medium text-[#d4cfc3]">
                      <th className="px-3 py-2.5 w-[28%]">Kontrollgremium &amp; Hyperlink</th>
                      <th className="px-3 py-2.5 w-[26%]">Stabschef/-in / Vorsitz</th>
                      <th className="px-3 py-2.5">Befugnisse &amp; Zuständigkeit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/8">
                    {country.oversightBodies.map((body) => (
                      <tr key={`${country.rank}-${body.name}`}>
                        <td className="px-3 py-2.5 align-top space-y-1">
                          <div className="font-medium text-[#fbf6ec]">{body.name}</div>
                          <a
                            href={body.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-code text-[11px] text-[#8bc2f5] hover:underline break-all"
                          >
                            {body.url}
                            <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                          </a>
                          <div className="font-code text-[10px] text-[#dfb86b]">
                            {body.httpStatus}
                          </div>
                        </td>
                        <td className="px-3 py-2.5 align-top leading-relaxed text-[#e6e0d4]">
                          {body.chair}
                        </td>
                        <td className="px-3 py-2.5 align-top leading-relaxed text-[#cec8bc]">
                          {body.mandate}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Partner Portals & Dev APIs (All contact emails removed) */}
              <div className="grid gap-3 border-t border-white/10 pt-3 text-xs sm:grid-cols-2">
                <div className="space-y-1">
                  <p className="font-medium text-[#8bc2f5]">Partnerportale</p>
                  <p className="leading-relaxed text-[#cec8bc]">
                    {country.partnerPortals.join(' · ')}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="font-medium text-[#fae3ad]">Development- / Open-Data-APIs</p>
                  <p className="leading-relaxed text-[#cec8bc]">{country.devApis.join(' · ')}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
