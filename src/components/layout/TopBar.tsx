"use client";

import { SearchIcon, BellIcon, PlusIcon } from "@/components/icons/Icons";
import { useRdvForm } from "@/context/RdvFormContext";

export default function TopBar() {
  const { open } = useRdvForm();

  return (
    <header className="h-14 bg-white border-b border-gray-100 flex items-center justify-between px-6 shrink-0">
      {/* Left */}
      <div>
        <p className="text-[11px] text-gray-400 mb-0.5">
          Dashboard &rsaquo; <span className="text-gray-500">Vue d&apos;ensemble</span>
        </p>
        <h1 className="text-base font-semibold text-gray-900 leading-none">Tableau de bord</h1>
      </div>

      {/* Center: search */}
      <div className="relative w-72 hidden md:block">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400">
          <SearchIcon />
        </span>
        <input
          type="text"
          placeholder="Rechercher prospects, agents..."
          className="w-full pl-9 pr-10 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-400 transition-all"
        />
        <kbd className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded font-mono">
          ⌘K
        </kbd>
      </div>

      {/* Right: actions */}
      <div className="flex items-center gap-2">
        <button className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 transition-colors relative">
          <span className="w-4 h-4">
            <BellIcon />
          </span>
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-emerald-500 rounded-full" />
        </button>
        <button
          onClick={() => open()}
          className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-sm font-medium px-3.5 py-2 rounded-lg transition-colors shadow-sm shadow-emerald-600/20"
        >
          <span className="w-4 h-4"><PlusIcon /></span>
          Nouveau RDV
        </button>
      </div>
    </header>
  );
}
