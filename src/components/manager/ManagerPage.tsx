"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import { otaAgents, agenceList, paysList, REFERENCE_TODAY, getDateRange } from "@/data/mockData";
import { prospects, leadSources } from "@/data/prospectsData";
import { FilterIcon, ChevronDownIcon } from "@/components/icons/Icons";

// ─── Types ────────────────────────────────────────────────────────────────────

type Timeline = "All" | "Aujourd'hui" | "Cette semaine" | "La semaine dernière" | "Ce mois" | "Le mois dernier" | "Les 3 derniers mois";
type ViewMode = "semaine" | "mois" | "jour" | "annee";

const TIMELINE_OPTIONS: Timeline[] = [
  "All", "Aujourd'hui", "Cette semaine", "La semaine dernière",
  "Ce mois", "Le mois dernier", "Les 3 derniers mois",
];

const MONTHS = ["Janvier","Février","Mars","Avril","Mai","Juin","Juillet","Août","Septembre","Octobre","Novembre","Décembre"];
const TODAY = REFERENCE_TODAY;
const CURRENT_YEAR = new Date(TODAY).getFullYear();
// All years from 2020 to current
const ALL_YEARS = Array.from({ length: CURRENT_YEAR - 2019 }, (_, i) => 2020 + i);

type TableView = "rdv-encode" | "rdv-pris" | "prospection" | "tous-rdv" | "rdv-reporte" | "rdv-ca";

const TABLE_BUTTONS: { key: TableView; label: string; color: string }[] = [
  { key: "rdv-encode",   label: "RDV encodé",                  color: "bg-blue-500"   },
  { key: "rdv-pris",     label: "RDV pris",                    color: "bg-emerald-500"},
  { key: "prospection",  label: "Détails prospection directe", color: "bg-purple-500" },
  { key: "tous-rdv",     label: "Tous les rdv",                color: "bg-amber-500"  },
  { key: "rdv-reporte",  label: "RDV reporté ou avec devis",   color: "bg-indigo-500" },
  { key: "rdv-ca",       label: "Les rendez-vous CA",          color: "bg-rose-500"   },
];


// ─── Date helpers ─────────────────────────────────────────────────────────────

function parseRdvDate(str: string): string {
  if (!str) return "";
  try {
    const s = str
      .replace(" à ", " ")
      .replace(/(\d{1,2}) (janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre) (\d{4})/i,
        (_, d, m, y) => {
          const map: Record<string,string> = { janvier:"01",février:"02",mars:"03",avril:"04",mai:"05",juin:"06",juillet:"07",août:"08",septembre:"09",octobre:"10",novembre:"11",décembre:"12" };
          return `${y}-${map[m.toLowerCase()]}-${d.padStart(2,"0")}`;
        })
      .replace(" at ", " ");
    const d = new Date(s);
    if (isNaN(d.getTime())) return "";
    return d.toISOString().slice(0, 10);
  } catch { return ""; }
}

function inRange(date: string, range: { from: string; to: string } | null): boolean {
  if (!range) return true;
  return date >= range.from && date <= range.to;
}

function getDayRange(ref: Date): { from: string; to: string } {
  const d = ref.toISOString().slice(0,10);
  return { from: d, to: d };
}

function getMonthRange(year: number, month: number): { from: string; to: string } {
  const from = new Date(year, month, 1).toISOString().slice(0,10);
  const to   = new Date(year, month + 1, 0).toISOString().slice(0,10);
  return { from, to };
}

function getYearRange(year: number): { from: string; to: string } {
  return { from: `${year}-01-01`, to: `${year}-12-31` };
}


// ─── Shared UI: Search + Filter bar ──────────────────────────────────────────

function SearchBar({ value, onChange, placeholder = "Search" }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div className="relative">
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
      </span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="pl-8 pr-4 py-1.5 text-sm border border-gray-200 rounded-xl bg-gray-50 w-44 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all"
      />
    </div>
  );
}

interface SimpleFilterProps {
  options: string[];
  selected: string[];
  onToggle: (v: string) => void;
  onClear: () => void;
  label?: string;
}

