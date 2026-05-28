"use client";

import { useState } from "react";
import Link from "next/link";
import {
  type Prospect,
  type RdvEntry,
  STATUS_COLORS,
  STATUS_LABELS,
  COUNTRY_FLAGS,
} from "@/data/prospectsData";
import { useRdvForm } from "@/context/RdvFormContext";
import { useProspectForm } from "@/context/ProspectFormContext";
import LogsModal from "./LogsModal";
import RdvCard from "./RdvCard";

// ─── Icons ────────────────────────────────────────────────────────────────────

function PencilIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );
}

function LogsIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10 9 9 9 8 9" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function ChevronLeftIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
      <polyline points="15 18 9 12 15 6" />
    </svg>
  );
}

function MapPinIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.4 2 2 0 0 1 3.6 1.22h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.96a16 16 0 0 0 6.13 6.13l.95-.95a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
      <polyline points="22,6 12,13 2,6" />
    </svg>
  );
}

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  );
}

function TagIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
      <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
      <line x1="7" y1="7" x2="7.01" y2="7" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

// ─── Avatar helpers ───────────────────────────────────────────────────────────

const AVATAR_COLORS = [
  "bg-blue-100 text-blue-700",
  "bg-emerald-100 text-emerald-700",
  "bg-purple-100 text-purple-700",
  "bg-orange-100 text-orange-700",
  "bg-pink-100 text-pink-700",
  "bg-cyan-100 text-cyan-700",
];

function avatarColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function initials(name: string): string {
  const parts = name.trim().split(" ");
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

// ─── Info card ────────────────────────────────────────────────────────────────

function InfoCard({
  icon,
  label,
  value,
  isLink,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  isLink?: boolean;
  accent?: string;
}) {
  return (
    <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100 hover:border-gray-200 transition-colors">
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${accent ?? "bg-white border border-gray-200 text-gray-500"}`}>
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide mb-0.5">{label}</p>
        {isLink ? (
          <a href={`mailto:${value}`} className="text-sm text-blue-600 hover:underline font-medium truncate block">{value || "—"}</a>
        ) : (
          <p className="text-sm text-gray-800 font-medium">{value || "—"}</p>
        )}
      </div>
    </div>
  );
}

// ─── Not found ────────────────────────────────────────────────────────────────

function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-4">
      <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center text-3xl">🔍</div>
      <div className="text-center">
        <p className="text-base font-bold text-gray-700 mb-1">Prospect introuvable</p>
        <Link href="/prospects" className="text-sm text-emerald-600 hover:underline font-medium">
          ← Retour aux prospects
        </Link>
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

interface Props {
  prospect: Prospect | null;
}

export default function ProspectDetail({ prospect }: Props) {
  const [logsOpen, setLogsOpen] = useState(false);
  const [rdvs, setRdvs] = useState<RdvEntry[]>(prospect?.rdvs ?? []);
  const { open: openRdvForm } = useRdvForm();
  const { open: openProspectForm } = useProspectForm();

  if (!prospect) return <NotFound />;

  const fullName = `${prospect.lastName} ${prospect.firstName}`;
  const flag = COUNTRY_FLAGS[prospect.country] ?? "";
  const fullAddress = [
    prospect.streetNumber,
    prospect.address,
    prospect.postalCode,
    prospect.city,
    prospect.country,
  ].filter(Boolean).join(" ");

  const handleDeleteRdv = (id: string) => {
    setRdvs((prev) => prev.filter((r) => r.id !== id));
  };

  const handleNewRdv = () => {
    openRdvForm({ name: fullName, address: fullAddress });
  };

  return (
    <>
      {/* ── Hero header ── */}
      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm px-6 py-5 mb-6">
        {/* Breadcrumb */}
        <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-4">
          <Link href="/prospects" className="hover:text-emerald-600 transition-colors flex items-center gap-1 font-medium">
            <ChevronLeftIcon />
            Prospects
          </Link>
          <span className="text-gray-300">/</span>
          <span className="text-gray-500 font-medium">{fullName}</span>
        </div>

        {/* Main row */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {/* Avatar */}
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-lg font-bold shrink-0 shadow-sm ${avatarColor(fullName)}`}>
              {initials(fullName)}
            </div>
            <div>
              <div className="flex items-center gap-2.5 mb-1">
                <h1 className="text-2xl font-bold text-gray-900">{fullName}</h1>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wide ${STATUS_COLORS[prospect.status]}`}>
                  {STATUS_LABELS[prospect.status]}
                </span>
              </div>
              <p className="text-sm text-gray-400 flex items-center gap-1.5">
                <span>{flag}</span>
                <span>{prospect.city}, {prospect.country}</span>
                {prospect.agence && (
                  <>
                    <span className="text-gray-200">·</span>
                    <span>{prospect.agence}</span>
                  </>
                )}
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => openProspectForm(prospect)}
              className="flex items-center gap-2 border border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300 text-sm font-medium px-4 py-2 rounded-xl transition-all"
            >
              <PencilIcon />
              Modifier
            </button>
            <button
              onClick={() => setLogsOpen(true)}
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium px-4 py-2 rounded-xl transition-all shadow-md shadow-emerald-600/25"
            >
              <LogsIcon />
              Voir les logs
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-5">
        {/* ── Informations ── */}
        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="flex items-center gap-2 px-6 py-4 border-b border-gray-50">
            <div className="w-1 h-4 rounded-full bg-emerald-500" />
            <h2 className="text-sm font-bold text-gray-900">Informations</h2>
          </div>
          <div className="p-5 grid grid-cols-3 gap-3">
            <InfoCard
              icon={<MapPinIcon />}
              label="Adresse"
              value={fullAddress}
              accent="bg-blue-50 text-blue-500 border-blue-100"
            />
            <InfoCard
              icon={<PhoneIcon />}
              label="Téléphone"
              value={prospect.phone}
              accent="bg-emerald-50 text-emerald-500 border-emerald-100"
            />
            <InfoCard
              icon={<MailIcon />}
              label="Email"
              value={prospect.email}
              isLink
              accent="bg-purple-50 text-purple-500 border-purple-100"
            />
            <InfoCard
              icon={<span className="text-base">{flag}</span>}
              label="Pays"
              value={prospect.country}
              accent="bg-orange-50 text-orange-500 border-orange-100"
            />
            <InfoCard
              icon={<TagIcon />}
              label="Lead source"
              value={prospect.source ?? "—"}
              accent="bg-cyan-50 text-cyan-500 border-cyan-100"
            />
            <InfoCard
              icon={<HomeIcon />}
              label="État toiture"
              value={prospect.roofState ?? "—"}
              accent="bg-amber-50 text-amber-500 border-amber-100"
            />
            {prospect.createdBy && (
              <InfoCard
                icon={<UserIcon />}
                label="Créé par"
                value={prospect.createdBy}
                isLink
                accent="bg-gray-100 text-gray-500 border-gray-200"
              />
            )}
          </div>
        </section>

        {/* ── Rendez-vous ── */}
        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-50">
            <div className="flex items-center gap-2.5">
              <div className="w-1 h-4 rounded-full bg-blue-500" />
              <h2 className="text-sm font-bold text-gray-900">Rendez-vous</h2>
              <span className="text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-full">
                {rdvs.length}
              </span>
            </div>
            <button onClick={handleNewRdv} className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-all shadow-sm shadow-emerald-600/20">
              <PlusIcon />
              Nouveau RDV
            </button>
          </div>

          <div className="p-5">
            {rdvs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gray-100 flex items-center justify-center text-2xl">📅</div>
                <p className="text-sm text-gray-400">Aucun rendez-vous enregistré.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {rdvs.map((rdv, idx) => (
                  <RdvCard
                    key={rdv.id}
                    rdv={rdv}
                    prospectName={fullName}
                    prospectAddress={fullAddress}
                    rdvIndex={idx + 1}
                    onDelete={() => handleDeleteRdv(rdv.id)}
                    onViewLogs={() => setLogsOpen(true)}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      <LogsModal
        open={logsOpen}
        onClose={() => setLogsOpen(false)}
        logs={prospect.logs}
      />
    </>
  );
}
