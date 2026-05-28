import { computeProspectStats, prospects } from "@/data/prospectsData";

// ─── Icons ────────────────────────────────────────────────────────────────────

function UsersIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function SparkleIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
      <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

function FolderIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
    </svg>
  );
}

function TrendUpIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3">
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function ProspectsStatCards() {
  const stats = computeProspectStats(prospects);

  const cards = [
    {
      label: "Total prospects",
      value: stats.total,
      sub: "Tous statuts confondus",
      iconBg: "bg-blue-500",
      iconShadow: "shadow-blue-500/30",
      valueBg: "from-blue-600 to-blue-500",
      icon: <UsersIcon />,
    },
    {
      label: "Nouveaux ce mois",
      value: stats.nouveauxCeMois,
      sub: "Statut « nouveau »",
      iconBg: "bg-emerald-500",
      iconShadow: "shadow-emerald-500/30",
      valueBg: "from-emerald-600 to-emerald-500",
      icon: <SparkleIcon />,
    },
    {
      label: "RDV planifiés",
      value: stats.rdvPlanifies,
      sub: "Prospects qualifiés",
      iconBg: "bg-orange-500",
      iconShadow: "shadow-orange-500/30",
      valueBg: "from-orange-600 to-orange-500",
      icon: <CalendarIcon />,
    },
    {
      label: "Dossiers ouverts",
      value: stats.dossiersOuverts,
      sub: "Total dossiers actifs",
      iconBg: "bg-purple-500",
      iconShadow: "shadow-purple-500/30",
      valueBg: "from-purple-600 to-purple-500",
      icon: <FolderIcon />,
    },
  ];

  return (
    <div className="grid grid-cols-4 gap-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className={`bg-white rounded-xl border border-gray-100 border-t-2 px-5 py-5 flex items-start justify-between shadow-sm hover:shadow-md transition-all duration-200 group`}
        >
          <div className="flex flex-col gap-2 min-w-0">
            <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
              {card.label}
            </p>
            <p className="text-3xl font-bold text-gray-900 leading-none tabular-nums">
              {card.value}
            </p>
            <p className="text-xs text-gray-400 truncate">{card.sub}</p>
          </div>
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${card.iconBg} shadow-lg ${card.iconShadow} group-hover:scale-110 transition-transform duration-200`}
          >
            <span className="w-5 h-5 text-white">{card.icon}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
