"use client";

import Link from "next/link";
import { type Prospect, STATUS_COLORS, STATUS_LABELS, COUNTRY_FLAGS } from "@/data/prospectsData";

// ─── Avatar helpers ───────────────────────────────────────────────────────────

const AVATAR_COLORS = [
  "bg-blue-100 text-blue-700",
  "bg-emerald-100 text-emerald-700",
  "bg-purple-100 text-purple-700",
  "bg-orange-100 text-orange-700",
  "bg-pink-100 text-pink-700",
  "bg-cyan-100 text-cyan-700",
  "bg-yellow-100 text-yellow-700",
  "bg-red-100 text-red-700",
];

function avatarColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function initials(firstName: string, lastName: string): string {
  return (
    (firstName[0] ?? "").toUpperCase() + (lastName[0] ?? "").toUpperCase()
  );
}

// ─── Relative time ────────────────────────────────────────────────────────────

const REF_DATE = new Date("2026-05-28");

function relativeTime(isoDate: string): string {
  const date = new Date(isoDate);
  const diffMs = REF_DATE.getTime() - date.getTime();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Aujourd'hui";
  if (diffDays === 1) return "Il y a 1 j.";
  if (diffDays < 7)  return `Il y a ${diffDays} j.`;

  const diffWeeks = Math.round(diffDays / 7);
  if (diffWeeks === 1) return "Il y a 1 sem.";
  if (diffWeeks < 5)  return `Il y a ${diffWeeks} sem.`;

  const diffMonths = Math.round(diffDays / 30);
  if (diffMonths === 1) return "Il y a 1 mois";
  return `Il y a ${diffMonths} mois`;
}

// ─── Origin badge colors ──────────────────────────────────────────────────────

const ORIGIN_COLORS: Record<string, string> = {
  Salon:       "bg-violet-50 text-violet-700 border-violet-200",
  Téléphone:   "bg-blue-50 text-blue-700 border-blue-200",
  Web:         "bg-cyan-50 text-cyan-700 border-cyan-200",
  Parrainage:  "bg-amber-50 text-amber-700 border-amber-200",
  Autre:       "bg-gray-100 text-gray-600 border-gray-200",
};

function originBadge(origin: string) {
  return ORIGIN_COLORS[origin] ?? "bg-gray-100 text-gray-600 border-gray-200";
}

// ─── Icons ────────────────────────────────────────────────────────────────────

function FolderSmIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}

// ─── Props ────────────────────────────────────────────────────────────────────

interface Props {
  prospect: Prospect;
  checked: boolean;
  onCheck: () => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function ProspectsTableRow({ prospect: p, checked, onCheck }: Props) {
  const fullName = `${p.firstName} ${p.lastName}`;
  const flag = COUNTRY_FLAGS[p.country] ?? "";
  const detailLink = `/prospects/${p.id}`;

  return (
    <tr className={`border-b border-gray-50 transition-colors group ${checked ? "bg-emerald-50/40" : "hover:bg-gray-50/60"}`}>
      {/* Checkbox */}
      <td className="px-4 py-3.5 w-10">
        <input
          type="checkbox"
          checked={checked}
          onChange={onCheck}
          className="w-4 h-4 rounded border-gray-300 text-emerald-600 accent-emerald-600 cursor-pointer"
          aria-label={`Sélectionner ${fullName}`}
        />
      </td>

      {/* CLIENT */}
      <td className="px-4 py-3.5">
        <Link href={detailLink} className="block">
          <div className="flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center text-[11px] font-bold shrink-0 ${avatarColor(fullName)}`}
            >
              {initials(p.firstName, p.lastName)}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900 whitespace-nowrap group-hover:text-emerald-700 transition-colors">
                {p.lastName} {p.firstName}
              </p>
              <p className="text-xs text-gray-400 truncate max-w-[180px]">{p.email}</p>
            </div>
          </div>
        </Link>
      </td>

      {/* TÉLÉPHONE */}
      <td className="px-4 py-3.5 whitespace-nowrap">
        <Link href={detailLink} className="block">
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-bold bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded-md tracking-wide">
              {p.phonePrefix}
            </span>
            <span className="text-sm text-gray-700 font-medium">{p.phone}</span>
          </div>
        </Link>
      </td>

      {/* LOCALISATION */}
      <td className="px-4 py-3.5 whitespace-nowrap">
        <Link href={detailLink} className="block">
          <div className="flex items-center gap-1.5">
            <span className="text-base leading-none">{flag}</span>
            <span className="text-sm text-gray-600">{p.city}</span>
            <span className="text-xs text-gray-400">{p.postalCode}</span>
          </div>
        </Link>
      </td>

      {/* STATUT */}
      <td className="px-4 py-3.5">
        <Link href={detailLink} className="block">
          <span
            className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wide ${STATUS_COLORS[p.status]}`}
          >
            {STATUS_LABELS[p.status]}
          </span>
        </Link>
      </td>

      {/* DOSSIERS */}
      <td className="px-4 py-3.5">
        <Link href={detailLink} className="block">
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 text-gray-400">
              <FolderSmIcon />
            </span>
            <span className="text-sm font-semibold text-gray-700">{p.dossiers}</span>
          </div>
        </Link>
      </td>

      {/* ORIGINE */}
      <td className="px-4 py-3.5">
        <Link href={detailLink} className="block">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${originBadge(p.origin)}`}>
            {p.origin}
          </span>
        </Link>
      </td>

      {/* CRÉÉ LE */}
      <td className="px-4 py-3.5 whitespace-nowrap">
        <Link href={detailLink} className="flex items-center justify-between gap-2">
          <span className="text-xs text-gray-400">{relativeTime(p.createdAt)}</span>
          <span className="text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity">
            <ChevronRightIcon />
          </span>
        </Link>
      </td>
    </tr>
  );
}
