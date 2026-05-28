"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { navGroups } from "@/data/mockData";
import {
  HomeIcon, UsersIcon, CalendarIcon, BriefcaseIcon,
  WrenchIcon, BuildingIcon, PhoneIcon, ChartBarIcon,
} from "@/components/icons/Icons";

const iconMap: Record<string, React.ReactNode> = {
  home:        <HomeIcon />,
  users:       <UsersIcon />,
  calendar:    <CalendarIcon />,
  calendar2:   <CalendarIcon />,
  briefcase:   <BriefcaseIcon />,
  briefcase2:  <BriefcaseIcon />,
  tool:        <WrenchIcon />,
  building:    <BuildingIcon />,
  phone:       <PhoneIcon />,
  "bar-chart":  <ChartBarIcon />,
  "bar-chart2": <ChartBarIcon />,
};

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex flex-col w-[280px] min-h-screen bg-white text-white shrink-0 border-r border-white/5">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 py-5">
        <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-sm font-bold shadow-lg shadow-emerald-500/30">
          R
        </div>
        <div className="leading-tight">
          <p className="text-sm font-semibold text-black">Prise de RDV</p>
          <p className="text-[10px] text-black/40">Plateforme</p>
        </div>
      </div>

      {/* Nav groups */}
      <nav className="flex-1 overflow-y-auto px-3 pb-4 space-y-5">
        {navGroups.map((group) => (
          <div key={group.group}>
            <p className="px-3 mb-1.5 text-[10px] font-semibold tracking-widest text-black/30 uppercase">
              {group.group}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href === "/prospects" && pathname?.startsWith("/prospects/"));
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-150 ${
                        isActive
                          ? "bg-emerald-600 text-white font-medium shadow-sm"
                          : "text-black/90 hover:bg-white/5 hover:text-green-500"
                      }`}
                    >
                      <span className="w-4 h-4 shrink-0">
                        {iconMap[item.icon]}
                      </span>
                      <span className="truncate">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Bottom: settings + user */}
      <div className="border-t border-white/5 px-3 py-3 space-y-0.5">
        <Link
          href="/settings"
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-white/40 hover:bg-white/5 hover:text-white/80 transition-colors"
        >
          <span className="w-4 h-4">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
          </span>
          <span>Réglages</span>
        </Link>
      </div>

      {/* User */}
      <div className="flex items-center gap-3 px-5 py-4 border-t border-white/5">
        <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-xs font-bold shrink-0 shadow shadow-emerald-500/30">
          PK
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-black/90 truncate">Patrick KAZ</p>
          <p className="text-[10px] text-black/35 truncate">SUPER ADMIN</p>
        </div>
      </div>
    </aside>
  );
}
