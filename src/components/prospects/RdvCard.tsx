"use client";

import { useState, useRef, useEffect } from "react";
import { type RdvEntry, STATUS_COLORS, STATUS_LABELS, type ProspectStatus } from "@/data/prospectsData";
import { otaAgents } from "@/data/mockData";

// ─── Icons ────────────────────────────────────────────────────────────────────

function CalendarIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6" />
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
  );
}

function PencilIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function toDatetimeLocal(str: string): string {
  if (!str) return "";
  try {
    const d = new Date(str.replace(" at ", " "));
    if (isNaN(d.getTime())) return "";
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  } catch { return ""; }
}

function fromDatetimeLocal(str: string): string {
  if (!str) return "";
  try {
    const d = new Date(str);
    if (isNaN(d.getTime())) return str;
    return d.toLocaleString("en-US", {
      year: "numeric", month: "long", day: "numeric",
      hour: "numeric", minute: "2-digit", hour12: true,
    });
  } catch { return str; }
}

const AVATAR_COLORS = [
  "bg-blue-100 text-blue-700", "bg-emerald-100 text-emerald-700",
  "bg-purple-100 text-purple-700", "bg-orange-100 text-orange-700",
  "bg-pink-100 text-pink-700", "bg-cyan-100 text-cyan-700",
  "bg-yellow-100 text-yellow-700", "bg-red-100 text-red-700",
];

function avatarColor(name: string) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h);
  return AVATAR_COLORS[Math.abs(h) % AVATAR_COLORS.length];
}

function avatarInitials(name: string) {
  const p = name.trim().split(" ");
  return p.length === 1 ? p[0].slice(0, 2).toUpperCase() : (p[0][0] + p[p.length - 1][0]).toUpperCase();
}

// ─── RDV_STATUSES for the edit form ──────────────────────────────────────────

const RDV_STATUSES: { value: ProspectStatus; label: string }[] = [
  { value: "qualifié",      label: "Confirmé" },
  { value: "perdu",         label: "Annulé" },
  { value: "non qualifié",  label: "Injoignable" },
  { value: "nouveau",       label: "Reporté sans date" },
];

// ─── Edit Modal (image 2) ─────────────────────────────────────────────────────

interface EditModalProps {
  rdv: RdvEntry;
  rdvIndex: number;
  onClose: () => void;
  onSave: (updated: Partial<RdvEntry>) => void;
  onOpenOtaDate: () => void;
}

