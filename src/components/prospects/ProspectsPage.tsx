"use client";

import { useProspectForm } from "@/context/ProspectFormContext";
import ProspectsStatCards from "./ProspectsStatCards";
import ProspectsTable from "./ProspectsTable";

function PlusIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

export default function ProspectsPage() {
  const { open } = useProspectForm();

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-1 h-5 rounded-full bg-emerald-500" />
            <h1 className="text-xl font-bold text-gray-900">Prospects</h1>
          </div>
          <p className="text-sm text-gray-400 ml-3">
            Gérez et suivez votre portefeuille de prospects.
          </p>
        </div>

        <button
          type="button"
          onClick={() => open()}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-emerald-600/25 transition-all hover:bg-emerald-700 hover:shadow-lg hover:shadow-emerald-600/30 active:scale-95"
        >
          <PlusIcon />
          Nouveau prospect
        </button>
      </div>

      <ProspectsStatCards />
      <ProspectsTable />
    </div>
  );
}
