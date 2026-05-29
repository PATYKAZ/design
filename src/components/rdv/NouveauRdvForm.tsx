"use client";

import { useState, useEffect, useRef } from "react";
import { useRdvForm } from "@/context/RdvFormContext";
import { XIcon } from "@/components/icons/Icons";
import { otaAgents } from "@/data/mockData";
import { leadSources } from "@/data/prospectsData";

// ─── Types ────────────────────────────────────────────────────────────────────

interface FormData {
  jourRdv:       string;
  heurDebut:     string;
  heurFin:       string;
  jourPriseRdv:  string;
  origine:       string;
  foireLibramont: string;
  commentaire:   string;
}

const EMPTY: FormData = {
  jourRdv:        "",
  heurDebut:      "",
  heurFin:        "",
  jourPriseRdv:   "",
  origine:        "",
  foireLibramont: "",
  commentaire:    "",
};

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

function avatarColor(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function avatarInitials(name: string) {
  const parts = name.trim().split(" ");
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label className="block text-sm font-semibold text-gray-800 mb-2">
      {children}
      {required && <span className="text-gray-400 text-xs font-normal ml-2">Requis</span>}
    </label>
  );
}

function inputCls(error?: boolean) {
  return `w-full px-3 py-2.5 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all placeholder:text-gray-300 ${
    error ? "border-red-300 bg-red-50/50" : "border-gray-200 bg-white hover:border-gray-300"
  }`;
}

// ─── OTA Searchable Dropdown ──────────────────────────────────────────────────

