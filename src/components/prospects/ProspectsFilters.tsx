"use client";

import { useEffect, useRef, useState } from "react";
import {
  SearchIcon,
  FilterIcon,
  ChevronDownIcon,
} from "@/components/icons/Icons";
import {
  prospectStatuses,
  prospectOrigins,
  prospectCountries,
  STATUS_LABELS,
  type ProspectStatus,
} from "@/data/prospectsData";

// ─── Generic multi-select dropdown ───────────────────────────────────────────

interface MultiDropdownProps {
  label: string;
  options: string[];
  selected: string[];
  onToggle: (v: string) => void;
  renderLabel?: (v: string) => string;
}

function MultiDropdown({ label, options, selected, onToggle, renderLabel }: MultiDropdownProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    if (open) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const active = selected.length > 0;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium border rounded-lg transition-all whitespace-nowrap ${
          active
            ? "border-emerald-400 bg-emerald-50 text-emerald-700 shadow-sm shadow-emerald-500/10"
            : "border-gray-200 text-gray-600 bg-white hover:bg-gray-50 hover:border-gray-300"
        }`}
      >
        {active && (
          <span className="bg-emerald-600 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center shrink-0">
            {selected.length}
          </span>
        )}
        {active ? `${label} (${selected.length})` : label}
        <span className={`w-3 h-3 text-gray-400 transition-transform duration-200 ${open ? "rotate-180" : ""}`}>
          <ChevronDownIcon />
        </span>
      </button>

      {open && (
        <div className="absolute left-0 z-30 mt-1.5 w-52 bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden">
          <div className="px-3 py-2 border-b border-gray-100">
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">{label}</p>
          </div>
          <div className="max-h-60 overflow-y-auto py-1">
            {options.map((opt) => {
              const isSelected = selected.includes(opt);
              return (
                <label
                  key={opt}
                  className={`flex items-center justify-between px-3 py-2 cursor-pointer transition-colors ${
                    isSelected ? "bg-emerald-50" : "hover:bg-gray-50"
                  }`}
                >
                  <span className={`text-sm ${isSelected ? "text-emerald-700 font-medium" : "text-gray-700"}`}>
                    {renderLabel ? renderLabel(opt) : opt}
                  </span>
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => onToggle(opt)}
                    className="w-4 h-4 rounded border-gray-300 text-emerald-600 accent-emerald-600 cursor-pointer"
                  />
                </label>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Props ────────────────────────────────────────────────────────────────────

interface Props {
  search:         string;
  setSearch:      (v: string) => void;
  selectedStatus: string[];
  toggleStatus:   (v: string) => void;
  selectedPays:   string[];
  togglePays:     (v: string) => void;
  selectedOrigin: string[];
  toggleOrigin:   (v: string) => void;
  dateFrom:       string;
  setDateFrom:    (v: string) => void;
  dateTo:         string;
  setDateTo:      (v: string) => void;
  hasActiveFilters: boolean;
  clearFilters:   () => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function ProspectsFilters({
  search, setSearch,
  selectedStatus, toggleStatus,
  selectedPays, togglePays,
  selectedOrigin, toggleOrigin,
  dateFrom, setDateFrom,
  dateTo, setDateTo,
  hasActiveFilters, clearFilters,
}: Props) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      {/* Search */}
      <div className="relative flex-1 min-w-52">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400">
          <SearchIcon />
        </span>
        <input
          type="text"
          placeholder="Rechercher par nom, email, téléphone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50/80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all"
        />
      </div>

      {/* Divider */}
      <div className="w-px h-6 bg-gray-200 hidden sm:block" />

      {/* Statuts */}
      <MultiDropdown
        label="Statut"
        options={prospectStatuses}
        selected={selectedStatus}
        onToggle={toggleStatus}
        renderLabel={(v) => STATUS_LABELS[v as ProspectStatus]}
      />

      {/* Pays */}
      <MultiDropdown
        label="Pays"
        options={prospectCountries}
        selected={selectedPays}
        onToggle={togglePays}
      />

      {/* Origines */}
      <MultiDropdown
        label="Origine"
        options={prospectOrigins}
        selected={selectedOrigin}
        onToggle={toggleOrigin}
      />

      {/* Dates */}
      <div className="flex items-center gap-1.5">
        <input
          type="date"
          value={dateFrom}
          onChange={(e) => setDateFrom(e.target.value)}
          title="Date de début"
          className={`px-3 py-2 text-xs border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all ${
            dateFrom ? "border-emerald-400 bg-emerald-50 text-emerald-700" : "border-gray-200 text-gray-500 bg-white"
          }`}
        />
        <span className="text-xs text-gray-400">→</span>
        <input
          type="date"
          value={dateTo}
          onChange={(e) => setDateTo(e.target.value)}
          title="Date de fin"
          className={`px-3 py-2 text-xs border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all ${
            dateTo ? "border-emerald-400 bg-emerald-50 text-emerald-700" : "border-gray-200 text-gray-500 bg-white"
          }`}
        />
      </div>

      {/* Clear / advanced */}
      {hasActiveFilters ? (
        <button
          type="button"
          onClick={clearFilters}
          className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-red-200 text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors whitespace-nowrap"
        >
          <span className="w-3 h-3"><FilterIcon /></span>
          Effacer
        </button>
      ) : (
        <button
          type="button"
          className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-gray-200 text-gray-500 rounded-lg hover:bg-gray-50 transition-colors whitespace-nowrap"
        >
          <span className="w-3 h-3"><FilterIcon /></span>
          Filtres
        </button>
      )}
    </div>
  );
}
