"use client";

import { useState, useEffect, useRef } from "react";
import { useProspectForm } from "@/context/ProspectFormContext";
import { XIcon } from "@/components/icons/Icons";
import { agenceList } from "@/data/mockData";
import {
  prospectStatuses,
  leadSources,
  STATUS_LABELS,
  STATUS_COLORS,
  type ProspectStatus,
} from "@/data/prospectsData";

// ─── Constants ────────────────────────────────────────────────────────────────

const COUNTRY_OPTIONS = [
  { value: "France",     label: "France",     flag: "🇫🇷" },
  { value: "Belgique",   label: "Belgique",   flag: "🇧🇪" },
  { value: "Luxembourg", label: "Luxembourg", flag: "🇱🇺" },
  { value: "Suisse",     label: "Suisse",     flag: "🇨🇭" },
  { value: "Italie",     label: "Italie",     flag: "🇮🇹" },
];

const ROOF_STATES = ["Excellent", "Bon", "Moyen", "Mauvais"] as const;
const LANGUAGE_OPTIONS = ["Anglais", "Français", "Italien", "Autre"] as const;

const ROOF_COLORS: Record<string, string> = {
  Excellent: "border-emerald-400 bg-emerald-50 text-emerald-700",
  Bon:       "border-blue-400 bg-blue-50 text-blue-700",
  Moyen:     "border-amber-400 bg-amber-50 text-amber-700",
  Mauvais:   "border-red-400 bg-red-50 text-red-700",
};

// ─── Types ────────────────────────────────────────────────────────────────────

interface FormData {
  firstName:    string;
  lastName:     string;
  email:        string;
  phone:        string;
  country:      string;
  streetNumber: string;
  address:      string;
  postalCode:   string;
  city:         string;
  dob:          string;
  roofState:    (typeof ROOF_STATES)[number] | "";
  origin:       string;
  agence:       string;
  language:     (typeof LANGUAGE_OPTIONS)[number] | "";
  notes:        string;
  status:       ProspectStatus;
}

const EMPTY: FormData = {
  firstName:    "",
  lastName:     "",
  email:        "",
  phone:        "",
  country:      "France",
  streetNumber: "",
  address:      "",
  postalCode:   "",
  city:         "",
  dob:          "",
  roofState:    "",
  origin:       "",
  agence:       "",
  language:     "Français",
  notes:        "",
  status:       "nouveau",
};

// ─── Sub-components ───────────────────────────────────────────────────────────

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <div className="w-0.5 h-4 rounded-full bg-emerald-500" />
      <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-widest">{children}</p>
    </div>
  );
}

function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
      {children}
      {required && <span className="text-red-400 ml-0.5">*</span>}
    </label>
  );
}

function inputCls(error?: string) {
  return `w-full px-3 py-2.5 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all placeholder:text-gray-300 ${
    error ? "border-red-300 bg-red-50/50" : "border-gray-200 bg-white hover:border-gray-300"
  }`;
}

