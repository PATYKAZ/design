"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import { otaAgents, agenceList, REFERENCE_TODAY } from "@/data/mockData";
import { prospects } from "@/data/prospectsData";
import LogsModal from "@/components/prospects/LogsModal";

// ─── Types ────────────────────────────────────────────────────────────────────

interface CalendarEvent {
  id: string;
  date: string;        // ISO YYYY-MM-DD
  timeStart: string;   // "11:30"
  timeEnd: string;     // "13:00"
  prospect: string;
  ota: string;
  agence: string;
  status: string;
  typeRdv: string;
  commentaire: string;
}

// ─── Build events from prospects data ────────────────────────────────────────

function parseEventDate(str: string): { date: string; time: string } {
  if (!str) return { date: "", time: "" };
  try {
    const d = new Date(str.replace(" at ", " "));
    if (isNaN(d.getTime())) return { date: "", time: "" };
    const pad = (n: number) => String(n).padStart(2, "0");
    return {
      date: d.toISOString().slice(0, 10),
      time: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
    };
  } catch { return { date: "", time: "" }; }
}

const allEvents: CalendarEvent[] = [
  // ── RDV depuis les prospects (avec dates complètes) ──
  ...prospects.flatMap((p) =>
    p.rdvs
      .filter((r) => r.dateDebut)
      .map((r) => {
        const { date, time: timeStart } = parseEventDate(r.dateDebut);
        const { time: timeEnd } = parseEventDate(r.dateFin);
        return {
          id: r.id,
          date,
          timeStart,
          timeEnd,
          prospect: `${p.lastName} ${p.firstName}`,
          ota: r.ota,
          agence: r.nom,
          status: r.status,
          typeRdv: r.typeRdv,
          commentaire: r.commentaire,
        };
      })
      .filter((e) => e.date !== "")
  ),
  // ── RDV depuis otaAgents (dates ISO, pour peupler le calendrier) ──
  ...otaAgents.flatMap((agent) =>
    agent.rdvs.map((r, idx) => {
      const hour = 9 + (idx % 8);
      const pad = (n: number) => String(n).padStart(2, "0");
      // Trouver le prospect réel lié à cet OTA si possible
      const linkedProspect = prospects.find((p) =>
        p.rdvs.some((rv) => rv.ota === agent.name)
      );
      const prospectName = linkedProspect
        ? `${linkedProspect.lastName} ${linkedProspect.firstName}`
        : agent.name; // fallback: nom de l'agent
      return {
        id: `ota-${agent.id}-${r.id}`,
        date: r.date,
        timeStart: `${pad(hour)}:00`,
        timeEnd:   `${pad(hour + 1)}:00`,
        prospect:  prospectName,
        ota:       agent.name,
        agence:    agent.agence,
        status:    r.status === "confirmed"   ? "qualifié"
                 : r.status === "cancelled"   ? "perdu"
                 : r.status === "unreachable" ? "non qualifié"
                 : "nouveau",
        typeRdv:   "Commercial",
        commentaire: "",
      };
    })
  ),
];

// ─── Status colors ────────────────────────────────────────────────────────────

const STATUS_EVENT_COLORS: Record<string, string> = {
  nouveau:        "bg-blue-600 text-white",
  qualifié:       "bg-emerald-600 text-white",
  "non qualifié": "bg-amber-500 text-white",
  client:         "bg-purple-600 text-white",
  perdu:          "bg-red-500 text-white",
};

function eventColor(status: string) {
  return STATUS_EVENT_COLORS[status] ?? "bg-[#4f5fa8] text-white";
}

// ─── Date helpers ─────────────────────────────────────────────────────────────

const TODAY = REFERENCE_TODAY;

function isoToDate(iso: string) { return new Date(iso + "T00:00:00"); }

