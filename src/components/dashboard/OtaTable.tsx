"use client";

import { useState, useCallback, useMemo } from "react";
import { useOtaTable } from "@/hooks/useOtaTable";
import { useTimelineContext } from "@/context/TimelineContext";
import ScoreCell from "./ScoreCell";
import ScoreLegend from "./ScoreLegend";
import Pagination from "./Pagination";
import FilterDropdown from "./FilterDropdown";
import { SearchIcon } from "@/components/icons/Icons";

const DAYS = ["Total", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"] as const;
type DayKey = "total" | "lundi" | "mardi" | "mercredi" | "jeudi" | "vendredi" | "samedi";
const DAY_KEYS: DayKey[] = ["total", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];

const AVATAR_COLORS = [
  "bg-blue-100 text-blue-700",
  "bg-emerald-100 text-emerald-700",
  "bg-purple-100 text-purple-700",
  "bg-orange-100 text-orange-700",
  "bg-pink-100 text-pink-700",
  "bg-cyan-100 text-cyan-700",
  "bg-yellow-100 text-yellow-700",
  "bg-red-100 text-red-700",
];

function avatarColor(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function initials(name: string) {
  const parts = name.trim().split(" ");
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

// ─── Empty state ──────────────────────────────────────────────────────────────

function EmptyState({ reason }: { reason: "no-data" | "no-filter-match"; timeline: string }) {
  if (reason === "no-data") {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-3">
        <span className="text-4xl">📭</span>
        <p className="text-sm font-semibold text-gray-700">Aucune donnée disponible</p>
        <p className="text-xs text-gray-400 text-center max-w-xs">
          Il n&apos;y a pas encore de RDV enregistrés pour cette période.
        </p>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3">
      <span className="text-4xl">🔍</span>
      <p className="text-sm font-semibold text-gray-700">Aucun résultat</p>
      <p className="text-xs text-gray-400 text-center max-w-xs">
        Aucun agent ne correspond à votre recherche ou aux filtres sélectionnés.
      </p>
    </div>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function OtaTable() {
  const { selected: timeline } = useTimelineContext();

  const [selectedAgences, setSelectedAgences] = useState<string[]>([]);
  const [selectedPays,    setSelectedPays]    = useState<string[]>([]);
  const [filterOpen,      setFilterOpen]      = useState(false);

  const toggleAgence = useCallback((v: string) => {
    setSelectedAgences((prev) =>
      prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v]
    );
  }, []);

  const togglePays = useCallback((v: string) => {
    setSelectedPays((prev) =>
      prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v]
    );
  }, []);

  const clearFilters = useCallback(() => {
    setSelectedAgences([]);
    setSelectedPays([]);
  }, []);

  const { search, setSearch, page, setPage, totalPages, paginated, totals, allZero, filtered, hasActiveFilters } =
    useOtaTable(timeline, selectedAgences, selectedPays);

  // Max value across all filtered rows — used to scale ScoreCell bars
  const maxValue = useMemo(
    () => Math.max(1, ...filtered.map((a) => a.total)),
    [filtered]
  );

  // Determine empty state reason
  const emptyReason: "no-data" | "no-filter-match" | null =
    filtered.length === 0
      ? hasActiveFilters
        ? "no-filter-match"
        : "no-data"
      : allZero && !hasActiveFilters
      ? "no-data"
      : null;

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <h2 className="text-base font-semibold text-gray-900">Nombre de RDV par OTA</h2>
          {/* Active timeline badge */}
          <span className="text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full">
            {timeline}
          </span>
          <ScoreLegend />
        </div>
        <div className="flex items-center gap-2">
          {/* Search */}
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400">
              <SearchIcon />
            </span>
            <input
              type="text"
              placeholder="Rechercher un agent..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 w-52 transition-all"
            />
          </div>

          {/* Filter dropdown */}
          <FilterDropdown
            selectedAgences={selectedAgences}
            selectedPays={selectedPays}
            onToggleAgence={toggleAgence}
            onTogglePays={togglePays}
            onClear={clearFilters}
            open={filterOpen}
            setOpen={setFilterOpen}
          />
        </div>
      </div>

      {/* Active filter chips */}
      {(selectedAgences.length > 0 || selectedPays.length > 0) && (
        <div className="flex flex-wrap gap-1.5 px-6 py-2.5 border-b border-gray-50 bg-gray-50/50">
          {selectedAgences.map((a) => (
            <span
              key={a}
              className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 text-xs font-medium px-2.5 py-1 rounded-full border border-emerald-200"
            >
              {a}
              <button onClick={() => toggleAgence(a)} className="ml-0.5 hover:text-emerald-900 font-bold" aria-label={`Retirer ${a}`}>×</button>
            </span>
          ))}
          {selectedPays.map((p) => (
            <span
              key={p}
              className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 text-xs font-medium px-2.5 py-1 rounded-full border border-blue-200"
            >
              {p}
              <button onClick={() => togglePays(p)} className="ml-0.5 hover:text-blue-900 font-bold" aria-label={`Retirer ${p}`}>×</button>
            </span>
          ))}
        </div>
      )}

      {/* Empty state — covers both "no data for period" and "no filter match" */}
      {emptyReason ? (
        <EmptyState reason={emptyReason} timeline={timeline} />
      ) : (
        <>
          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider w-10">#</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Nom</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Agence</th>
                  {DAYS.map((d) => (
                    <th key={d} className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                      {d}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paginated.map((agent, idx) => (
                  <tr
                    key={agent.id}
                    className="border-b border-gray-50 hover:bg-gray-50/70 transition-colors"
                  >
                    <td className="px-5 py-3 text-xs text-gray-400 tabular-nums">
                      {(page - 1) * 10 + idx + 1}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-[11px] font-bold shrink-0 ${avatarColor(agent.name)}`}>
                          {initials(agent.name)}
                        </div>
                        <span className="text-sm font-medium text-gray-800 whitespace-nowrap">{agent.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full whitespace-nowrap">
                        {agent.agence}
                      </span>
                    </td>
                    {DAY_KEYS.map((key) => (
                      <td key={key} className="px-3 py-2.5">
                        <ScoreCell value={agent[key]} max={maxValue} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination — hidden when filters are active */}
          {hasActiveFilters ? (
            <div className="flex items-center justify-center gap-2 py-3 border-t border-gray-100 bg-gray-50/50">
              <span className="text-xs text-emerald-700 font-medium bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                {filtered.length} résultat{filtered.length > 1 ? "s" : ""} — tous affichés
              </span>
            </div>
          ) : (
            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
          )}

          {/* Totals row */}
          <div className="border-t border-gray-200 bg-gray-50/80">
            <table className="w-full text-sm">
              <tbody>
                <tr>
                  <td className="px-5 py-3 text-xs text-gray-400">—</td>
                  <td className="px-4 py-3 text-sm font-semibold text-gray-700" colSpan={2}>Total</td>
                  {DAY_KEYS.map((key) => (
                    <td key={key} className="px-3 py-3">
                      <ScoreCell value={totals[key]} isTotal />
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