function selectCls() {
  return "w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl bg-white hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all";
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function NouveauProspectForm() {
  const { isOpen, editProspect, close } = useProspectForm();
  const isEdit = !!editProspect;

  const [form, setForm]   = useState<FormData>(EMPTY);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});
  const firstInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      if (editProspect) {
        // Pre-fill from existing prospect
        setForm({
          firstName:    editProspect.firstName,
          lastName:     editProspect.lastName,
          email:        editProspect.email,
          phone:        editProspect.phone,
          country:      editProspect.country,
          streetNumber: editProspect.streetNumber ?? "",
          address:      editProspect.address ?? "",
          postalCode:   editProspect.postalCode,
          city:         editProspect.city,
          dob:          "",
          roofState:    (editProspect.roofState as (typeof ROOF_STATES)[number]) ?? "",
          origin:       editProspect.origin ?? "",
          agence:       editProspect.agence ?? "",
          language:     "Français",
          notes:        "",
          status:       editProspect.status,
        });
      } else {
        setForm(EMPTY);
      }
      setSubmitted(false);
      setErrors({});
      setTimeout(() => firstInputRef.current?.focus(), 100);
    }
  }, [isOpen, editProspect]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [close]);

  const set =
    (key: keyof FormData) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      setForm((f) => ({ ...f, [key]: e.target.value }));
      setErrors((err) => ({ ...err, [key]: undefined }));
    };

  const validate = (): boolean => {
    const e: Partial<Record<keyof FormData, string>> = {};
    if (!form.firstName.trim()) e.firstName = "Champ requis";
    if (!form.lastName.trim())  e.lastName  = "Champ requis";
    if (!form.email.trim())     e.email     = "Champ requis";
    if (!form.phone.trim())     e.phone     = "Champ requis";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    if (isEdit) {
      console.log("Modifier prospect:", { id: editProspect?.id, ...form });
    } else {
      console.log("Nouveau prospect:", form);
    }
    setSubmitted(true);
    setTimeout(() => {
      close();
      setForm(EMPTY);
      setSubmitted(false);
    }, 1800);
  };

  const handleReset = () => {
    if (isEdit && editProspect) {
      setForm({
        firstName:    editProspect.firstName,
        lastName:     editProspect.lastName,
        email:        editProspect.email,
        phone:        editProspect.phone,
        country:      editProspect.country,
        streetNumber: editProspect.streetNumber ?? "",
        address:      editProspect.address ?? "",
        postalCode:   editProspect.postalCode,
        city:         editProspect.city,
        dob:          "",
        roofState:    (editProspect.roofState as (typeof ROOF_STATES)[number]) ?? "",
        origin:       editProspect.origin ?? "",
        agence:       editProspect.agence ?? "",
        language:     "Français",
        notes:        "",
        status:       editProspect.status,
      });
    } else {
      setForm(EMPTY);
    }
    setErrors({});
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[3px] z-40 transition-opacity"
        onClick={close}
        aria-hidden="true"
      />

      {/* Slide-over panel */}
      <aside
        className="fixed top-0 right-0 h-full w-full max-w-lg bg-white shadow-2xl z-50 flex flex-col"
        role="dialog"
        aria-modal="true"
        aria-label="Nouveau prospect"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 shrink-0 bg-white">
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shadow-md ${isEdit ? "bg-blue-600 shadow-blue-600/30" : "bg-emerald-500 shadow-emerald-500/30"}`}>
              <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-4.5 h-4.5">
                {isEdit ? (
                  <>
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                  </>
                ) : (
                  <>
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <line x1="19" y1="8" x2="19" y2="14" />
                    <line x1="22" y1="11" x2="16" y2="11" />
                  </>
                )}
              </svg>
            </div>
            <div>
              <h2 className="text-sm font-bold text-gray-900">
                {isEdit ? `Modifier — ${editProspect?.firstName} ${editProspect?.lastName}` : "Nouveau prospect"}
              </h2>
              <p className="text-[11px] text-gray-400 mt-0.5">
                {isEdit ? "Modifiez les informations du prospect" : "Remplissez les informations du prospect"}
              </p>
            </div>
          </div>
          <button
            onClick={close}
            className="w-8 h-8 flex items-center justify-center rounded-xl text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
            aria-label="Fermer"
          >
            <span className="w-4 h-4"><XIcon /></span>
          </button>
        </div>

        {/* Success state */}
        {submitted ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-5 px-6">
            <div className={`w-20 h-20 rounded-2xl flex items-center justify-center shadow-lg ${isEdit ? "bg-blue-100 shadow-blue-500/20" : "bg-emerald-100 shadow-emerald-500/20"}`}>
              <span className="text-4xl">{isEdit ? "✏️" : "✅"}</span>
            </div>
            <div className="text-center">
              <p className="text-base font-bold text-gray-900 mb-1">
                {isEdit ? "Prospect mis à jour !" : "Prospect enregistré !"}
              </p>
              <p className="text-sm text-gray-400">
                <span className="font-semibold text-gray-700">{form.firstName} {form.lastName}</span>
                {isEdit ? " a été modifié avec succès." : " a été créé avec succès."}
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
            <div className="px-6 py-5 space-y-6">

              {/* ── Pays ── */}
              <div>
                <SectionTitle>Pays</SectionTitle>
                <div className="grid grid-cols-3 gap-2">
                  {COUNTRY_OPTIONS.map((country) => (
                    <button
                      key={country.value}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, country: country.value }))}
                      className={`rounded-xl border px-3 py-2.5 text-sm font-medium transition-all ${
                        form.country === country.value
                          ? "border-emerald-500 bg-emerald-50 text-emerald-700 shadow-sm shadow-emerald-500/10"
                          : "border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:bg-gray-50"
                      }`}
                    >
                      <span className="mr-1.5 text-base">{country.flag}</span>
                      {country.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="h-px bg-gradient-to-r from-transparent via-gray-100 to-transparent" />

              {/* ── Identité ── */}
              <div>
                <SectionTitle>Identité</SectionTitle>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <FieldLabel required>Prénom</FieldLabel>
                    <input
                      ref={firstInputRef}
                      type="text"
                      placeholder="Jean"
                      value={form.firstName}
                      onChange={set("firstName")}
                      className={inputCls(errors.firstName)}
                    />
                    {errors.firstName && <p className="text-xs text-red-500 mt-1">{errors.firstName}</p>}
                  </div>
                  <div>
                    <FieldLabel required>Nom</FieldLabel>
                    <input
                      type="text"
                      placeholder="Dupont"
                      value={form.lastName}
                      onChange={set("lastName")}
                      className={inputCls(errors.lastName)}
                    />
                    {errors.lastName && <p className="text-xs text-red-500 mt-1">{errors.lastName}</p>}
                  </div>
                </div>
                <div className="mt-3">
                  <FieldLabel>Date de naissance</FieldLabel>
                  <input
                    type="text"
                    placeholder="JJ / MM / AAAA"
                    value={form.dob}
                    onChange={set("dob")}
                    className={inputCls()}
                  />
                </div>
              </div>

              <div className="h-px bg-gradient-to-r from-transparent via-gray-100 to-transparent" />

              {/* ── Adresse ── */}
              <div>
                <SectionTitle>Adresse</SectionTitle>
                <div className="grid grid-cols-4 gap-3 mb-3">
                  <div className="col-span-1">
                    <FieldLabel>N°</FieldLabel>
                    <input
                      type="text"
                      placeholder="12"
                      value={form.streetNumber}
                      onChange={set("streetNumber")}
                      className={inputCls()}
                    />
                  </div>
                  <div className="col-span-3">
                    <FieldLabel>Rue</FieldLabel>
                    <input
                      type="text"
                      placeholder="Rue de la Paix"
                      value={form.address}
                      onChange={set("address")}
                      className={inputCls()}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <FieldLabel>Code postal</FieldLabel>
                    <input
                      type="text"
                      placeholder="75001"
                      value={form.postalCode}
                      onChange={set("postalCode")}
                      className={inputCls()}
                    />
                  </div>
                  <div>
                    <FieldLabel>Ville</FieldLabel>
                    <input
                      type="text"
                      placeholder="Paris"
                      value={form.city}
                      onChange={set("city")}
                      className={inputCls()}
                    />
                  </div>
                </div>
              </div>

              <div className="h-px bg-gradient-to-r from-transparent via-gray-100 to-transparent" />

              {/* ── Contact ── */}
              <div>
                <SectionTitle>Contact</SectionTitle>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <FieldLabel required>Téléphone</FieldLabel>
                    <input
                      type="tel"
                      placeholder="+33 6 00 00 00 00"
                      value={form.phone}
                      onChange={set("phone")}
                      className={inputCls(errors.phone)}
                    />
                    {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone}</p>}
                  </div>
                  <div>
                    <FieldLabel required>Email</FieldLabel>
                    <input
                      type="email"
                      placeholder="jean.dupont@email.com"
                      value={form.email}
                      onChange={set("email")}
                      className={inputCls(errors.email)}
                    />
                    {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
                  </div>
                </div>
              </div>

              <div className="h-px bg-gradient-to-r from-transparent via-gray-100 to-transparent" />

              {/* ── État toiture ── */}
              <div>
                <SectionTitle>État toiture</SectionTitle>
                <div className="grid grid-cols-4 gap-2">
                  {ROOF_STATES.map((state) => (
                    <button
                      key={state}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, roofState: state }))}
                      className={`rounded-xl border px-3 py-2.5 text-sm font-medium transition-all text-center ${
                        form.roofState === state
                          ? ROOF_COLORS[state]
                          : "border-gray-200 bg-white text-gray-500 hover:border-gray-300 hover:bg-gray-50"
                      }`}
                    >
                      {state}
                    </button>
                  ))}
                </div>
              </div>

              <div className="h-px bg-gradient-to-r from-transparent via-gray-100 to-transparent" />

              {/* ── Qualification ── */}
              <div>
                <SectionTitle>Qualification</SectionTitle>

                {/* Origine = Lead source */}
                <div className="mb-3">
                  <FieldLabel>Origine</FieldLabel>
                  <select value={form.origin} onChange={set("origin")} className={selectCls()}>
                    <option value="">Choisissez une source</option>
                    {leadSources.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                {/* Langue */}
                <div>
                  <FieldLabel>Langue prospect</FieldLabel>
                  <div className="grid grid-cols-4 gap-2">
                    {LANGUAGE_OPTIONS.map((language) => (
                      <button
                        key={language}
                        type="button"
                        onClick={() => setForm((f) => ({ ...f, language }))}
                        className={`rounded-xl border px-2 py-2.5 text-xs font-medium transition-all text-center ${
                          form.language === language
                            ? "border-blue-500 bg-blue-50 text-blue-700 shadow-sm shadow-blue-500/10"
                            : "border-gray-200 bg-white text-gray-500 hover:border-gray-300 hover:bg-gray-50"
                        }`}
                      >
                        {language}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="h-px bg-gradient-to-r from-transparent via-gray-100 to-transparent" />

              {/* ── Statut ── */}
              <div>
                <SectionTitle>Statut</SectionTitle>
                <div className="flex flex-wrap gap-2">
                  {prospectStatuses.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, status: s }))}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                        form.status === s
                          ? STATUS_COLORS[s] + " border-transparent shadow-sm"
                          : "bg-white text-gray-500 border-gray-200 hover:bg-gray-50 hover:border-gray-300"
                      }`}
                    >
                      {STATUS_LABELS[s]}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <FieldLabel>Notes</FieldLabel>
                <textarea
                  rows={3}
                  placeholder="Informations complémentaires..."
                  value={form.notes}
                  onChange={set("notes")}
                  className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all resize-none placeholder:text-gray-300"
                />
              </div>
            </div>

            {/* Footer */}
            <div className="sticky bottom-0 bg-white/95 backdrop-blur-sm border-t border-gray-100 px-6 py-4 flex items-center gap-2.5">
              <button
                type="submit"
                className={`flex-1 text-white text-sm font-bold py-2.5 rounded-xl transition-all shadow-md hover:shadow-lg active:scale-[0.98] ${
                  isEdit
                    ? "bg-blue-600 hover:bg-blue-700 shadow-blue-600/25 hover:shadow-blue-600/30"
                    : "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/25 hover:shadow-emerald-600/30"
                }`}
              >
                {isEdit ? "Enregistrer les modifications" : "Enregistrer le prospect"}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="px-4 py-2.5 text-sm text-gray-500 border border-gray-200 rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all"
              >
                Réinitialiser
              </button>
              <button
                type="button"
                onClick={close}
                className="px-4 py-2.5 text-sm text-gray-500 border border-gray-200 rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all"
              >
                Annuler
              </button>
            </div>
          </form>
        )}
      </aside>
    </>
  );
}
