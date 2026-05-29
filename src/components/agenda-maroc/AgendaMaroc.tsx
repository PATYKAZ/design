"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import { otaAgents, REFERENCE_TODAY } from "@/data/mockData";
import { prospects } from "@/data/prospectsData";
import LogsModal from "@/components/prospects/LogsModal";

// ─── Types ────────────────────────────────────────────────────────────────────

interface CalendarEvent {
  id: string;
  date: string;
  timeStart: string;
  timeEnd: string;
  prospect: string;
  ota: string;
  agence: string;
  status: string;
  typeRdv: string;
  commentaire: string;
}

// ─── Date helpers ─────────────────────────────────────────────────────────────

const TODAY = REFERENCE_TODAY;

function isoToDate(iso: string) { return new Date(iso + "T00:00:00"); }
function toISO(d: Date) { return d.toISOString().slice(0, 10); }

function getWeekDays(refDate: Date): Date[] {
  const day = refDate.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  const mon = new Date(refDate);
  mon.setDate(refDate.getDate() + diff);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(mon); d.setDate(mon.getDate() + i); return d;
  });
}

function getWeekNumber(d: Date) {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  date.setUTCDate(date.getUTCDate() + 4 - (date.getUTCDay() || 7));
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  return Math.ceil((((date.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
}

function startOfWeek(d: Date): Date {
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  const m = new Date(d);
  m.setDate(m.getDate() + diff);
  return m;
}

const MONTH_NAMES = ["Janvier","Février","Mars","Avril","Mai","Juin","Juillet","Août","Septembre","Octobre","Novembre","Décembre"];
const DAY_NAMES_LONG = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const HOURS = Array.from({ length: 24 }, (_, i) => i);

// ─── Filter buttons config ────────────────────────────────────────────────────

type FilterKey = "today" | "tomorrow" | "this-week" | "next-week" | "in-2-weeks" | "janvier" | "prev-month";

interface FilterButton {
  key: FilterKey;
  label: string;
  getDate: () => Date;
}

function buildFilters(): FilterButton[] {
  const ref = isoToDate(TODAY);
  return [
    {
      key: "today",
      label: "Aujourd'hui",
      getDate: () => ref,
    },
    {
      key: "tomorrow",
      label: "Demain",
      getDate: () => { const d = new Date(ref); d.setDate(d.getDate() + 1); return d; },
    },
    {
      key: "this-week",
      label: "Cette semaine",
      getDate: () => startOfWeek(ref),
    },
    {
      key: "next-week",
      label: "Semaine prochaine",
      getDate: () => { const m = startOfWeek(ref); m.setDate(m.getDate() + 7); return m; },
    },
    {
      key: "in-2-weeks",
      label: "Dans 2 semaines",
      getDate: () => { const m = startOfWeek(ref); m.setDate(m.getDate() + 14); return m; },
    },
    {
      key: "janvier",
      label: "Janvier",
      getDate: () => new Date(ref.getFullYear(), 0, 1),
    },
    {
      key: "prev-month",
      label: "Mois précédent",
      getDate: () => {
        const d = new Date(ref.getFullYear(), ref.getMonth() - 1, 1);
        return startOfWeek(d);
      },
    },
  ];
}

const FILTERS = buildFilters();

// ─── Build events (Call Maroc only) ──────────────────────────────────────────

function parseEventDate(str: string): { date: string; time: string } {
  if (!str) return { date: "", time: "" };
  try {
    const normalized = str
      .replace(" à ", " ")
      .replace(/(\d{1,2}) (janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre) (\d{4})/i, (_, d, m, y) => {
        const months: Record<string, string> = {
          janvier:"01",février:"02",mars:"03",avril:"04",mai:"05",juin:"06",
          juillet:"07",août:"08",septembre:"09",octobre:"10",novembre:"11",décembre:"12",
        };
        return `${y}-${months[m.toLowerCase()]}-${d.padStart(2,"0")}`;
      });
    const d = new Date(normalized.replace(" at ", " "));
    if (isNaN(d.getTime())) return { date: "", time: "" };
    const pad = (n: number) => String(n).padStart(2, "0");
    return {
      date: d.toISOString().slice(0, 10),
      time: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
    };
  } catch { return { date: "", time: "" }; }
}

const marocAgents = otaAgents.filter((a) => a.agence === "Call Maroc");

const allMarocEvents: CalendarEvent[] = [
  // RDV depuis prospects (Call Maroc)
  ...prospects
    .filter((p) => p.agence === "Call Maroc")
    .flatMap((p) =>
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
  // RDV depuis otaAgents Call Maroc
  ...marocAgents.flatMap((agent) =>
    agent.rdvs.map((r, idx) => {
      const hour = 9 + (idx % 8);
      const pad = (n: number) => String(n).padStart(2, "0");
      const linkedProspect = prospects.find((p) =>
        p.rdvs.some((rv) => rv.ota === agent.name)
      );
      const prospectName = linkedProspect
        ? `${linkedProspect.lastName} ${linkedProspect.firstName}`
        : agent.name;
      return {
        id: `maroc-${agent.id}-${r.id}`,
        date: r.date,
        timeStart: `${pad(hour)}:00`,
        timeEnd: `${pad(hour + 1)}:00`,
        prospect: prospectName,
        ota: agent.name,
        agence: agent.agence,
        status:
          r.status === "confirmed"   ? "qualifié"
          : r.status === "cancelled"   ? "perdu"
          : r.status === "unreachable" ? "non qualifié"
          : "nouveau",
        typeRdv: "Commercial",
        commentaire: "",
      };
    })
  ),
];

// ─── Status colors ────────────────────────────────────────────────────────────

const STATUS_COLORS: Record<string, string> = {
  nouveau:        "bg-blue-600 text-white",
  qualifié:       "bg-emerald-600 text-white",
  "non qualifié": "bg-amber-500 text-white",
  client:         "bg-purple-600 text-white",
  perdu:          "bg-red-500 text-white",
};

function eventColor(status: string) {
  return STATUS_COLORS[status] ?? "bg-[#4f5fa8] text-white";
}

// ─── Event Detail Modal ───────────────────────────────────────────────────────

function EventDetailModal({ event, onClose }: { event: CalendarEvent; onClose: () => void }) {
  const [logsOpen, setLogsOpen] = useState(false);

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === "Escape" && !logsOpen) onClose(); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose, logsOpen]);

  const prospect = prospects.find(
    (p) => `${p.lastName} ${p.firstName}` === event.prospect
  );
  const fullAddress = prospect
    ? [prospect.streetNumber, prospect.address, prospect.postalCode, prospect.city, prospect.country]
        .filter(Boolean).join(" ")
    : "";

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-40" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex justify-end">
        <div className="bg-white shadow-2xl w-full max-w-lg flex flex-col h-full overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 shrink-0">
            <h3 className="text-sm font-bold text-gray-900">Détails du rendez-vous</h3>
            <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-xl text-gray-400 hover:bg-gray-100 transition-colors">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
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
                    <button onClick={() => setLogsOpen(true)}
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
          <div className="shrink-0 px-6 py-4 border-t border-gray-100">
            <button onClick={onClose}
              className="w-full flex items-center justify-center gap-2 bg-[#4f5fa8] hover:bg-[#3d4d96] text-white text-sm font-bold py-3 rounded-xl transition-all shadow-md">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
              </svg>
              Confirmer
            </button>
          </div>
        </div>
      </div>
      {prospect && (
        <LogsModal open={logsOpen} onClose={() => setLogsOpen(false)} logs={prospect.logs} />
      )}
    </>
  );
}

// ─── Week view ────────────────────────────────────────────────────────────────

function WeekView({ weekDays, events, onEventClick }: {
  weekDays: Date[];
  events: CalendarEvent[];
  onEventClick: (e: CalendarEvent) => void;
}) {
  const todayISO = TODAY;
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 7 * 60;
  }, [weekDays]);

  const eventsForDayHour = (iso: string, hour: number) =>
    events.filter((e) => {
      if (e.date !== iso) return false;
      const h = parseInt(e.timeStart.split(":")[0] ?? "0");
      return h === hour;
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

// ─── Main component ───────────────────────────────────────────────────────────

export default function AgendaMaroc() {
  const todayDate = isoToDate(TODAY);
  const [activeFilter, setActiveFilter] = useState<FilterKey>("this-week");
  const [currentDate, setCurrentDate] = useState<Date>(() => startOfWeek(todayDate));
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);

  const weekDays = useMemo(() => getWeekDays(currentDate), [currentDate]);
  const weekNum  = getWeekNumber(currentDate);
  const month    = currentDate.getMonth();
  const year     = currentDate.getFullYear();
  const headerLabel = `${MONTH_NAMES[month]} ${year} — Semaine ${weekNum}`;

  // Apply filter button
  function applyFilter(f: FilterButton) {
    setActiveFilter(f.key);
    setCurrentDate(f.getDate());
  }

  // Navigate week
  const navigate = (dir: -1 | 1) => {
    setActiveFilter("this-week"); // reset highlight
    const d = new Date(currentDate);
    d.setDate(d.getDate() + dir * 7);
    setCurrentDate(d);
  };

  // Events visible in current week
  const weekISOs = useMemo(() => new Set(weekDays.map(toISO)), [weekDays]);
  const filteredEvents = useMemo(
    () => allMarocEvents.filter((e) => weekISOs.has(e.date)),
    [weekISOs]
  );

  return (
    <div className="flex flex-col h-full gap-0">
      {/* Page header */}
      <div className="flex items-center gap-2 mb-5">
        <div className="w-1 h-5 rounded-full bg-emerald-500" />
        <h1 className="text-xl font-bold text-gray-900">Vue agenda semaine Maroc</h1>
      </div>

      {/* Filter buttons */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-5 py-5 mb-4">
        <div className="flex flex-wrap gap-3">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => applyFilter(f)}
              className={`px-6 py-3 rounded-2xl border text-sm font-medium transition-all ${
                activeFilter === f.key
                  ? "bg-gray-900 text-white border-gray-900 shadow-sm"
                  : "bg-white text-gray-700 border-gray-200 hover:border-gray-300 hover:bg-gray-50"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Calendar card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm flex flex-col overflow-hidden" style={{ minHeight: 520 }}>
        {/* Toolbar */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100 shrink-0">
          <div className="flex items-center gap-3">
            <h2 className="text-base font-bold text-gray-900">{headerLabel}</h2>
          </div>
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

        {/* Week view */}
        <WeekView weekDays={weekDays} events={filteredEvents} onEventClick={setSelectedEvent} />
      </div>

      {/* Event detail modal */}
      {selectedEvent && (
        <EventDetailModal event={selectedEvent} onClose={() => setSelectedEvent(null)} />
      )}
    </div>
  );
}