function getWeekNumber(d: Date) {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  date.setUTCDate(date.getUTCDate() + 4 - (date.getUTCDay() || 7));
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  return Math.ceil((((date.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
}

function getMonthGrid(year: number, month: number): Date[] {
  const first = new Date(year, month, 1);
  const last  = new Date(year, month + 1, 0);
  const startDay = (first.getDay() + 6) % 7; // Mon=0
  const cells: Date[] = [];
  for (let i = 0; i < startDay; i++) {
    const d = new Date(first); d.setDate(d.getDate() - (startDay - i));
    cells.push(d);
  }
  for (let d = 1; d <= last.getDate(); d++) cells.push(new Date(year, month, d));
  const remaining = 42 - cells.length;
  for (let i = 1; i <= remaining; i++) {
    const d = new Date(last); d.setDate(last.getDate() + i);
    cells.push(d);
  }
  return cells;
}

function getWeekDays(refDate: Date): Date[] {
  const day = refDate.getDay();
  const diff = (day === 0 ? -6 : 1 - day);
  const mon = new Date(refDate);
  mon.setDate(refDate.getDate() + diff);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(mon); d.setDate(mon.getDate() + i); return d;
  });
}

function toISO(d: Date) { return d.toISOString().slice(0, 10); }

const MONTH_NAMES = ["Janvier","Février","Mars","Avril","Mai","Juin","Juillet","Août","Septembre","Octobre","Novembre","Décembre"];
const DAY_NAMES_SHORT = ["Lun","Mar","Mer","Jeu","Ven","Sam","Dim"];
const DAY_NAMES_LONG  = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const HOURS = Array.from({ length: 24 }, (_, i) => i);

// ─── Searchable dropdown ──────────────────────────────────────────────────────

interface SearchDropdownProps {
  label: string;
  required?: boolean;
  options: string[];
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}

function SearchDropdown({ label, required, options, value, onChange, placeholder }: SearchDropdownProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState(value);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => { setSearch(value); }, [value]);

  useEffect(() => {
    function h(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    if (open) document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open]);

  const filtered = options.filter((o) => o.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="flex-1 min-w-0">
      <div className="flex items-center justify-between mb-1.5">
        <label className="text-xs font-semibold text-gray-700">{label}</label>
        {required && <span className="text-xs text-gray-400">Required</span>}
      </div>
      <div className="relative" ref={ref}>
        <div
          onClick={() => setOpen(v => !v)}
          className={`flex items-center gap-2 px-3 py-2.5 border rounded-xl cursor-pointer transition-all bg-white ${
            open ? "border-emerald-400 ring-2 ring-emerald-500/20" : "border-gray-200 hover:border-gray-300"
          }`}
        >
          <span className={`flex-1 text-sm truncate ${value ? "text-gray-800" : "text-gray-400"}`}>
            {value || placeholder || "—"}
          </span>
          {value && (
            <button type="button" onClick={(e) => { e.stopPropagation(); onChange(""); setSearch(""); }}
              className="text-gray-300 hover:text-gray-500 shrink-0">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
              </svg>
            </button>
          )}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
            className={`w-4 h-4 text-gray-400 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}>
            <polyline points="6 9 12 15 18 9"/>
          </svg>
        </div>
        {open && (
          <div className="absolute left-0 right-0 top-full mt-1.5 z-30 bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden">
            <div className="px-3 py-2 border-b border-gray-100">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher..."
                className="w-full text-sm focus:outline-none text-gray-700 placeholder:text-gray-300"
                autoFocus
              />
            </div>
            <div className="max-h-52 overflow-y-auto py-1">
              {filtered.length === 0
                ? <p className="text-sm text-gray-400 text-center py-3">Aucun résultat</p>
                : filtered.map((o) => (
                  <button key={o} type="button"
                    onClick={() => { onChange(o); setSearch(o); setOpen(false); }}
                    className={`w-full text-left px-4 py-2.5 text-sm transition-colors flex items-center justify-between ${
                      value === o ? "bg-emerald-50 text-emerald-700 font-medium" : "text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {o}
                    {value === o && (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 text-emerald-600 shrink-0">
                        <polyline points="20 6 9 17 4 12"/>
                      </svg>
                    )}
                  </button>
                ))
              }
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Event Detail Modal ───────────────────────────────────────────────────────

interface EventDetailModalProps {
  event: CalendarEvent;
  onClose: () => void;
}

function EventDetailModal({ event, onClose }: EventDetailModalProps) {
  const [logsOpen, setLogsOpen] = useState(false);

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === "Escape" && !logsOpen) onClose(); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose, logsOpen]);

  const prospect = prospects.find((p) =>
    `${p.lastName} ${p.firstName}` === event.prospect
  );
  const fullAddress = prospect
    ? [prospect.streetNumber, prospect.address, prospect.postalCode, prospect.city, prospect.country].filter(Boolean).join(" ")
    : "";

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-40" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex justify-end">
        <div className="bg-white shadow-2xl w-full max-w-lg flex flex-col h-full overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 shrink-0">
            <h3 className="text-sm font-bold text-gray-900">Détails du rendez-vous</h3>
            <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-xl text-gray-400 hover:bg-gray-100 transition-colors">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>

          {/* Prospect info */}
          <div className="px-6 py-4 bg-gray-50 border-b border-gray-100 shrink-0">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-gray-900">{event.prospect}</h2>
                {fullAddress && <p className="text-sm text-gray-400 mt-0.5">{fullAddress}</p>}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {prospect && (
                  <>
                    <a href={`/prospects/${prospect.id}`}
                      className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3 py-2 rounded-xl transition-all shadow-sm shadow-emerald-600/20">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
                        <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
                      </svg>
                      Voir contact
                    </a>
                    <button
                      onClick={() => setLogsOpen(true)}
                      className="flex items-center gap-1.5 border border-gray-200 text-gray-600 hover:bg-gray-50 text-xs font-medium px-3 py-2 rounded-xl transition-all">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
                        <line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/>
                        <line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>
                      </svg>
                      Voir les logs
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Date de début</p>
              <p className="text-sm font-medium text-gray-800">{event.timeStart ? `${event.date} à ${event.timeStart}` : event.date}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Date de fin</p>
              <p className="text-sm font-medium text-gray-800">{event.timeEnd ? `${event.date} à ${event.timeEnd}` : event.date}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">OTA (Vendeur)</p>
                <p className="text-sm font-medium text-gray-800">{event.ota || "—"}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Type de RDV</p>
                <p className="text-sm font-medium text-gray-800">{event.typeRdv || "—"}</p>
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Statut</p>
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wide ${eventColor(event.status)}`}>
                {event.status}
              </span>
            </div>
            {event.commentaire && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
                <p className="text-sm text-amber-700">{event.commentaire}</p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="shrink-0 px-6 py-4 border-t border-gray-100">
            <button
              onClick={onClose}
              className="w-full flex items-center justify-center gap-2 bg-[#4f5fa8] hover:bg-[#3d4d96] text-white text-sm font-bold py-3 rounded-xl transition-all shadow-md"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
              </svg>
              Confirmer
            </button>
          </div>
        </div>
      </div>
      {/* Logs modal */}
      {prospect && (
        <LogsModal
          open={logsOpen}
          onClose={() => setLogsOpen(false)}
          logs={prospect.logs}
        />
      )}
    </>
  );
}

// ─── Month view ───────────────────────────────────────────────────────────────

function MonthView({ year, month, events, search, onEventClick }: {
  year: number; month: number;
  events: CalendarEvent[]; search: string;
  onEventClick: (e: CalendarEvent) => void;
}) {
  const cells = getMonthGrid(year, month);
  const todayISO = TODAY;

  const eventsForDay = (iso: string) =>
    events.filter((e) => e.date === iso &&
      (!search || e.prospect.toLowerCase().includes(search.toLowerCase()) ||
       e.ota.toLowerCase().includes(search.toLowerCase()))
    );

  return (
    <div className="flex-1 overflow-hidden flex flex-col">
      <div className="grid grid-cols-7 border-b border-gray-100">
        {DAY_NAMES_SHORT.map((d) => (
          <div key={d} className="py-2.5 text-center text-xs font-semibold text-gray-400 uppercase tracking-wide">{d}</div>
        ))}
      </div>
      <div className="flex-1 grid grid-cols-7 grid-rows-6 overflow-hidden">
        {cells.map((cell, i) => {
          const iso = toISO(cell);
          const isCurrentMonth = cell.getMonth() === month;
          const isToday = iso === todayISO;
          const dayEvents = eventsForDay(iso);
          return (
            <div key={i} className={`border-b border-r border-gray-100 p-1.5 min-h-[90px] flex flex-col gap-1 ${
              !isCurrentMonth ? "bg-gray-50/50" : isToday ? "bg-blue-50/40" : "bg-white"
            }`}>
              <span className={`text-xs font-medium w-6 h-6 flex items-center justify-center rounded-full self-end ${
                isToday ? "bg-blue-600 text-white font-bold" : isCurrentMonth ? "text-gray-700" : "text-gray-300"
              }`}>{cell.getDate()}</span>
              {dayEvents.slice(0, 2).map((ev) => (
                <button key={ev.id} onClick={() => onEventClick(ev)}
                  className={`text-[10px] font-medium px-1.5 py-0.5 rounded-md truncate text-left w-full ${eventColor(ev.status)}`}
                  title={`${ev.prospect} — ${ev.ota} — ${ev.timeStart}`}>
                  {ev.prospect} - Statut : {ev.status}...
                </button>
              ))}
              {dayEvents.length > 2 && (
                <span className="text-[10px] text-gray-400 pl-1">+{dayEvents.length - 2}</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Week view ────────────────────────────────────────────────────────────────

function WeekView({ weekDays, events, search, onEventClick }: {
  weekDays: Date[]; events: CalendarEvent[]; search: string;
  onEventClick: (e: CalendarEvent) => void;
}) {
  const todayISO = TODAY;
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 7 * 60; // scroll to 7am
  }, []);

  const eventsForDayHour = (iso: string, hour: number) =>
    events.filter((e) => {
      if (e.date !== iso) return false;
      const h = parseInt(e.timeStart.split(":")[0] ?? "0");
      if (h !== hour) return false;
      if (search && !e.prospect.toLowerCase().includes(search.toLowerCase()) &&
          !e.ota.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });

  return (
    <div className="flex-1 overflow-hidden flex flex-col">
      {/* Day headers */}
      <div className="grid grid-cols-[48px_repeat(7,1fr)] border-b border-gray-100 shrink-0">
        <div />
        {weekDays.map((d, i) => {
          const iso = toISO(d);
          const isToday = iso === todayISO;
          return (
            <div key={i} className={`py-2.5 text-center border-l border-gray-100 ${isToday ? "bg-blue-50/40" : ""}`}>
              <p className="text-[10px] font-semibold text-gray-400 uppercase">{DAY_NAMES_LONG[d.getDay()]}</p>
              <p className={`text-sm font-bold mt-0.5 w-7 h-7 flex items-center justify-center rounded-full mx-auto ${
                isToday ? "bg-blue-600 text-white" : "text-gray-700"
              }`}>{d.getDate()}</p>
            </div>
          );
        })}
      </div>
      {/* Time grid */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        {HOURS.map((hour) => (
          <div key={hour} className="grid grid-cols-[48px_repeat(7,1fr)] border-b border-gray-50 min-h-[60px]">
            <div className="text-[10px] text-gray-400 pt-1 pr-2 text-right shrink-0">
              {hour === 0 ? "" : `${hour < 12 ? hour : hour === 12 ? 12 : hour - 12} ${hour < 12 ? "AM" : "PM"}`}
            </div>
            {weekDays.map((d, di) => {
              const iso = toISO(d);
              const isToday = iso === todayISO;
              const evs = eventsForDayHour(iso, hour);
              return (
                <div key={di} className={`border-l border-gray-100 px-0.5 py-0.5 relative ${isToday ? "bg-blue-50/20" : ""}`}>
                  {evs.map((ev) => (
                    <button key={ev.id} onClick={() => onEventClick(ev)}
                      className={`text-[10px] font-medium px-1.5 py-1 rounded-md mb-0.5 leading-tight text-left w-full ${eventColor(ev.status)}`}
                      title={`${ev.prospect} — ${ev.ota}`}>
                      <p className="truncate font-semibold">{ev.prospect}</p>
                      <p className="truncate opacity-80">{ev.ota} · {ev.typeRdv}</p>
                    </button>
                  ))}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Indisponibilité section ──────────────────────────────────────────────────

const INDISPONIBILITES = [
  { id: "i1", title: "Famille",          debut: "April 9, 2025 at 4:30 PM",   fin: "April 8, 2025 at 10:00 PM" },
  { id: "i2", title: "MEETING",          debut: "January 27, 2025 at 5:00 PM", fin: "January 27, 2025 at 9:00 PM" },
  { id: "i3", title: "MEETING MANAGER",  debut: "January 27, 2025 at 5:00 PM", fin: "January 27, 2025 at 9:00 PM" },
  { id: "i4", title: "Meeting bureau",   debut: "January 27, 2025 at 4:30 PM", fin: "January 27, 2025 at 8:00 PM" },
  { id: "i5", title: "Meeting bureau",   debut: "January 27, 2025 at 4:30 PM", fin: "January 27, 2025 at 8:00 PM" },
  { id: "i6", title: "admin",            debut: "January 24, 2025 at 4:00 PM", fin: "January 24, 2025 at 7:30 PM" },
  { id: "i7", title: "8, Rue du Curé, L-9217 Diekirch\nVisite Local DIEKIRCH", debut: "January 21, 2025 at 5:00 PM", fin: "January 21, 2025 at 6:30 PM" },
];

function IndisponibiliteSection({ ota }: { ota: string }) {
  const [indispoSearch, setIndispoSearch] = useState("");

  // Toujours afficher les 7 en mode All. Avec OTA sélectionné → toutes les 7 aussi.
  // La barre Search filtre par titre uniquement.
  const filtered = indispoSearch
    ? INDISPONIBILITES.filter((i) => i.title.toLowerCase().includes(indispoSearch.toLowerCase()))
    : INDISPONIBILITES;

  return (
    <div className="mt-6 mb-6 bg-white rounded-2xl border border-gray-100 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
        <div className="flex items-center gap-2.5">
          <div className="w-1 h-5 rounded-full bg-red-500" />
          <h3 className="text-sm font-bold text-gray-900">Indisponibilité</h3>
          <span className="text-xs font-bold text-white bg-red-500 rounded-full px-2 py-0.5 leading-none">
            {filtered.length}
          </span>
        </div>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
          </span>
          <input
            type="text"
            placeholder="Search"
            value={indispoSearch}
            onChange={(e) => setIndispoSearch(e.target.value)}
            className="pl-8 pr-4 py-1.5 text-sm border border-gray-200 rounded-xl bg-gray-50 w-48 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-400 transition-all"
          />
        </div>
      </div>

      {/* List */}
      <div>
        {filtered.map((item, idx) => (
          <div
            key={item.id}
            className={`px-6 py-3.5 hover:bg-gray-50/50 transition-colors ${idx < filtered.length - 1 ? "border-b border-gray-100" : ""}`}
          >
            <p className="text-sm font-bold text-gray-900 whitespace-pre-line leading-snug">{item.title}</p>
            <p className="text-xs text-gray-400 mt-0.5">
              Du {item.debut} au {item.fin}
            </p>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="px-6 py-8 text-center text-sm text-gray-400">Aucune indisponibilité</div>
        )}
        <div className="pb-4" />
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function AgendaOta() {
  const todayDate = isoToDate(TODAY);
  const [view, setView]               = useState<"month" | "week">("month");
  const [currentDate, setCurrentDate] = useState(todayDate);
  const [entreprise, setEntreprise]   = useState("");
  const [ota, setOta]                 = useState("");
  const [search, setSearch]           = useState("");
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);

  const year     = currentDate.getFullYear();
  const month    = currentDate.getMonth();
  const weekDays = getWeekDays(currentDate);
  const weekNum  = getWeekNumber(currentDate);

  // Filter events
  const filteredEvents = useMemo(() => {
    return allEvents.filter((e) => {
      if (entreprise && e.agence !== entreprise) return false;
      if (ota && e.ota !== ota) return false;
      if (search && !e.prospect.toLowerCase().includes(search.toLowerCase()) &&
          !e.ota.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [entreprise, ota, search]);

  // OTA list filtered by entreprise
  const otaOptions = useMemo(() => {
    const agents = entreprise
      ? otaAgents.filter((a) => a.agence === entreprise)
      : otaAgents;
    return [...new Set(agents.map((a) => a.name))].sort();
  }, [entreprise]);

  const navigate = (dir: -1 | 1) => {
    const d = new Date(currentDate);
    if (view === "month") d.setMonth(d.getMonth() + dir);
    else d.setDate(d.getDate() + dir * 7);
    setCurrentDate(d);
  };

  const headerLabel = `${MONTH_NAMES[month]} ${year}`;

  return (
    <div className="flex flex-col gap-0 pb-8">
      {/* ── Page header ── */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <div className="w-1 h-5 rounded-full bg-emerald-500" />
          <h1 className="text-xl font-bold text-gray-900">Agenda OTA</h1>
        </div>
      </div>

      {/* ── Filters ── */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-5 py-4 mb-4">
        <div className="flex items-end gap-4">
          <SearchDropdown
            label="Entreprise"
            options={agenceList}
            value={entreprise}
            onChange={(v) => { setEntreprise(v); setOta(""); }}
            placeholder="—"
          />
          <SearchDropdown
            label="OTA"
            required
            options={otaOptions}
            value={ota}
            onChange={setOta}
            placeholder="—"
          />
        </div>
      </div>

      {/* ── Calendar card ── */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm flex flex-col overflow-hidden" style={{ minHeight: 520 }}>
        {/* Toolbar */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100 shrink-0">
          <div className="flex items-center gap-3">
            <h2 className="text-base font-bold text-gray-900">{headerLabel}</h2>
            {view === "week" && (
              <span className="text-xs font-semibold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                W{weekNum}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {/* Search */}
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
                  <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
              </span>
              <input
                type="text"
                placeholder="Search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 pr-4 py-1.5 text-sm border border-gray-200 rounded-xl bg-gray-50 w-44 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all"
              />
            </div>

            {/* View toggle: All · Aujourd'hui · Month · Week */}
            <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
              <button
                onClick={() => { setEntreprise(""); setOta(""); setCurrentDate(isoToDate(TODAY)); setView("month"); }}
                className={`px-3 py-1.5 text-xs font-semibold transition-colors border-r border-gray-200 ${
                  !entreprise && !ota ? "bg-gray-100 text-gray-800" : "text-gray-500 hover:bg-gray-50"
                }`}
              >
                All
              </button>
              <button
                onClick={() => { setCurrentDate(isoToDate(TODAY)); setView("week"); }}
                className={`px-3 py-1.5 text-xs font-semibold transition-colors border-r border-gray-200 ${
                  toISO(currentDate) === TODAY && view === "week" ? "bg-emerald-50 text-emerald-700" : "text-gray-500 hover:bg-gray-50"
                }`}
              >
                Aujourd&apos;hui
              </button>
              {(["month", "week"] as const).map((v, i) => (
                <button key={v} onClick={() => setView(v)}
                  className={`px-3 py-1.5 text-xs font-semibold flex items-center gap-1 transition-colors ${
                    i > 0 ? "border-l border-gray-200" : ""
                  } ${view === v ? "bg-gray-100 text-gray-800" : "text-gray-500 hover:bg-gray-50"}`}>
                  {v === "month" ? "Month" : "Week"}
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3">
                    <polyline points="6 9 12 15 18 9"/>
                  </svg>
                </button>
              ))}
            </div>

            {/* Nav arrows */}
            <div className="flex items-center gap-1">
              <button onClick={() => navigate(-1)}
                className="w-8 h-8 flex items-center justify-center rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-50 transition-colors">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                  <polyline points="15 18 9 12 15 6"/>
                </svg>
              </button>
              <button onClick={() => navigate(1)}
                className="w-8 h-8 flex items-center justify-center rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-50 transition-colors">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                  <polyline points="9 18 15 12 9 6"/>
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Calendar body */}
        {view === "month"
          ? <MonthView year={year} month={month} events={filteredEvents} search={search} onEventClick={setSelectedEvent} />
          : <WeekView weekDays={weekDays} events={filteredEvents} search={search} onEventClick={setSelectedEvent} />
        }
      </div>

      {/* ── Indisponibilité ── */}
      <IndisponibiliteSection ota={ota} />

      {/* ── Event detail modal ── */}
      {selectedEvent && (
        <EventDetailModal event={selectedEvent} onClose={() => setSelectedEvent(null)} />
      )}
    </div>
  );
}