function OtaDropdown({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [search, setSearch] = useState(value);
  const [open, setOpen]     = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => { setSearch(value); }, [value]);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    if (open) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const filtered = otaAgents.filter((a) =>
    a.name.toLowerCase().includes(search.toLowerCase())
  );

  const select = (name: string) => {
    onChange(name);
    setSearch(name);
    setOpen(false);
  };

  return (
    <div className="relative" ref={ref}>
      <div
        onClick={() => setOpen((v) => !v)}
        className={`flex items-center gap-2.5 px-3 py-2.5 border rounded-xl cursor-pointer transition-all ${
          open ? "border-blue-400 ring-2 ring-blue-500/20" : "border-gray-200 hover:border-gray-300"
        }`}
      >
        {value ? (
          <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-bold shrink-0 ${avatarColor(value)}`}>
            {avatarInitials(value)}
          </div>
        ) : (
          <div className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-4 h-4 text-gray-400">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
            </svg>
          </div>
        )}
        <input
          type="text"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          placeholder="Rechercher un OTA..."
          className="flex-1 text-sm text-gray-700 focus:outline-none bg-transparent"
        />
        {value && (
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onChange(""); setSearch(""); }}
            className="text-gray-300 hover:text-gray-500 transition-colors"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
              <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
            </svg>
          </button>
        )}
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
          className={`w-4 h-4 text-gray-400 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}>
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </div>

      {open && (
        <div className="absolute left-0 right-0 top-full mt-1.5 z-30 bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden">
          <div className="max-h-52 overflow-y-auto py-1">
            {filtered.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-4">Aucun résultat</p>
            ) : (
              filtered.map((agent) => (
                <button
                  key={agent.id}
                  type="button"
                  onClick={() => select(agent.name)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-left transition-colors ${
                    value === agent.name ? "bg-blue-50" : "hover:bg-gray-50"
                  }`}
                >
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-bold shrink-0 ${avatarColor(agent.name)}`}>
                    {avatarInitials(agent.name)}
                  </div>
                  <div className="min-w-0">
                    <p className={`text-sm font-medium truncate ${value === agent.name ? "text-blue-700" : "text-gray-800"}`}>
                      {agent.name}
                    </p>
                    <p className="text-[11px] text-gray-400 truncate">{agent.agence}</p>
                  </div>
                  {value === agent.name && (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 text-blue-600 ml-auto shrink-0">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Origine Dropdown ─────────────────────────────────────────────────────────

function OrigineDropdown({ value, onChange, error }: { value: string; onChange: (v: string) => void; error?: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    if (open) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <div
        onClick={() => setOpen((v) => !v)}
        className={`flex items-center gap-2 px-3 py-2.5 border rounded-xl cursor-pointer transition-all ${
          error ? "border-red-300 bg-red-50/50" :
          open ? "border-blue-400 ring-2 ring-blue-500/20" : "border-gray-200 hover:border-gray-300"
        }`}
      >
        <span className={`flex-1 text-sm ${value ? "text-gray-800" : "text-gray-300"}`}>
          {value || "Choisissez une source"}
        </span>
        {value && (
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onChange(""); }}
            className="text-gray-300 hover:text-gray-500 transition-colors"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
              <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
            </svg>
          </button>
        )}
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
          className={`w-4 h-4 text-gray-400 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}>
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </div>

      {open && (
        <div className="absolute left-0 right-0 top-full mt-1.5 z-30 bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden">
          <div className="max-h-52 overflow-y-auto py-1">
            {leadSources.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => { onChange(s); setOpen(false); }}
                className={`w-full text-left px-4 py-2.5 text-sm transition-colors flex items-center justify-between ${
                  value === s ? "bg-blue-50 text-blue-700 font-medium" : "text-gray-700 hover:bg-gray-50"
                }`}
              >
                {s}
                {value === s && (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 text-blue-600 shrink-0">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function NouveauRdvForm() {
  const { isOpen, prospect, close } = useRdvForm();
  const [form, setForm]   = useState<FormData>(EMPTY);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});

  useEffect(() => {
    if (isOpen) {
      setForm(EMPTY);
      setSubmitted(false);
      setErrors({});
    }
  }, [isOpen]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [close]);

  const set = (key: keyof FormData) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((err) => ({ ...err, [key]: undefined }));
  };

  const validate = (): boolean => {
    const e: Partial<Record<keyof FormData, string>> = {};
    if (!form.jourRdv)   e.jourRdv   = "Requis";
    if (!form.origine)   e.origine   = "Requis";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    console.log("Nouveau RDV:", { ...form, prospect });
    setSubmitted(true);
    setTimeout(() => {
      close();
      setForm(EMPTY);
      setSubmitted(false);
    }, 1800);
  };

  if (!isOpen) return null;

  // Prospect info (from context or fallback)
  const prospectName    = prospect?.name    ?? "Nouveau rendez-vous";
  const prospectAddress = prospect?.address ?? "";

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-40"
        onClick={close}
        aria-hidden="true"
      />

      {/* Slide-over droite */}
      <div className="fixed inset-0 z-50 flex justify-end">
        <div className="bg-white shadow-2xl w-full max-w-lg flex flex-col max-h-screen overflow-hidden animate-none">

          {/* ── Top bar ── */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 shrink-0">
            <h2 className="text-sm font-semibold text-gray-700">Nouveau rendez-vous</h2>
            <button
              onClick={close}
              className="w-8 h-8 flex items-center justify-center rounded-xl text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
              aria-label="Fermer"
            >
              <span className="w-4 h-4"><XIcon /></span>
            </button>
          </div>

          {/* Success */}
          {submitted ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-5 px-6 py-10">
              <div className="w-20 h-20 rounded-2xl bg-emerald-100 flex items-center justify-center shadow-lg shadow-emerald-500/20">
                <span className="text-4xl">✅</span>
              </div>
              <div className="text-center">
                <p className="text-base font-bold text-gray-900 mb-1">RDV enregistré !</p>
                <p className="text-sm text-gray-400">
                  Le rendez-vous a été créé avec succès.
                </p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">

              {/* ── Prospect header ── */}
              {prospect && (
                <div className="px-6 py-4 bg-gray-50 border-b border-gray-100 shrink-0">
                  <p className="text-base font-bold text-gray-900">{prospectName}</p>
                  {prospectAddress && (
                    <p className="text-sm text-gray-400 mt-0.5">{prospectAddress}</p>
                  )}
                </div>
              )}

              {/* ── Fields ── */}
              <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">

                {/* Jour du RDV */}
                <div>
                  <FieldLabel required>Jour du RDV</FieldLabel>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                          <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
                        </svg>
                      </span>
                      <input
                        type="date"
                        value={form.jourRdv}
                        onChange={set("jourRdv")}
                        className={`${inputCls(!!errors.jourRdv)} pl-10`}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                            <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
                          </svg>
                        </span>
                        <input
                          type="time"
                          value={form.heurDebut}
                          onChange={set("heurDebut")}
                          placeholder="Début"
                          className={`${inputCls()} pl-10`}
                        />
                      </div>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                            <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
                          </svg>
                        </span>
                        <input
                          type="time"
                          value={form.heurFin}
                          onChange={set("heurFin")}
                          placeholder="Fin"
                          className={`${inputCls()} pl-10`}
                        />
                      </div>
                    </div>
                  </div>
                  {errors.jourRdv && <p className="text-xs text-red-500 mt-1">{errors.jourRdv}</p>}
                </div>

                {/* Jour de la prise de RDV */}
                <div>
                  <FieldLabel>Jour de la prise de RDV</FieldLabel>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                        <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
                      </svg>
                    </span>
                    <input
                      type="date"
                      value={form.jourPriseRdv}
                      onChange={set("jourPriseRdv")}
                      className={`${inputCls()} pl-10`}
                    />
                  </div>
                </div>

                {/* OTA */}
                <div>
                  <FieldLabel>OTA (Vendeur)</FieldLabel>
                  <div className="flex items-center gap-2.5 px-3 py-2.5 border border-gray-200 rounded-xl bg-gray-50 cursor-not-allowed">
                    <div className="w-7 h-7 rounded-lg bg-gray-200 flex items-center justify-center shrink-0">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-4 h-4 text-gray-400">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
                      </svg>
                    </div>
                    <span className="flex-1 text-sm text-gray-400 italic">Assignation automatique selon le secteur</span>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 text-gray-300 shrink-0">
                      <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                    </svg>
                  </div>
                  <p className="text-[11px] text-gray-400 mt-1.5 flex items-center gap-1">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3 shrink-0">
                      <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                    </svg>
                    L&apos;OTA sera assigné automatiquement selon le code postal et la disponibilité.
                  </p>
                </div>

                {/* Origine */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-semibold text-gray-800">Origine</label>
                    <span className="text-xs text-gray-400">Requis</span>
                  </div>
                  <OrigineDropdown
                    value={form.origine}
                    onChange={(v) => { setForm((f) => ({ ...f, origine: v })); setErrors((e) => ({ ...e, origine: undefined })); }}
                    error={!!errors.origine}
                  />
                  {errors.origine && <p className="text-xs text-red-500 mt-1">{errors.origine}</p>}
                </div>

                {/* Foire de Libramont */}
                <div>
                  <FieldLabel>Foire de Libramont</FieldLabel>
                  <input
                    type="text"
                    value={form.foireLibramont}
                    onChange={set("foireLibramont")}
                    placeholder='Indiquez "Foire de Libramont" ainsi que le HDA impliqué dans la prise de rendez-vous'
                    className={inputCls()}
                  />
                </div>

                {/* Commentaire */}
                <div>
                  <FieldLabel>Commentaire</FieldLabel>
                  <div className="relative">
                    <textarea
                      rows={4}
                      value={form.commentaire}
                      onChange={set("commentaire")}
                      placeholder="Write a note..."
                      className="w-full px-4 py-3 text-sm border border-gray-200 rounded-xl bg-gray-50/50 hover:border-gray-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all resize-none placeholder:text-gray-300"
                    />
                    <span className="absolute bottom-3 right-3 text-gray-300">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                      </svg>
                    </span>
                  </div>
                </div>

              </div>

              {/* ── Footer ── */}
              <div className="shrink-0 px-6 py-4 border-t border-gray-100 bg-white">
                <button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-sm font-bold py-3 rounded-xl transition-all shadow-md shadow-blue-600/25 hover:shadow-lg hover:shadow-blue-600/30"
                >
                  Enregistrer le RDV
                </button>
              </div>

            </form>
          )}
        </div>
      </div>
    </>
  );
}