function SimpleFilter({ options, selected, onToggle, onClear, label = "Filter" }: SimpleFilterProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function h(e: MouseEvent) { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); }
    if (open) document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open]);
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(v => !v)}
        className={`flex items-center gap-1.5 px-3.5 py-1.5 text-sm border rounded-xl transition-colors ${
          selected.length > 0 ? "border-emerald-400 bg-emerald-50 text-emerald-700" : "border-gray-200 text-gray-600 hover:bg-gray-50"
        }`}>
        <span className="w-3.5 h-3.5"><FilterIcon /></span>
        {label}
        {selected.length > 0 && (
          <span className="bg-emerald-600 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">{selected.length}</span>
        )}
        <span className={`w-3.5 h-3.5 text-gray-400 transition-transform ${open ? "rotate-180" : ""}`}><ChevronDownIcon /></span>
      </button>
      {open && (
        <div className="absolute right-0 z-30 mt-1.5 w-56 bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-gray-100">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Filtres</span>
            {selected.length > 0 && <button onClick={onClear} className="text-xs text-emerald-600 font-medium">Effacer</button>}
          </div>
          <div className="max-h-60 overflow-y-auto py-1">
            {options.map((o) => (
              <label key={o} className="flex items-center justify-between px-4 py-2 hover:bg-gray-50 cursor-pointer">
                <span className="text-sm text-gray-700">{o}</span>
                <input type="checkbox" checked={selected.includes(o)} onChange={() => onToggle(o)}
                  className="w-4 h-4 rounded border-gray-300 accent-emerald-600 cursor-pointer" />
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}


// ─── Timeline selector (same style as dashboard) ─────────────────────────────

function TimelineSelector({ selected, onChange }: { selected: Timeline; onChange: (v: Timeline) => void }) {
  return (
    <div className="flex items-center gap-1 flex-wrap">
      {TIMELINE_OPTIONS.map((opt) => {
        const isActive = selected === opt;
        const isAll = opt === "All";
        return (
          <button key={opt} onClick={() => onChange(opt)}
            className={`inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 whitespace-nowrap select-none ${
              isActive
                ? isAll ? "bg-gray-800 text-white shadow-md shadow-gray-800/30 scale-[1.03]"
                        : "bg-emerald-600 text-white shadow-md shadow-emerald-600/30 scale-[1.03]"
                : isAll ? "bg-gray-100 border border-gray-300 text-gray-600 hover:bg-gray-200"
                        : "bg-white border border-gray-200 text-gray-500 hover:border-emerald-300 hover:text-emerald-700 hover:bg-emerald-50"
            }`}>
            {opt}
          </button>
        );
      })}
    </div>
  );
}

// ─── View mode tabs (semaine / mois / jour / année) ───────────────────────────

function ViewModeTabs({ mode, onChange }: { mode: ViewMode; onChange: (v: ViewMode) => void }) {
  const tabs: { key: ViewMode; label: string }[] = [
    { key: "semaine", label: "Semaine" },
    { key: "mois",    label: "Mois" },
    { key: "jour",    label: "Jour" },
    { key: "annee",   label: "Année" },
  ];
  return (
    <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
      {tabs.map((t) => (
        <button key={t.key} onClick={() => onChange(t.key)}
          className={`px-3 py-1.5 text-xs font-semibold transition-colors border-r border-gray-200 last:border-r-0 ${
            mode === t.key ? "bg-gray-100 text-gray-800" : "text-gray-500 hover:bg-gray-50"
          }`}>
          {t.label}
        </button>
      ))}
    </div>
  );
}


// ─── Allowed sources context (filters all tables) ────────────────────────────

import { createContext, useContext } from "react";

const AllowedSourcesCtx = createContext<string[]>([]);
function useAllowedSources() { return useContext(AllowedSourcesCtx); }

function filterBySources(sources: readonly string[], allowed: string[]): string[] {
  if (allowed.length === 0) return [...sources];
  return [...sources].filter((s) => allowed.includes(s));
}



function RdvEncodeTable({ range, agenceFilter }: { range: { from: string; to: string } | null; agenceFilter: string[] }) {
  const [search, setSearch] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [filterAgences, setFilterAgences] = useState<string[]>([]);

  const rows = useMemo(() => {
    return agenceList
      .filter((a) => agenceFilter.length === 0 || agenceFilter.includes(a))
      .filter((a) => filterAgences.length === 0 || filterAgences.includes(a))
      .filter((a) => !search || a.toLowerCase().includes(search.toLowerCase()))
      .map((agence) => {
        const agents = otaAgents.filter((ag) => ag.agence === agence);
        const rdvs = agents.flatMap((ag) => ag.rdvs).filter((r) => inRange(r.date, range));
        return {
          agence,
          encoded:    rdvs.length,
          confirmed:  rdvs.filter((r) => r.status === "confirmed").length,
          cancelled:  rdvs.filter((r) => r.status === "cancelled").length,
          unreachable:rdvs.filter((r) => r.status === "unreachable").length,
          postponed:  rdvs.filter((r) => r.status === "postponed").length,
        };
      });
  }, [range, agenceFilter, filterAgences, search]);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <div className="w-1 h-5 rounded-full bg-blue-500" />
          <h3 className="text-sm font-bold text-gray-900">RDV encodé</h3>
        </div>
        <div className="flex items-center gap-2">
          <SearchBar value={search} onChange={setSearch} />
          <SimpleFilter options={agenceList} selected={filterAgences}
            onToggle={(v) => setFilterAgences(p => p.includes(v) ? p.filter(x=>x!==v) : [...p,v])}
            onClear={() => setFilterAgences([])} />
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50/50">
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide w-8">#</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Agence</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">RDV encodé</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Confirmé</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Annulé</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Injoignable</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Reporté</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={row.agence} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                <td className="px-5 py-3 text-xs text-gray-400">{i + 1}</td>
                <td className="px-4 py-3 font-medium text-gray-800">{row.agence}</td>
                <td className="px-4 py-3 text-gray-700">{row.encoded}</td>
                <td className="px-4 py-3 text-emerald-600 font-medium">{row.confirmed}</td>
                <td className="px-4 py-3 text-red-500">{row.cancelled}</td>
                <td className="px-4 py-3 text-orange-500">{row.unreachable}</td>
                <td className="px-4 py-3 text-purple-500">{row.postponed}</td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={7} className="px-5 py-8 text-center text-sm text-gray-400">Aucun résultat</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}


// ─── Table: RDV pris Cette semaine (par source) ───────────────────────────────

function RdvPrisCetteSemaineTable({ range }: { range: { from: string; to: string } | null }) {
  const [search, setSearch] = useState("");
  const [filterSources, setFilterSources] = useState<string[]>([]);
  const allowed = useAllowedSources();

  const rows = useMemo(() => {
    return filterBySources(leadSources, allowed)
      .filter((s) => filterSources.length === 0 || filterSources.includes(s))
      .filter((s) => !search || s.toLowerCase().includes(search.toLowerCase()))
      .map((source) => {
        const rdvs = prospects
          .flatMap((p) => p.rdvs.map((r) => ({ ...r, prospectSource: p.source ?? "" })))
          .filter((r) => r.source === source && inRange(parseRdvDate(r.datePriseRdv), range));
        return {
          source,
          total:      rdvs.length,
          confirmed:  rdvs.filter((r) => r.status === "qualifié").length,
          cancelled:  rdvs.filter((r) => r.status === "perdu").length,
          unreachable:rdvs.filter((r) => r.status === "non qualifié").length,
          postponed:  rdvs.filter((r) => r.status === "nouveau").length,
        };
      });
  }, [range, filterSources, search]);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex-1 min-w-0">
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <div className="w-1 h-5 rounded-full bg-emerald-500" />
          <h3 className="text-sm font-bold text-gray-900">RDV pris Cette semaine</h3>
        </div>
        <div className="flex items-center gap-2">
          <SearchBar value={search} onChange={setSearch} />
          <SimpleFilter options={filterBySources(leadSources, allowed)} selected={filterSources}
            onToggle={(v) => setFilterSources(p => p.includes(v) ? p.filter(x=>x!==v) : [...p,v])}
            onClear={() => setFilterSources([])} label="Source" />
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50/50">
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide w-8">#</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Source</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">RDV pris</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Confirmé</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Annulé</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Injoignable</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Reporté</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={row.source} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                <td className="px-5 py-3 text-xs text-gray-400">{i + 1}</td>
                <td className="px-4 py-3 font-medium text-gray-800">{row.source}</td>
                <td className="px-4 py-3 text-gray-700">{row.total}</td>
                <td className="px-4 py-3 text-emerald-600 font-medium">{row.confirmed}</td>
                <td className="px-4 py-3 text-red-500">{row.cancelled}</td>
                <td className="px-4 py-3 text-orange-500">{row.unreachable}</td>
                <td className="px-4 py-3 text-purple-500">{row.postponed}</td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={7} className="px-5 py-8 text-center text-sm text-gray-400">Aucun résultat</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}


// ─── Table: Détails prospection directe (par pays + agence) ──────────────────

function ProspectionDirecteTable({ range }: { range: { from: string; to: string } | null }) {
  const [search, setSearch] = useState("");
  const [filterPays, setFilterPays] = useState<string[]>([]);
  const [filterAgences, setFilterAgences] = useState<string[]>([]);

  const allPays    = useMemo(() => [...new Set(otaAgents.map((a) => a.pays))].sort(), []);
  const allAgences = useMemo(() => [...new Set(otaAgents.map((a) => a.agence))].sort(), []);

  const rows = useMemo(() => {
    const directRdvs = prospects
      .filter((p) => p.source === "Prospection directe")
      .flatMap((p) => p.rdvs.filter((r) => r.source === "Prospection directe" && inRange(parseRdvDate(r.datePriseRdv), range)));

    // Group by OTA name
    const byOta = new Map<string, number>();
    for (const r of directRdvs) {
      byOta.set(r.ota, (byOta.get(r.ota) ?? 0) + 1);
    }

    return otaAgents
      .filter((ag) => {
        if (filterPays.length > 0 && !filterPays.includes(ag.pays)) return false;
        if (filterAgences.length > 0 && !filterAgences.includes(ag.agence)) return false;
        return true;
      })
      .filter((ag) => !search || ag.name.toLowerCase().includes(search.toLowerCase()))
      .map((ag) => ({
        name:   ag.name,
        pays:   ag.pays,
        agence: ag.agence,
        total:  byOta.get(ag.name) ?? 0,
      }))
      .sort((a, b) => b.total - a.total);
  }, [range, filterPays, filterAgences, search]);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex-1 min-w-0">
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <div className="w-1 h-5 rounded-full bg-purple-500" />
          <h3 className="text-sm font-bold text-gray-900">Détails prospection directe</h3>
        </div>
        <div className="flex items-center gap-2">
          <SearchBar value={search} onChange={setSearch} />
          <SimpleFilter options={allPays} selected={filterPays}
            onToggle={(v) => setFilterPays(p => p.includes(v) ? p.filter(x=>x!==v) : [...p,v])}
            onClear={() => setFilterPays([])} label="Pays" />
          <SimpleFilter options={allAgences} selected={filterAgences}
            onToggle={(v) => setFilterAgences(p => p.includes(v) ? p.filter(x=>x!==v) : [...p,v])}
            onClear={() => setFilterAgences([])} label="Agence" />
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50/50">
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide w-8">#</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Pris par</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Pays</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Agence</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">RDV pris</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={row.name} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                <td className="px-5 py-3 text-xs text-gray-400">{i + 1}</td>
                <td className="px-4 py-3 font-medium text-gray-800">{row.name}</td>
                <td className="px-4 py-3 text-gray-500">{row.pays || "—"}</td>
                <td className="px-4 py-3 text-gray-500">{row.agence || "—"}</td>
                <td className="px-4 py-3 font-semibold text-gray-800">{row.total}</td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={5} className="px-5 py-8 text-center text-sm text-gray-400">Aucun résultat</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}


// ─── Table: Tous les RDV par mois (vue année) ─────────────────────────────────

function TousLesRdvTable({ year, sourceFilter }: { year: number; sourceFilter: string[] }) {
  const [search, setSearch] = useState("");
  const [filterSources, setFilterSources] = useState<string[]>([]);
  const allowed = useAllowedSources();

  const rows = useMemo(() => {
    return filterBySources(leadSources, allowed)
      .filter((s) => sourceFilter.length === 0 || sourceFilter.includes(s))
      .filter((s) => filterSources.length === 0 || filterSources.includes(s))
      .filter((s) => !search || s.toLowerCase().includes(search.toLowerCase()))
      .map((source) => {
        const monthCounts = MONTHS.map((_, mi) => {
          const range = getMonthRange(year, mi);
          return prospects
            .flatMap((p) => p.rdvs)
            .filter((r) => r.source === source && inRange(parseRdvDate(r.datePriseRdv), range))
            .length;
        });
        return { source, monthCounts };
      });
  }, [year, sourceFilter, filterSources, search]);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <div className="w-1 h-5 rounded-full bg-amber-500" />
          <h3 className="text-sm font-bold text-gray-900">Tous les rdv</h3>
        </div>
        <div className="flex items-center gap-2">
          <SearchBar value={search} onChange={setSearch} />
          <SimpleFilter options={filterBySources(leadSources, allowed)} selected={filterSources}
            onToggle={(v) => setFilterSources(p => p.includes(v) ? p.filter(x=>x!==v) : [...p,v])}
            onClear={() => setFilterSources([])} label="Source" />
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50/50">
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide w-8">#</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide min-w-[120px]">Source</th>
              {MONTHS.map((m) => (
                <th key={m} className="text-left px-3 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide min-w-[70px]">{m.slice(0,4)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={row.source} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                <td className="px-5 py-3 text-xs text-gray-400">{i + 1}</td>
                <td className="px-4 py-3 font-medium text-gray-800">{row.source}</td>
                {row.monthCounts.map((c, mi) => (
                  <td key={mi} className={`px-3 py-3 ${c > 0 ? "text-emerald-600 font-semibold" : "text-gray-400"}`}>{c}</td>
                ))}
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={14} className="px-5 py-8 text-center text-sm text-gray-400">Aucun résultat</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}


// ─── Table: RDV reporté ou avec devis (par mois) ─────────────────────────────

function RdvReporteTable({ year, sourceFilter }: { year: number; sourceFilter: string[] }) {
  const [search, setSearch] = useState("");
  const [filterSources, setFilterSources] = useState<string[]>([]);
  const allowed = useAllowedSources();

  const rows = useMemo(() => {
    return filterBySources(leadSources, allowed)
      .filter((s) => sourceFilter.length === 0 || sourceFilter.includes(s))
      .filter((s) => filterSources.length === 0 || filterSources.includes(s))
      .filter((s) => !search || s.toLowerCase().includes(search.toLowerCase()))
      .map((source) => {
        const monthCounts = MONTHS.map((_, mi) => {
          const range = getMonthRange(year, mi);
          return prospects
            .flatMap((p) => p.rdvs)
            .filter((r) => r.source === source && (r.status === "qualifié") && inRange(parseRdvDate(r.datePriseRdv), range))
            .length;
        });
        return { source, monthCounts };
      });
  }, [year, sourceFilter, filterSources, search, allowed]);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <div className="w-1 h-5 rounded-full bg-indigo-500" />
          <h3 className="text-sm font-bold text-gray-900">RDV reporté ou avec devis</h3>
        </div>
        <div className="flex items-center gap-2">
          <SearchBar value={search} onChange={setSearch} />
          <SimpleFilter options={filterBySources(leadSources, allowed)} selected={filterSources}
            onToggle={(v) => setFilterSources(p => p.includes(v) ? p.filter(x=>x!==v) : [...p,v])}
            onClear={() => setFilterSources([])} label="Source" />
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50/50">
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide w-8">#</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide min-w-[120px]">Source</th>
              {MONTHS.map((m) => (
                <th key={m} className="text-left px-3 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide min-w-[70px]">{m.slice(0,4)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={row.source} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                <td className="px-5 py-3 text-xs text-gray-400">{i + 1}</td>
                <td className="px-4 py-3 font-medium text-gray-800">{row.source}</td>
                {row.monthCounts.map((c, mi) => (
                  <td key={mi} className={`px-3 py-3 ${c > 0 ? "text-indigo-600 font-semibold" : "text-gray-400"}`}>{c}</td>
                ))}
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={14} className="px-5 py-8 text-center text-sm text-gray-400">Aucun résultat</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}


// ─── Kanban: Les rendez-vous CA ───────────────────────────────────────────────

const CA_STATUSES = [
  { key: "nouveau",       label: "ATTENTE CONFIRMATION", color: "bg-gray-100 text-gray-600 border-gray-200" },
  { key: "non qualifié",  label: "INJOIGNABLE",          color: "bg-orange-50 text-orange-600 border-orange-200" },
  { key: "qualifié",      label: "CONFIRMÉ",             color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  { key: "perdu",         label: "REPORTÉ SANS DATE",    color: "bg-red-50 text-red-600 border-red-200" },
];

function RdvCAKanban({ range }: { range: { from: string; to: string } | null }) {
  const [search, setSearch] = useState("");
  const [filterSources, setFilterSources] = useState<string[]>([]);
  const allowed = useAllowedSources();

  const allRdvs = useMemo(() => {
    return prospects.flatMap((p) =>
      p.rdvs
        .filter((r) => inRange(parseRdvDate(r.datePriseRdv), range))
        .filter((r) => allowed.length === 0 || allowed.includes(r.source))
        .filter((r) => filterSources.length === 0 || filterSources.includes(r.source))
        .filter((r) => !search || `${p.lastName} ${p.firstName}`.toLowerCase().includes(search.toLowerCase()) ||
          r.ota.toLowerCase().includes(search.toLowerCase()))
        .map((r) => ({
          id: r.id,
          prospect: `${p.lastName} ${p.firstName}`,
          address: [p.streetNumber, p.address, p.postalCode, p.city].filter(Boolean).join(" "),
          ota: r.ota,
          datePrise: r.datePriseRdv,
          dateRdv: r.dateDebut,
          status: r.status,
          source: r.source,
        }))
    );
  }, [range, filterSources, search, allowed]);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <div className="w-1 h-5 rounded-full bg-rose-500" />
          <h3 className="text-sm font-bold text-gray-900">Les rendez-vous CA</h3>
        </div>
        <div className="flex items-center gap-2">
          <SearchBar value={search} onChange={setSearch} />
          <SimpleFilter options={filterBySources(leadSources, allowed)} selected={filterSources}
            onToggle={(v) => setFilterSources(p => p.includes(v) ? p.filter(x=>x!==v) : [...p,v])}
            onClear={() => setFilterSources([])} label="Source" />
        </div>
      </div>
      <div className="p-5">
        <div className="flex gap-4">
          {CA_STATUSES.map((col) => {
            const cards = allRdvs.filter((r) => r.status === col.key);
            return (
              <div key={col.key} className="flex-1 min-w-0 flex flex-col gap-2">
                <div className={`flex items-center justify-between px-3 py-2 rounded-xl border text-xs font-bold uppercase tracking-wide ${col.color}`}>
                  <span>{col.label}</span>
                  <span className="bg-white/60 rounded-full px-1.5 py-0.5">{cards.length}</span>
                </div>
                <div className="flex flex-col gap-2 max-h-[480px] overflow-y-auto pr-0.5">
                  {cards.map((card) => (
                    <div key={card.id} className="bg-white border border-gray-100 rounded-xl p-3 shadow-sm hover:shadow-md transition-shadow">
                      <p className="text-sm font-bold text-gray-900 leading-snug">{card.prospect} ({card.ota})</p>
                      {card.address && <p className="text-xs text-gray-400 mt-0.5 leading-snug">{card.address}</p>}
                      <p className="text-xs text-gray-400 mt-1">
                        pris le {card.datePrise} pour le {card.dateRdv}
                      </p>
                    </div>
                  ))}
                  {cards.length === 0 && (
                    <div className="text-xs text-gray-300 text-center py-4">Aucun RDV</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}


// ─── Main component ───────────────────────────────────────────────────────────

export default function ManagerPage({ allowedSources = [], pageTitle = "Manager" }: { allowedSources?: string[]; pageTitle?: string }) {
  // Which table to show
  const [tableView, setTableView] = useState<TableView>("rdv-encode");

  // Period mode: timeline (relative) or free (absolute year/month/week/day)
  const [viewMode, setViewMode]       = useState<ViewMode>("semaine");
  const [timeline, setTimeline]       = useState<Timeline>("Cette semaine");

  // Free selectors
  const [selectedYear, setSelectedYear]   = useState<number>(CURRENT_YEAR);
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date(TODAY).getMonth());
  const [selectedDay, setSelectedDay]     = useState<string>(TODAY);

  // Global agence/pays filter
  const [agenceFilter, setAgenceFilter] = useState<string[]>([]);
  const [paysFilter, setPaysFilter]     = useState<string[]>([]);
  const [filterOpen, setFilterOpen]     = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function h(e: MouseEvent) { if (filterRef.current && !filterRef.current.contains(e.target as Node)) setFilterOpen(false); }
    if (filterOpen) document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [filterOpen]);

  // Compute the effective date range
  const range = useMemo((): { from: string; to: string } | null => {
    const ref = new Date(TODAY);
    if (viewMode === "annee")   return getYearRange(selectedYear);
    if (viewMode === "mois")    return getMonthRange(selectedYear, selectedMonth);
    if (viewMode === "jour")    return getDayRange(new Date(selectedDay + "T00:00:00"));
    // semaine: use timeline selector
    if (timeline === "All") return null;
    return getDateRange(timeline);
  }, [viewMode, timeline, selectedYear, selectedMonth, selectedDay]);

  // Week label for display — kept for potential future use
  const totalFilters = agenceFilter.length + paysFilter.length;

  return (
    <AllowedSourcesCtx.Provider value={allowedSources}>
    <div className="flex flex-col gap-5 pb-8">
      {/* Page header */}
      <div className="flex items-center gap-2">
        <div className="w-1 h-5 rounded-full bg-emerald-500" />
        <h1 className="text-xl font-bold text-gray-900">{pageTitle}</h1>
      </div>

      {/* ── Controls card ── */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-5 py-4 flex flex-col gap-4">

        {/* Row 1: Table selector buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          {TABLE_BUTTONS.map((btn) => (
            <button key={btn.key} onClick={() => setTableView(btn.key)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all border ${
                tableView === btn.key
                  ? "bg-gray-900 text-white border-gray-900 shadow-sm"
                  : "bg-white text-gray-600 border-gray-200 hover:border-gray-300 hover:bg-gray-50"
              }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${tableView === btn.key ? "bg-white" : btn.color}`} />
              {btn.label}
            </button>
          ))}
        </div>

        {/* Divider */}
        <div className="border-t border-gray-100" />

        {/* Row 2: ViewMode tabs + period selectors + global filter */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex flex-col gap-3">
            {/* ViewMode tabs */}
            <ViewModeTabs mode={viewMode} onChange={setViewMode} />

            {/* Period selectors depending on mode */}
            {viewMode === "semaine" && (
              <TimelineSelector selected={timeline} onChange={setTimeline} />
            )}

            {viewMode === "annee" && (
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-gray-400">Année</span>
                <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
                  <button onClick={() => setSelectedYear(y => y - 1)}
                    className="px-3 py-1.5 text-gray-500 hover:bg-gray-50 border-r border-gray-200 transition-colors text-sm font-bold">−</button>
                  <input
                    type="number"
                    value={selectedYear}
                    onChange={(e) => { const v = parseInt(e.target.value); if (!isNaN(v) && v > 0) setSelectedYear(v); }}
                    className="w-20 text-center text-sm font-semibold text-gray-800 py-1.5 focus:outline-none bg-white"
                  />
                  <button onClick={() => setSelectedYear(y => y + 1)}
                    className="px-3 py-1.5 text-gray-500 hover:bg-gray-50 border-l border-gray-200 transition-colors text-sm font-bold">+</button>
                </div>
              </div>
            )}

            {viewMode === "mois" && (
              <div className="flex flex-col gap-2">
                {/* Year row */}
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-gray-400 w-10">Année</span>
                  <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
                    <button onClick={() => setSelectedYear(y => y - 1)}
                      className="px-3 py-1.5 text-gray-500 hover:bg-gray-50 border-r border-gray-200 transition-colors text-sm font-bold">−</button>
                    <input
                      type="number"
                      value={selectedYear}
                      onChange={(e) => { const v = parseInt(e.target.value); if (!isNaN(v) && v > 0) setSelectedYear(v); }}
                      className="w-20 text-center text-sm font-semibold text-gray-800 py-1.5 focus:outline-none bg-white"
                    />
                    <button onClick={() => setSelectedYear(y => y + 1)}
                      className="px-3 py-1.5 text-gray-500 hover:bg-gray-50 border-l border-gray-200 transition-colors text-sm font-bold">+</button>
                  </div>
                </div>
                {/* Month row */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-semibold text-gray-400 w-10">Mois</span>
                  {MONTHS.map((m, mi) => (
                    <button key={mi} onClick={() => setSelectedMonth(mi)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        selectedMonth === mi ? "bg-emerald-600 text-white shadow-sm" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      }`}>{m.slice(0,3)}</button>
                  ))}
                </div>
              </div>
            )}

            {viewMode === "jour" && (
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-gray-400">Jour</span>
                <input type="date" value={selectedDay} onChange={(e) => setSelectedDay(e.target.value)}
                  className="px-3 py-1.5 text-sm border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all" />
              </div>
            )}
          </div>

          {/* Global filter: agence + pays */}
          <div className="relative shrink-0" ref={filterRef}>
            <button onClick={() => setFilterOpen(v => !v)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 text-sm border rounded-xl transition-colors ${
                totalFilters > 0 ? "border-emerald-400 bg-emerald-50 text-emerald-700" : "border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}>
              <span className="w-3.5 h-3.5"><FilterIcon /></span>
              Filtres
              {totalFilters > 0 && (
                <span className="bg-emerald-600 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">{totalFilters}</span>
              )}
              <span className={`w-3.5 h-3.5 text-gray-400 transition-transform ${filterOpen ? "rotate-180" : ""}`}><ChevronDownIcon /></span>
            </button>
            {filterOpen && (
              <div className="absolute right-0 z-30 mt-1.5 w-72 bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden">
                <div className="flex items-center justify-between px-4 py-2.5 border-b border-gray-100">
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Filtres globaux</span>
                  {totalFilters > 0 && <button onClick={() => { setAgenceFilter([]); setPaysFilter([]); }} className="text-xs text-emerald-600 font-medium">Effacer tout</button>}
                </div>
                <div className="max-h-80 overflow-y-auto">
                  <div className="px-4 py-2 bg-gray-50 border-b border-gray-100">
                    <span className="text-xs font-semibold text-gray-700">Agence</span>
                  </div>
                  {agenceList.map((a) => (
                    <label key={a} className="flex items-center justify-between px-4 py-2 hover:bg-gray-50 cursor-pointer">
                      <span className="text-sm text-gray-700">{a}</span>
                      <input type="checkbox" checked={agenceFilter.includes(a)}
                        onChange={() => setAgenceFilter(p => p.includes(a) ? p.filter(x=>x!==a) : [...p,a])}
                        className="w-4 h-4 rounded border-gray-300 accent-emerald-600 cursor-pointer" />
                    </label>
                  ))}
                  <div className="px-4 py-2 bg-gray-50 border-y border-gray-100">
                    <span className="text-xs font-semibold text-gray-700">Pays</span>
                  </div>
                  {paysList.map((p) => (
                    <label key={p} className="flex items-center justify-between px-4 py-2 hover:bg-gray-50 cursor-pointer">
                      <span className="text-sm text-gray-700">{p}</span>
                      <input type="checkbox" checked={paysFilter.includes(p)}
                        onChange={() => setPaysFilter(prev => prev.includes(p) ? prev.filter(x=>x!==p) : [...prev,p])}
                        className="w-4 h-4 rounded border-gray-300 accent-emerald-600 cursor-pointer" />
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Active table ── */}
      {tableView === "rdv-encode"  && <RdvEncodeTable range={range} agenceFilter={agenceFilter} />}
      {tableView === "rdv-pris"    && <RdvPrisCetteSemaineTable range={range} />}
      {tableView === "prospection" && <ProspectionDirecteTable range={range} />}
      {tableView === "tous-rdv"    && <TousLesRdvTable year={selectedYear} sourceFilter={[]} />}
      {tableView === "rdv-reporte" && <RdvReporteTable year={selectedYear} sourceFilter={[]} />}
      {tableView === "rdv-ca"      && <RdvCAKanban range={range} />}
    </div>
    </AllowedSourcesCtx.Provider>
  );
}
