"use client";

import { useState } from "react";

const LEVELS = [
  {
    label: "Aucun RDV",
    pill: "bg-gray-100 border border-gray-200",
    text: "text-gray-400",
    bar: "bg-gray-300",
    barWidth: "0%",
    desc: "0 rendez-vous sur la période",
  },
  {
    label: "Faible",
    pill: "bg-sky-50 border border-sky-200",
    text: "text-sky-600",
    bar: "bg-gradient-to-r from-sky-300 to-sky-400",
    barWidth: "20%",
    desc: "< 15 % du meilleur agent",
  },
  {
    label: "Moyen",
    pill: "bg-violet-50 border border-violet-200",
    text: "text-violet-600",
    bar: "bg-gradient-to-r from-violet-400 to-purple-400",
    barWidth: "45%",
    desc: "15 – 35 % du meilleur agent",
  },
  {
    label: "Bon",
    pill: "bg-emerald-50 border border-emerald-200",
    text: "text-emerald-700",
    bar: "bg-gradient-to-r from-emerald-400 to-teal-400",
    barWidth: "70%",
    desc: "35 – 65 % du meilleur agent",
  },
  {
    label: "Excellent",
    pill: "bg-emerald-100 border border-emerald-300",
    text: "text-emerald-800",
    bar: "bg-gradient-to-r from-emerald-500 to-teal-500",
    barWidth: "100%",
    desc: "> 65 % du meilleur agent",
  },
];

export default function ScoreLegend() {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-600 transition-colors px-2 py-1 rounded-lg hover:bg-gray-100"
        aria-label="Légende des couleurs"
      >
        {/* Mini preview of the 4 colors */}
        <span className="flex items-center gap-0.5">
          {["bg-gray-300", "bg-sky-400", "bg-violet-400", "bg-emerald-400", "bg-emerald-600"].map((c, i) => (
            <span key={i} className={`w-2 h-2 rounded-full ${c}`} />
          ))}
        </span>
        <span>Légende</span>
        <span className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}>▾</span>
      </button>

      {open && (
        <>
          {/* Backdrop */}
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />

          {/* Panel */}
          <div className="absolute right-0 top-full mt-2 z-20 w-80 bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden">
            {/* Header */}
            <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
              <p className="text-xs font-semibold text-gray-700 uppercase tracking-wide">
                Comment lire les indicateurs
              </p>
            </div>

            {/* Bar explanation */}
            <div className="px-4 py-3 border-b border-gray-100">
              <p className="text-xs text-gray-500 leading-relaxed">
                La <span className="font-semibold text-gray-700">barre de progression</span> est
                relative au meilleur agent visible dans la table. Si l&apos;agent le plus actif a
                20 RDV, sa barre est à 100 % et les autres sont proportionnelles.
              </p>
            </div>

            {/* Color levels */}
            <div className="px-4 py-3 space-y-2.5">
              <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide mb-1">
                Niveaux de couleur
              </p>
              {LEVELS.map((lvl) => (
                <div key={lvl.label} className="flex items-center gap-3">
                  {/* Pill preview */}
                  <div className={`flex flex-col gap-0.5 rounded-lg px-2.5 py-1.5 w-14 shrink-0 ${lvl.pill}`}>
                    <span className={`text-xs font-bold tabular-nums leading-none ${lvl.text}`}>
                      {lvl.label === "Aucun RDV" ? "0" : lvl.label === "Faible" ? "2" : lvl.label === "Moyen" ? "5" : lvl.label === "Bon" ? "10" : "18"}
                    </span>
                    <div className="w-full h-1 rounded-full bg-black/5 overflow-hidden">
                      <div className={`h-full rounded-full ${lvl.bar}`} style={{ width: lvl.barWidth }} />
                    </div>
                  </div>
                  {/* Description */}
                  <div>
                    <p className="text-xs font-semibold text-gray-700">{lvl.label}</p>
                    <p className="text-[11px] text-gray-400">{lvl.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Footer note */}
            <div className="px-4 py-2.5 bg-gray-50 border-t border-gray-100">
              <p className="text-[11px] text-gray-400">
                💡 Les couleurs se recalculent automatiquement selon la période et les filtres actifs.
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
