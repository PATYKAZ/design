"use client";

import { useEffect, useRef } from "react";
import { agenceList, paysList } from "@/data/mockData";
import { FilterIcon, ChevronDownIcon } from "@/components/icons/Icons";

interface Props {
  selectedAgences: string[];
  selectedPays: string[];
  onToggleAgence: (v: string) => void;
  onTogglePays: (v: string) => void;
  onClear: () => void;
  open: boolean;
  setOpen: (v: boolean) => void;
}

function CheckRow({
  label,
  checked,
  onToggle,
}: {
  label: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <label className="flex items-center justify-between px-4 py-2 hover:bg-gray-50 cursor-pointer group">
      <span className="text-sm text-gray-700 group-hover:text-gray-900">{label}</span>
      <input
        type="checkbox"
        checked={checked}
        onChange={onToggle}
        className="w-4 h-4 rounded border-gray-300 text-emerald-600 accent-emerald-600 cursor-pointer"
      />
    </label>
  );
}

export default function FilterDropdown({
  selectedAgences,
  selectedPays,
  onToggleAgence,
  onTogglePays,
  onClear,
  open,
  setOpen,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const totalActive = selectedAgences.length + selectedPays.length;

  // Close on outside click
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open, setOpen]);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className={`flex items-center gap-1.5 px-3.5 py-2 text-sm border rounded-lg transition-colors ${
          totalActive > 0
            ? "border-emerald-400 bg-emerald-50 text-emerald-700"
            : "border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300"
        }`}
      >
        <span className="w-3.5 h-3.5"><FilterIcon /></span>
        Filter
        {totalActive > 0 && (
          <span className="ml-0.5 bg-emerald-600 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
            {totalActive}
          </span>
        )}
        <span className={`w-3.5 h-3.5 text-gray-400 transition-transform duration-200 ${open ? "rotate-180" : ""}`}>
          <ChevronDownIcon />
        </span>
      </button>

      {open && (
        <div className="absolute right-0 z-30 mt-1.5 w-72 bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Filtres</span>
            {totalActive > 0 && (
              <button
                onClick={onClear}
                className="text-xs text-emerald-600 hover:text-emerald-700 font-medium"
              >
                Tout effacer
              </button>
            )}
          </div>

          <div className="max-h-[420px] overflow-y-auto">
            {/* Section Agence */}
            <div>
              <div className="flex items-center justify-between px-4 py-2.5 bg-gray-50 border-b border-gray-100">
                <span className="text-sm font-semibold text-gray-800">Agence</span>
                <span className="w-4 h-4 text-gray-400"><ChevronDownIcon /></span>
              </div>
              {agenceList.map((agence) => (
                <CheckRow
                  key={agence}
                  label={agence}
                  checked={selectedAgences.includes(agence)}
                  onToggle={() => onToggleAgence(agence)}
                />
              ))}
            </div>

            {/* Divider */}
            <div className="border-t border-gray-100 my-1" />

            {/* Section Pays */}
            <div>
              <div className="flex items-center justify-between px-4 py-2.5 bg-gray-50 border-b border-gray-100">
                <span className="text-sm font-semibold text-gray-800">Pays</span>
                <span className="w-4 h-4 text-gray-400"><ChevronDownIcon /></span>
              </div>
              {paysList.map((pays) => (
                <CheckRow
                  key={pays}
                  label={pays}
                  checked={selectedPays.includes(pays)}
                  onToggle={() => onTogglePays(pays)}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