function EditModal({ rdv, rdvIndex, onClose, onSave, onOpenOtaDate }: EditModalProps) {
  const [dateDebut, setDateDebut] = useState(toDatetimeLocal(rdv.dateDebut) || rdv.dateDebut);
  const [dateFin, setDateFin]     = useState(toDatetimeLocal(rdv.dateFin) || rdv.dateFin);
  const [status, setStatus]       = useState<ProspectStatus>(rdv.status);
  const [commentaire, setCommentaire] = useState(rdv.commentaire);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  const handleSave = () => {
    const debutFinal = dateDebut.includes("T") ? fromDatetimeLocal(dateDebut) : dateDebut;
    const finFinal   = dateFin.includes("T")   ? fromDatetimeLocal(dateFin)   : dateFin;
    onSave({ dateDebut: debutFinal, dateFin: finFinal, status, commentaire });
    onClose();
  };

  const inputCls = "w-full pl-10 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl bg-white hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all";
  const labelCls = "block text-sm font-semibold text-gray-800 mb-2";

  return (
    <>
      <div className="fixed inset-0 bg-black/40 backdrop-blur-[3px] z-40" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex justify-end">
        <div className="bg-white shadow-2xl w-full max-w-lg flex flex-col h-full overflow-hidden">

          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold shrink-0">
                {rdvIndex}
              </div>
              <h3 className="text-sm font-bold text-gray-900">Modifier le rendez-vous</h3>
            </div>
            <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-xl text-gray-400 hover:bg-gray-100 transition-colors">
              <XIcon />
            </button>
          </div>

          <div className="px-6 py-5 space-y-5">

            {/* Date de début */}
            <div>
              <label className={labelCls}>Date de début</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                  <CalendarIcon />
                </span>
                <input
                  type="datetime-local"
                  value={dateDebut}
                  onChange={(e) => setDateDebut(e.target.value)}
                  className={inputCls}
                />
              </div>
            </div>

            {/* Date de fin */}
            <div>
              <label className={labelCls}>Date de fin</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                  <CalendarIcon />
                </span>
                <input
                  type="datetime-local"
                  value={dateFin}
                  onChange={(e) => setDateFin(e.target.value)}
                  className={inputCls}
                />
              </div>
            </div>

            {/* Statut — CONFIRMATION DU RDV */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">Confirmation du RDV</p>
                <span className="text-xs text-gray-400">Requis</span>
              </div>
              <label className={labelCls}>Statut</label>
              <div className="flex flex-wrap gap-2">
                {RDV_STATUSES.map((s) => (
                  <button
                    key={s.value}
                    type="button"
                    onClick={() => setStatus(s.value)}
                    className={`px-4 py-2 rounded-full text-sm font-medium border transition-all ${
                      status === s.value
                        ? STATUS_COLORS[s.value] + " border-transparent shadow-sm"
                        : "bg-white text-gray-600 border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Commentaire */}
            <div>
              <label className={labelCls}>Commentaire</label>
              <div className="relative">
                <textarea
                  rows={4}
                  value={commentaire}
                  onChange={(e) => setCommentaire(e.target.value)}
                  placeholder="Write a note..."
                  className="w-full px-4 py-3 text-sm border border-gray-200 rounded-xl bg-gray-50/50 hover:border-gray-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all resize-none placeholder:text-gray-300"
                />
                <span className="absolute bottom-3 right-3 text-gray-300">
                  <PencilIcon />
                </span>
              </div>
            </div>

            {/* Bouton Modifier OTA et date */}
            <button
              type="button"
              onClick={() => { onClose(); onOpenOtaDate(); }}
              className="w-full flex items-center justify-center gap-2 bg-[#4f5fa8] hover:bg-[#3d4d96] text-white text-sm font-semibold py-3 rounded-xl transition-all shadow-md"
            >
              <PencilIcon />
              Modifier OTA et date
            </button>

            {/* Valider */}
            <button
              type="button"
              onClick={handleSave}
              className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold py-3 rounded-xl transition-all shadow-md shadow-emerald-600/25"
            >
              Enregistrer
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

// ─── OTA + Date modal (existing) ─────────────────────────────────────────────

interface EditOtaDateModalProps {
  rdv: RdvEntry;
  onClose: () => void;
  onSave: (updated: Partial<RdvEntry>) => void;
}

function EditOtaDateModal({ rdv, onClose, onSave }: EditOtaDateModalProps) {
  const [dateDebut, setDateDebut] = useState(toDatetimeLocal(rdv.dateDebut) || rdv.dateDebut);
  const [dateFin, setDateFin]     = useState(toDatetimeLocal(rdv.dateFin) || rdv.dateFin);
  const [ota, setOta]             = useState(rdv.ota);
  const [otaSearch, setOtaSearch] = useState(rdv.ota);
  const [otaOpen, setOtaOpen]     = useState(false);
  const otaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (otaRef.current && !otaRef.current.contains(e.target as Node)) setOtaOpen(false);
    }
    if (otaOpen) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [otaOpen]);

  const filtered = otaAgents.filter((a) => a.name.toLowerCase().includes(otaSearch.toLowerCase()));

  const handleSave = () => {
    const debutFinal = dateDebut.includes("T") ? fromDatetimeLocal(dateDebut) : dateDebut;
    const finFinal   = dateFin.includes("T")   ? fromDatetimeLocal(dateFin)   : dateFin;
    onSave({ dateDebut: debutFinal, dateFin: finFinal, ota });
    onClose();
  };

  const inputCls = "w-full pl-10 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl bg-white hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all";
  const labelCls = "block text-sm font-semibold text-gray-800 mb-2";

  return (
    <>
      <div className="fixed inset-0 bg-black/40 backdrop-blur-[3px] z-40" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex justify-end">
        <div className="bg-white shadow-2xl w-full max-w-md flex flex-col h-full overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <h3 className="text-sm font-bold text-gray-900">Modifier OTA et date</h3>
            <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-xl text-gray-400 hover:bg-gray-100 transition-colors">
              <XIcon />
            </button>
          </div>
          <div className="px-6 py-5 space-y-4">
            <div>
              <label className={labelCls}>Date de début</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"><CalendarIcon /></span>
                <input type="datetime-local" value={dateDebut} onChange={(e) => setDateDebut(e.target.value)} className={inputCls} />
              </div>
            </div>
            <div>
              <label className={labelCls}>Date de fin</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"><CalendarIcon /></span>
                <input type="datetime-local" value={dateFin} onChange={(e) => setDateFin(e.target.value)} className={inputCls} />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className={labelCls.replace("mb-2","")}>OTA</label>
                <span className="text-[10px] text-red-400 font-semibold uppercase">Requis</span>
              </div>
              <div className="relative" ref={otaRef}>
                <div onClick={() => setOtaOpen(v => !v)} className={`flex items-center gap-2.5 px-3 py-2.5 border rounded-xl cursor-pointer transition-all ${otaOpen ? "border-emerald-400 ring-2 ring-emerald-500/20" : "border-gray-200 hover:border-gray-300"}`}>
                  {ota ? (
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-bold shrink-0 ${avatarColor(ota)}`}>{avatarInitials(ota)}</div>
                  ) : (
                    <div className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-4 h-4 text-gray-400"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                    </div>
                  )}
                  <input type="text" value={otaSearch} onChange={(e) => { setOtaSearch(e.target.value); setOtaOpen(true); }} onFocus={() => setOtaOpen(true)} placeholder="Rechercher un OTA..." className="flex-1 text-sm text-gray-700 focus:outline-none bg-transparent" />
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={`w-4 h-4 text-gray-400 shrink-0 transition-transform ${otaOpen ? "rotate-180" : ""}`}><polyline points="6 9 12 15 18 9" /></svg>
                </div>
                {otaOpen && (
                  <div className="absolute left-0 right-0 top-full mt-1.5 z-30 bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden">
                    <div className="max-h-52 overflow-y-auto py-1">
                      {filtered.length === 0 ? <p className="text-sm text-gray-400 text-center py-4">Aucun résultat</p> : filtered.map((a) => (
                        <button key={a.id} type="button" onClick={() => { setOta(a.name); setOtaSearch(a.name); setOtaOpen(false); }} className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-left transition-colors ${ota === a.name ? "bg-emerald-50" : "hover:bg-gray-50"}`}>
                          <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-bold shrink-0 ${avatarColor(a.name)}`}>{avatarInitials(a.name)}</div>
                          <div className="min-w-0">
                            <p className={`text-sm font-medium truncate ${ota === a.name ? "text-emerald-700" : "text-gray-800"}`}>{a.name}</p>
                            <p className="text-[11px] text-gray-400 truncate">{a.agence}</p>
                          </div>
                          {ota === a.name && <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 text-emerald-600 ml-auto shrink-0"><polyline points="20 6 9 17 4 12" /></svg>}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
            <button onClick={handleSave} disabled={!ota.trim()} className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-sm font-bold py-3 rounded-xl transition-all shadow-md shadow-emerald-600/25">
              Valider
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

// ─── Delete confirm ───────────────────────────────────────────────────────────

function DeleteConfirm({ onConfirm, onCancel }: { onConfirm: () => void; onCancel: () => void }) {
  return (
    <>
      <div className="fixed inset-0 bg-black/40 backdrop-blur-[3px] z-40" onClick={onCancel} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-red-100 flex items-center justify-center mx-auto text-red-600"><TrashIcon /></div>
          <div className="text-center">
            <h3 className="text-base font-bold text-gray-900 mb-1">Supprimer ce RDV ?</h3>
            <p className="text-sm text-gray-400">Cette action est irréversible.</p>
          </div>
          <div className="flex gap-2 pt-1">
            <button onClick={onConfirm} className="flex-1 bg-red-600 hover:bg-red-700 text-white text-sm font-bold py-2.5 rounded-xl transition-all">Supprimer</button>
            <button onClick={onCancel} className="flex-1 text-sm text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50 py-2.5">Annuler</button>
          </div>
        </div>
      </div>
    </>
  );
}

// ─── RdvCard ──────────────────────────────────────────────────────────────────

interface Props {
  rdv: RdvEntry;
  prospectName: string;
  prospectAddress: string;
  rdvIndex: number;
  onDelete: () => void;
  onViewLogs: () => void;
}

export default function RdvCard({ rdv: initialRdv, rdvIndex, onDelete }: Props) {
  const [rdv, setRdv]                   = useState(initialRdv);
  const [showEdit, setShowEdit]         = useState(false);
  const [showOtaDate, setShowOtaDate]   = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleSave = (updated: Partial<RdvEntry>) => {
    setRdv((prev) => ({ ...prev, ...updated }));
  };

  return (
    <>
      {/* ── Clickable card ── */}
      <div
        onClick={() => setShowEdit(true)}
        className="border border-gray-100 rounded-2xl p-4 bg-gray-50/50 hover:bg-white hover:border-gray-200 hover:shadow-sm transition-all cursor-pointer group"
      >
        <div className="flex items-start justify-between gap-4">
          {/* Left */}
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
              {rdvIndex}
            </div>
            <div className="min-w-0 space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${STATUS_COLORS[rdv.status]}`}>
                  {STATUS_LABELS[rdv.status]}
                </span>
                {rdv.typeRdv && (
                  <span className="text-[10px] font-semibold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                    {rdv.typeRdv}
                  </span>
                )}
              </div>
              <p className="text-sm font-bold text-gray-900">{rdv.ota}</p>
              <p className="text-xs text-gray-500 flex items-center gap-1.5">
                <CalendarIcon className="w-3.5 h-3.5" />
                {rdv.dateDebut}
              </p>
              {rdv.commentaire && (
                <p className="text-xs text-gray-500 bg-amber-50 border border-amber-100 rounded-lg px-2.5 py-1.5 mt-1">
                  {rdv.commentaire}
                </p>
              )}
            </div>
          </div>

          {/* Right: delete only (edit via card click) */}
          <button
            onClick={(e) => { e.stopPropagation(); setConfirmDelete(true); }}
            className="flex items-center gap-1.5 border border-gray-200 text-gray-400 hover:border-red-200 hover:text-red-600 hover:bg-red-50 text-xs font-medium px-3 py-1.5 rounded-lg transition-all shrink-0 opacity-0 group-hover:opacity-100"
          >
            <TrashIcon />
            Supprimer
          </button>
        </div>
      </div>

      {showEdit && (
        <EditModal
          rdv={rdv}
          rdvIndex={rdvIndex}
          onClose={() => setShowEdit(false)}
          onSave={handleSave}
          onOpenOtaDate={() => setShowOtaDate(true)}
        />
      )}
      {showOtaDate && (
        <EditOtaDateModal
          rdv={rdv}
          onClose={() => setShowOtaDate(false)}
          onSave={handleSave}
        />
      )}
      {confirmDelete && (
        <DeleteConfirm
          onConfirm={() => { setConfirmDelete(false); onDelete(); }}
          onCancel={() => setConfirmDelete(false)}
        />
      )}
    </>
  );
}
