"use client";

import { useState } from "react";
import { useProspects } from "@/hooks/useProspects";
import ProspectsFilters from "./ProspectsFilters";
import ProspectsTableRow from "./ProspectsTableRow";
import Pagination from "@/components/dashboard/Pagination";

// ─── Empty state ──────────────────────────────────────────────────────────────

function EmptyState({ hasFilters }: { hasFilters: boolean }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center text-3xl">
        {hasFilters ? "🔍" : "📭"}
      </div>
      <div className="text-center">
        <p className="text-sm font-semibold text-gray-700 mb-1">
          {hasFilters ? "Aucun résultat" : "Aucun prospect"}
        </p>
        <p className="text-xs text-gray-400 max-w-xs">
          {hasFilters
            ? "Aucun prospect ne correspond à votre recherche ou aux filtres sélectionnés."
            : "Il n'y a pas encore de prospects enregistrés."}
        </p>
      </div>
    </div>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function ProspectsTable() {
  const {
    search, setSearch,
    selectedStatus, toggleStatus,
    selectedPays, togglePays,
    selectedOrigin, toggleOrigin,
    dateFrom, setDateFrom,
    dateTo, setDateTo,
    clearFilters,
    hasActiveFilters,
    filtered,
    paginated,
    page, setPage,
    totalPages,
  } = useProspects();

  const [checkedIds, setCheckedIds] = useState<Set<string>>(new Set());

  const allChecked =
    paginated.length > 0 && paginated.every((p) => checkedIds.has(p.id));

  const toggleAll = () => {
    if (allChecked) {
      setCheckedIds((prev) => {
        const next = new Set(prev);
        paginated.forEach((p) => next.delete(p.id));
        return next;
      });
    } else {
      setCheckedIds((prev) => {
        const next = new Set(prev);
        paginated.forEach((p) => next.add(p.id));
        return next;
      });
    }
  };

  const toggleRow = (id: string) => {
    setCheckedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-5 pt-5 pb-4 border-b border-gray-50">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <h2 className="text-sm font-semibold text-gray-900">Liste des prospects</h2>
            <span className="text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full">
              {filtered.length}
            </span>
          </div>
          {checkedIds.size > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500">{checkedIds.size} sélectionné{checkedIds.size > 1 ? "s" : ""}</span>
              <button className="text-xs text-red-600 border border-red-200 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors font-medium">
                Supprimer
              </button>
              <button className="text-xs text-blue-600 border border-blue-200 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors font-medium">
                Exporter
              </button>
            </div>
          )}
        </div>
        <ProspectsFilters
          search={search}
          setSearch={setSearch}
          selectedStatus={selectedStatus}
          toggleStatus={toggleStatus}
          selectedPays={selectedPays}
          togglePays={togglePays}
          selectedOrigin={selectedOrigin}
          toggleOrigin={toggleOrigin}
          dateFrom={dateFrom}
          setDateFrom={setDateFrom}
          dateTo={dateTo}
          setDateTo={setDateTo}
          hasActiveFilters={hasActiveFilters}
          clearFilters={clearFilters}
        />
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <EmptyState hasFilters={hasActiveFilters} />
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="px-4 py-3 w-10">
                    <input
                      type="checkbox"
                      checked={allChecked}
                      onChange={toggleAll}
                      className="w-4 h-4 rounded border-gray-300 text-emerald-600 accent-emerald-600 cursor-pointer"
                      aria-label="Tout sélectionner"
                    />
                  </th>
                  {["Client", "Téléphone", "Localisation", "Statut", "Dossiers", "Origine", "Créé le"].map((col) => (
                    <th key={col} className="text-left px-4 py-3 text-[11px] font-semibold text-gray-400 uppercase tracking-wider whitespace-nowrap">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paginated.map((prospect) => (
                  <ProspectsTableRow
                    key={prospect.id}
                    prospect={prospect}
                    checked={checkedIds.has(prospect.id)}
                    onCheck={() => toggleRow(prospect.id)}
                  />
                ))}
              </tbody>
            </table>
          </div>

          {/* Footer */}
          {hasActiveFilters ? (
            <div className="flex items-center justify-center gap-2 py-3.5 border-t border-gray-50">
              <span className="text-xs text-emerald-700 font-medium bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                {filtered.length} résultat{filtered.length > 1 ? "s" : ""} — tous affichés
              </span>
            </div>
          ) : (
            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
          )}
        </>
      )}
    </div>
  );
}
