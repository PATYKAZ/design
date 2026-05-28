// ─── Types ────────────────────────────────────────────────────────────────────

// "encoded" is NOT a RDV status — it's a derived count (sum of all other statuses)
export type RdvStatus = "confirmed" | "cancelled" | "unreachable" | "postponed";

export interface StatCard {
  label: string;
  value: number;
  sub: string;
  status: "encoded" | RdvStatus;
  icon: string;
  iconBg: string;
  iconColor: string;
}

export interface RdvRecord {
  id: string;
  date: string;       // ISO "YYYY-MM-DD"
  status: RdvStatus;
  prospect: string;
}

export interface DayStats {
  total: number;
  lundi: number;
  mardi: number;
  mercredi: number;
  jeudi: number;
  vendredi: number;
  samedi: number;
}

export interface OtaAgent {
  id: number;
  name: string;
  agence: string;
  pays: string;
  rdvs: RdvRecord[];
}

// ─── Stat Cards ───────────────────────────────────────────────────────────────

export const statCards: StatCard[] = [
  { label: "RDV encodé",      value: 0, sub: "Aujourd'hui", status: "encoded",     icon: "pencil",    iconBg: "bg-blue-50",    iconColor: "text-blue-500"    },
  { label: "RDV confirmé",    value: 0, sub: "Aujourd'hui", status: "confirmed",   icon: "check",     iconBg: "bg-emerald-50", iconColor: "text-emerald-500" },
  { label: "RDV annulé",      value: 0, sub: "Aujourd'hui", status: "cancelled",   icon: "x",         iconBg: "bg-red-50",     iconColor: "text-red-500"     },
  { label: "RDV injoignable", value: 0, sub: "Aujourd'hui", status: "unreachable", icon: "phone-off", iconBg: "bg-orange-50",  iconColor: "text-orange-500"  },
  { label: "RDV reporté",     value: 0, sub: "Aujourd'hui", status: "postponed",   icon: "clock",     iconBg: "bg-purple-50",  iconColor: "text-purple-500"  },
];

// ─── Date helpers ─────────────────────────────────────────────────────────────

const TODAY = "2026-05-28"; // Wednesday

