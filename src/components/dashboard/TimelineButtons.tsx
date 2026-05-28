"use client";

import { useTimelineContext } from "@/context/TimelineContext";

const PERIOD_ICONS: Record<string, string> = {
  "All":                 "",
  "Aujourd'hui":         "",
  "Cette semaine":       "",
  "La semaine dernière": "",
  "Ce mois":             "",
  "Le mois dernier":     "",
  "Les 3 derniers mois": "",
};

export default function TimelineButtons() {
  const { options, selected, setSelected } = useTimelineContext();

  return (
    <div className="flex items-center gap-1 flex-wrap justify-end">
      {options.map((opt) => {
        const isActive = selected === opt;
        const isAll    = opt === "All";

        return (
          <button
            key={opt}
            onClick={() => setSelected(opt)}
            className={`
              inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium
              transition-all duration-200 whitespace-nowrap select-none
              ${isActive
                ? isAll
                  ? "bg-gray-800 text-white shadow-md shadow-gray-800/30 scale-[1.03]"
                  : "bg-emerald-600 text-white shadow-md shadow-emerald-600/30 scale-[1.03]"
                : isAll
                  ? "bg-gray-100 border border-gray-300 text-gray-600 hover:bg-gray-200 hover:text-gray-800"
                  : "bg-white border border-gray-200 text-gray-500 hover:border-emerald-300 hover:text-emerald-700 hover:bg-emerald-50"
              }
            `}
          >
            <span className={`leading-none ${isAll ? "text-sm font-bold" : "text-[11px]"}`}>
              {PERIOD_ICONS[opt]}
            </span>
            {opt}
          </button>
        );
      })}
    </div>
  );
}