function iso(offsetDays: number): string {
  const d = new Date(TODAY);
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

let _id = 1;
function rdv(offsetDays: number, status: RdvStatus, prospect = "Prospect"): RdvRecord {
  return { id: `r${_id++}`, date: iso(offsetDays), status, prospect };
}

// ─── OTA Agents ───────────────────────────────────────────────────────────────
// Each RDV has a real status: confirmed | cancelled | unreachable | postponed
// "encoded" = sum of all of them (computed in stats)

export const otaAgents: OtaAgent[] = [
  {
    id: 1, name: "Anissa Servaes", agence: "Call Maroc", pays: "Maroc",
    rdvs: [
      rdv(0,  "confirmed"),
      rdv(-1, "confirmed"),   rdv(-1, "cancelled"),
      rdv(-2, "unreachable"), rdv(-2, "confirmed"),
      rdv(-3, "postponed"),
      rdv(-5, "confirmed"),
      rdv(-6, "cancelled"),
      rdv(-8, "confirmed"),
      rdv(-9, "unreachable"),
      rdv(-10,"cancelled"),
      rdv(-15,"confirmed"),
      rdv(-20,"postponed"),
      rdv(-25,"unreachable"),
      rdv(-30,"confirmed"),
      rdv(-35,"cancelled"),
      rdv(-40,"confirmed"),
      rdv(-50,"unreachable"),
      rdv(-60,"confirmed"),
      rdv(-70,"postponed"),
      rdv(-80,"cancelled"),
    ],
  },
  {
    id: 2, name: "Olivier", agence: "Electron Libre", pays: "France",
    rdvs: [
      rdv(-1, "confirmed"),
      rdv(-3, "cancelled"),
      rdv(-5, "unreachable"),
      rdv(-8, "confirmed"),
      rdv(-12,"postponed"),
      rdv(-20,"cancelled"),
      rdv(-35,"confirmed"),
      rdv(-50,"unreachable"),
    ],
  },
  {
    id: 3, name: "Yanis GÂCHOT", agence: "Phoenix", pays: "France",
    rdvs: [
      rdv(-2, "confirmed"),   rdv(-2, "cancelled"),
      rdv(-4, "unreachable"),
      rdv(-6, "confirmed"),
      rdv(-7, "postponed"),
      rdv(-10,"cancelled"),
      rdv(-14,"confirmed"),
      rdv(-20,"unreachable"),
      rdv(-28,"postponed"),
      rdv(-45,"confirmed"),
      rdv(-60,"cancelled"),
      rdv(-75,"unreachable"),
    ],
  },
  {
    id: 4, name: "Joas Matoto", agence: "BESTIAL", pays: "France",
    rdvs: [
      rdv(-3, "confirmed"),
      rdv(-8, "cancelled"),
      rdv(-15,"unreachable"),
      rdv(-30,"postponed"),
      rdv(-50,"confirmed"),
    ],
  },
  {
    id: 5, name: "Patrick KAZ", agence: "Peaky Blinders", pays: "France",
    rdvs: [
      rdv(-1, "confirmed"),
      rdv(-2, "cancelled"),
      rdv(-3, "unreachable"),
      rdv(-4, "postponed"),
      rdv(-5, "confirmed"),
      rdv(-6, "cancelled"),
      rdv(-7, "confirmed"),
      rdv(-10,"unreachable"),
      rdv(-12,"confirmed"),
      rdv(-15,"postponed"),
      rdv(-20,"cancelled"),
      rdv(-25,"confirmed"),
      rdv(-30,"unreachable"),
      rdv(-40,"confirmed"),
      rdv(-55,"postponed"),
      rdv(-70,"cancelled"),
    ],
  },
  {
    id: 6, name: "Anthony Monnier", agence: "Dragons", pays: "France",
    rdvs: [
      rdv(-2, "confirmed"),
      rdv(-5, "cancelled"),
      rdv(-9, "unreachable"),
      rdv(-14,"postponed"),
      rdv(-22,"confirmed"),
      rdv(-40,"cancelled"),
      rdv(-60,"unreachable"),
      rdv(-80,"confirmed"),
    ],
  },
  {
    id: 7, name: "Stephane Brelinsky", agence: "Blue Bulls", pays: "France",
    rdvs: [
      rdv(0,  "confirmed"),   rdv(0,  "cancelled"),   rdv(0,  "unreachable"),
      rdv(-1, "confirmed"),   rdv(-1, "postponed"),
      rdv(-2, "cancelled"),   rdv(-2, "confirmed"),
      rdv(-3, "unreachable"), rdv(-3, "confirmed"),
      rdv(-4, "postponed"),   rdv(-4, "confirmed"),
      rdv(-5, "cancelled"),   rdv(-5, "confirmed"),
      rdv(-6, "unreachable"), rdv(-6, "confirmed"),
      rdv(-7, "confirmed"),
      rdv(-8, "cancelled"),
      rdv(-9, "confirmed"),
      rdv(-10,"postponed"),
      rdv(-12,"confirmed"),
      rdv(-14,"unreachable"),
      rdv(-16,"confirmed"),
      rdv(-18,"cancelled"),
      rdv(-20,"confirmed"),
      rdv(-25,"postponed"),
      rdv(-30,"confirmed"),
      rdv(-35,"cancelled"),
      rdv(-40,"unreachable"),
      rdv(-50,"confirmed"),
      rdv(-60,"postponed"),
      rdv(-70,"confirmed"),
      rdv(-80,"cancelled"),
    ],
  },
  {
    id: 8, name: "Vincent Vuillemin", agence: "Merengue", pays: "France",
    rdvs: [
      rdv(0,  "confirmed"),   rdv(0,  "cancelled"),
      rdv(0,  "unreachable"), rdv(0,  "postponed"),
      rdv(-1, "confirmed"),   rdv(-1, "cancelled"),
      rdv(-2, "confirmed"),   rdv(-2, "unreachable"),
      rdv(-3, "postponed"),   rdv(-3, "confirmed"),
      rdv(-4, "cancelled"),   rdv(-4, "confirmed"),
      rdv(-5, "unreachable"), rdv(-5, "confirmed"),
      rdv(-6, "postponed"),   rdv(-6, "cancelled"),
      rdv(-7, "confirmed"),
      rdv(-8, "unreachable"),
      rdv(-9, "confirmed"),
      rdv(-10,"cancelled"),
      rdv(-12,"confirmed"),
      rdv(-14,"postponed"),
      rdv(-16,"unreachable"),
      rdv(-18,"confirmed"),
      rdv(-20,"cancelled"),
      rdv(-25,"confirmed"),
      rdv(-30,"postponed"),
      rdv(-35,"unreachable"),
      rdv(-40,"confirmed"),
      rdv(-50,"cancelled"),
      rdv(-60,"confirmed"),
      rdv(-70,"postponed"),
      rdv(-80,"unreachable"),
    ],
  },
  {
    id: 9, name: "Mauricio Rocha", agence: "MirApp", pays: "France",
    rdvs: [
      rdv(-2, "confirmed"),
      rdv(-5, "cancelled"),
      rdv(-10,"unreachable"),
      rdv(-18,"postponed"),
      rdv(-28,"confirmed"),
      rdv(-45,"cancelled"),
      rdv(-65,"unreachable"),
    ],
  },
  {
    id: 10, name: "Maxime Pernin", agence: "SPACE WARIORS", pays: "France",
    rdvs: [
      rdv(0,  "confirmed"),   rdv(0,  "cancelled"),
      rdv(-1, "unreachable"),
      rdv(-2, "postponed"),
      rdv(-3, "confirmed"),   rdv(-3, "cancelled"),
      rdv(-4, "unreachable"),
      rdv(-5, "confirmed"),
      rdv(-6, "postponed"),
      rdv(-7, "cancelled"),
      rdv(-8, "confirmed"),
      rdv(-10,"unreachable"),
      rdv(-12,"confirmed"),
      rdv(-15,"postponed"),
      rdv(-18,"cancelled"),
      rdv(-20,"confirmed"),
      rdv(-25,"unreachable"),
      rdv(-30,"confirmed"),
      rdv(-40,"postponed"),
      rdv(-55,"cancelled"),
      rdv(-70,"confirmed"),
    ],
  },
  {
    id: 11, name: "Sophie Martin", agence: "RAYONS", pays: "France",
    rdvs: [
      rdv(0,  "confirmed"),
      rdv(-1, "cancelled"),
      rdv(-2, "unreachable"),
      rdv(-4, "postponed"),
      rdv(-5, "confirmed"),
      rdv(-6, "cancelled"),
      rdv(-8, "unreachable"),
      rdv(-10,"confirmed"),
      rdv(-14,"postponed"),
      rdv(-20,"cancelled"),
      rdv(-28,"confirmed"),
      rdv(-40,"unreachable"),
      rdv(-55,"postponed"),
      rdv(-70,"confirmed"),
    ],
  },
  {
    id: 12, name: "Lucas Bernard", agence: "Les Solaires", pays: "France",
    rdvs: [
      rdv(0,  "cancelled"),
      rdv(-2, "confirmed"),
      rdv(-4, "unreachable"),
      rdv(-6, "postponed"),
      rdv(-9, "confirmed"),
      rdv(-12,"cancelled"),
      rdv(-16,"unreachable"),
      rdv(-22,"confirmed"),
      rdv(-30,"postponed"),
      rdv(-45,"cancelled"),
      rdv(-60,"confirmed"),
    ],
  },
  {
    id: 13, name: "Emma Dubois", agence: "Piratix", pays: "France",
    rdvs: [
      rdv(0,  "confirmed"),   rdv(0,  "unreachable"),
      rdv(-1, "cancelled"),
      rdv(-2, "postponed"),
      rdv(-3, "confirmed"),
      rdv(-4, "cancelled"),
      rdv(-5, "unreachable"),
      rdv(-6, "confirmed"),
      rdv(-7, "postponed"),
      rdv(-9, "cancelled"),
      rdv(-11,"confirmed"),
      rdv(-14,"unreachable"),
      rdv(-18,"postponed"),
      rdv(-22,"confirmed"),
      rdv(-28,"cancelled"),
      rdv(-35,"unreachable"),
      rdv(-45,"confirmed"),
      rdv(-60,"postponed"),
      rdv(-75,"cancelled"),
    ],
  },
  {
    id: 14, name: "Thomas Leroy", agence: "TIBO", pays: "France",
    rdvs: [
      rdv(0,  "postponed"),
      rdv(-2, "confirmed"),
      rdv(-4, "cancelled"),
      rdv(-6, "unreachable"),
      rdv(-8, "postponed"),
      rdv(-10,"confirmed"),
      rdv(-13,"cancelled"),
      rdv(-16,"unreachable"),
      rdv(-20,"confirmed"),
      rdv(-28,"postponed"),
      rdv(-38,"cancelled"),
      rdv(-50,"confirmed"),
      rdv(-65,"unreachable"),
    ],
  },
  {
    id: 15, name: "Camille Moreau", agence: "Ion Balan", pays: "France",
    rdvs: [
      rdv(0,  "confirmed"),   rdv(0,  "cancelled"),
      rdv(-1, "unreachable"),
      rdv(-2, "postponed"),
      rdv(-3, "confirmed"),
      rdv(-5, "cancelled"),
      rdv(-6, "unreachable"),
      rdv(-8, "confirmed"),
      rdv(-10,"postponed"),
      rdv(-12,"cancelled"),
      rdv(-15,"confirmed"),
      rdv(-20,"unreachable"),
      rdv(-26,"postponed"),
      rdv(-33,"confirmed"),
      rdv(-42,"cancelled"),
      rdv(-55,"unreachable"),
      rdv(-70,"confirmed"),
    ],
  },
  {
    id: 16, name: "Nicolas Simon", agence: "Agence Bari", pays: "Italie",
    rdvs: [
      rdv(0,  "unreachable"),
      rdv(-2, "confirmed"),
      rdv(-5, "cancelled"),
      rdv(-7, "postponed"),
      rdv(-10,"confirmed"),
      rdv(-14,"unreachable"),
      rdv(-19,"cancelled"),
      rdv(-26,"confirmed"),
      rdv(-35,"postponed"),
      rdv(-48,"unreachable"),
      rdv(-62,"confirmed"),
    ],
  },
  {
    id: 17, name: "Julie Laurent", agence: "Agence Lecce", pays: "Italie",
    rdvs: [
      rdv(0,  "confirmed"),
      rdv(-1, "cancelled"),
      rdv(-3, "unreachable"),
      rdv(-5, "postponed"),
      rdv(-6, "confirmed"),
      rdv(-8, "cancelled"),
      rdv(-10,"unreachable"),
      rdv(-13,"confirmed"),
      rdv(-17,"postponed"),
      rdv(-22,"cancelled"),
      rdv(-30,"confirmed"),
      rdv(-40,"unreachable"),
      rdv(-52,"postponed"),
      rdv(-68,"confirmed"),
    ],
  },
  {
    id: 18, name: "Pierre Petit", agence: "Capner italia Srl", pays: "Italie",
    rdvs: [
      rdv(-3, "confirmed"),
      rdv(-6, "cancelled"),
      rdv(-10,"unreachable"),
      rdv(-16,"postponed"),
      rdv(-24,"confirmed"),
      rdv(-35,"cancelled"),
      rdv(-50,"unreachable"),
      rdv(-68,"confirmed"),
    ],
  },
  {
    id: 19, name: "Marie Roux", agence: "HDA Luxembourg", pays: "Luxembourg",
    rdvs: [
      rdv(0,  "confirmed"),   rdv(0,  "cancelled"),   rdv(0,  "unreachable"),
      rdv(-1, "postponed"),
      rdv(-2, "confirmed"),
      rdv(-3, "cancelled"),
      rdv(-4, "unreachable"),
      rdv(-5, "confirmed"),
      rdv(-6, "postponed"),
      rdv(-7, "cancelled"),
      rdv(-8, "confirmed"),
      rdv(-10,"unreachable"),
      rdv(-12,"postponed"),
      rdv(-15,"confirmed"),
      rdv(-18,"cancelled"),
      rdv(-22,"unreachable"),
      rdv(-28,"confirmed"),
      rdv(-35,"postponed"),
      rdv(-45,"cancelled"),
      rdv(-58,"confirmed"),
      rdv(-72,"unreachable"),
    ],
  },
  {
    id: 20, name: "Antoine Fournier", agence: "Luxembourg", pays: "Luxembourg",
    rdvs: [
      rdv(-2, "confirmed"),
      rdv(-5, "cancelled"),
      rdv(-9, "unreachable"),
      rdv(-14,"postponed"),
      rdv(-22,"confirmed"),
      rdv(-35,"cancelled"),
      rdv(-52,"unreachable"),
      rdv(-70,"confirmed"),
    ],
  },
  {
    id: 21, name: "Isabelle Girard", agence: "Capner Switzerland", pays: "Suisse",
    rdvs: [
      rdv(0,  "confirmed"),   rdv(0,  "cancelled"),   rdv(0,  "postponed"),
      rdv(-1, "confirmed"),   rdv(-1, "unreachable"),
      rdv(-2, "cancelled"),   rdv(-2, "confirmed"),
      rdv(-3, "postponed"),   rdv(-3, "unreachable"),
      rdv(-4, "confirmed"),   rdv(-4, "cancelled"),
      rdv(-5, "confirmed"),   rdv(-5, "postponed"),
      rdv(-6, "unreachable"), rdv(-6, "confirmed"),
      rdv(-7, "cancelled"),
      rdv(-8, "confirmed"),
      rdv(-9, "postponed"),
      rdv(-10,"unreachable"),
      rdv(-12,"confirmed"),
      rdv(-15,"cancelled"),
      rdv(-18,"confirmed"),
      rdv(-22,"postponed"),
      rdv(-28,"unreachable"),
      rdv(-35,"confirmed"),
      rdv(-45,"cancelled"),
      rdv(-58,"confirmed"),
      rdv(-72,"postponed"),
      rdv(-85,"unreachable"),
    ],
  },
  {
    id: 22, name: "François Bonnet", agence: "INSTALLATEUR PV CAPNER", pays: "Suisse",
    rdvs: [
      rdv(-4, "confirmed"),
      rdv(-8, "cancelled"),
      rdv(-14,"unreachable"),
      rdv(-22,"postponed"),
      rdv(-35,"confirmed"),
      rdv(-52,"cancelled"),
      rdv(-70,"unreachable"),
    ],
  },
  {
    id: 23, name: "Dominique DELZENNE", agence: "Électricien Capner", pays: "Suisse",
    rdvs: [
      rdv(-6, "confirmed"),
      rdv(-15,"cancelled"),
      rdv(-28,"unreachable"),
      rdv(-45,"postponed"),
      rdv(-65,"confirmed"),
    ],
  },
  {
    id: 24, name: "Jean Pierre Delmelle", agence: "Call Maroc", pays: "Maroc",
    rdvs: [
      rdv(0,  "confirmed"),   rdv(0,  "cancelled"),
      rdv(-1, "unreachable"),
      rdv(-2, "postponed"),
      rdv(-3, "confirmed"),
      rdv(-4, "cancelled"),
      rdv(-5, "unreachable"),
      rdv(-6, "confirmed"),
      rdv(-7, "postponed"),
      rdv(-9, "cancelled"),
      rdv(-11,"confirmed"),
      rdv(-14,"unreachable"),
      rdv(-18,"postponed"),
      rdv(-24,"confirmed"),
      rdv(-32,"cancelled"),
      rdv(-42,"unreachable"),
      rdv(-55,"confirmed"),
      rdv(-70,"postponed"),
    ],
  },
];

// ─── Date range helpers ───────────────────────────────────────────────────────

export const REFERENCE_TODAY = TODAY;

export function getDateRange(timeline: string): { from: string; to: string } | null {
  const ref = new Date(TODAY);
  const fmt = (d: Date) => d.toISOString().slice(0, 10);

  const startOfWeek = (d: Date) => {
    const day = d.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    const m = new Date(d);
    m.setDate(m.getDate() + diff);
    return m;
  };

  switch (timeline) {
    case "All":           return null;
    case "Aujourd'hui":   return { from: TODAY, to: TODAY };
    case "Cette semaine": {
      const mon = startOfWeek(ref);
      const sun = new Date(mon); sun.setDate(mon.getDate() + 6);
      return { from: fmt(mon), to: fmt(sun) };
    }
    case "La semaine dernière": {
      const mon = startOfWeek(ref); mon.setDate(mon.getDate() - 7);
      const sun = new Date(mon); sun.setDate(mon.getDate() + 6);
      return { from: fmt(mon), to: fmt(sun) };
    }
    case "Ce mois": {
      const from = new Date(ref.getFullYear(), ref.getMonth(), 1);
      const to   = new Date(ref.getFullYear(), ref.getMonth() + 1, 0);
      return { from: fmt(from), to: fmt(to) };
    }
    case "Le mois dernier": {
      const from = new Date(ref.getFullYear(), ref.getMonth() - 1, 1);
      const to   = new Date(ref.getFullYear(), ref.getMonth(), 0);
      return { from: fmt(from), to: fmt(to) };
    }
    case "Les 3 derniers mois": {
      const from = new Date(ref.getFullYear(), ref.getMonth() - 3, 1);
      const to   = new Date(ref.getFullYear(), ref.getMonth() + 1, 0);
      return { from: fmt(from), to: fmt(to) };
    }
    default: return null;
  }
}

export function dayKey(dateStr: string): keyof Omit<DayStats, "total"> | null {
  const day = new Date(dateStr).getDay();
  const map: Record<number, keyof Omit<DayStats, "total">> = {
    1: "lundi", 2: "mardi", 3: "mercredi", 4: "jeudi", 5: "vendredi", 6: "samedi",
  };
  return map[day] ?? null;
}

export function computeDayStats(rdvs: RdvRecord[]): DayStats {
  const stats: DayStats = { total: 0, lundi: 0, mardi: 0, mercredi: 0, jeudi: 0, vendredi: 0, samedi: 0 };
  for (const r of rdvs) {
    stats.total++;
    const dk = dayKey(r.date);
    if (dk) stats[dk]++;
  }
  return stats;
}

// ─── Today's stats — encoded = sum of all other statuses ─────────────────────

export interface TodayStats {
  encoded: number;     // = confirmed + cancelled + unreachable + postponed
  confirmed: number;
  cancelled: number;
  unreachable: number;
  postponed: number;
}

export function computeTodayStats(): TodayStats {
  const todayRdvs = otaAgents.flatMap((a) =>
    a.rdvs.filter((r) => r.date === TODAY)
  );
  const confirmed   = todayRdvs.filter((r) => r.status === "confirmed").length;
  const cancelled   = todayRdvs.filter((r) => r.status === "cancelled").length;
  const unreachable = todayRdvs.filter((r) => r.status === "unreachable").length;
  const postponed   = todayRdvs.filter((r) => r.status === "postponed").length;
  return {
    encoded: confirmed + cancelled + unreachable + postponed,
    confirmed,
    cancelled,
    unreachable,
    postponed,
  };
}

export const todayStats: TodayStats = computeTodayStats();

// ─── Derived lists ────────────────────────────────────────────────────────────

export const agenceList = [...new Set(otaAgents.map((a) => a.agence))].sort();
export const paysList   = [...new Set(otaAgents.map((a) => a.pays))].sort();

// ─── Nav Groups ───────────────────────────────────────────────────────────────

export const navGroups = [
  {
    group: "PILOTAGE",
    items: [
      { label: "Tableau de bord",          icon: "home",       href: "/" },
      { label: "Prospects",                icon: "users",      href: "/prospects" },
      { label: "Agenda OTA",               icon: "calendar",   href: "/agenda-ota" },
      { label: "Vue agenda semaine Maroc", icon: "calendar2",  href: "/agenda-maroc" },
      { label: "Manager",                  icon: "briefcase",  href: "/manager" },
      { label: "Manager Maroc",            icon: "briefcase2", href: "/manager-maroc" },
    ],
  },
  {
    group: "ANALYSE",
    items: [
      { label: "Chantiers",        icon: "tool",       href: "/chantiers" },
      { label: "Agence",           icon: "building",   href: "/agence" },
      { label: "Quality Call",     icon: "phone",      href: "/quality-call" },
      { label: "Stats HDA",        icon: "bar-chart",  href: "/stats-hda" },
      { label: "Stats Call Maroc", icon: "bar-chart2", href: "/stats-call-maroc" },
    ],
  },
];

// ─── Timeline options ─────────────────────────────────────────────────────────

export const timelineOptions = [
  "All",
  "Aujourd'hui",
  "Cette semaine",
  "La semaine dernière",
  "Ce mois",
  "Le mois dernier",
  "Les 3 derniers mois",
];
