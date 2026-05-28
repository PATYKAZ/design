"use client";

import { useEffect } from "react";
import { type LogEntry } from "@/data/prospectsData";

interface Props {
  open: boolean;
  onClose: () => void;
  logs: LogEntry[];
}

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function EditIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );
}

function PlusCircleIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="16" />
      <line x1="8" y1="12" x2="16" y2="12" />
    </svg>
  );
}

export default function LogsModal({ open, onClose, logs }: Props) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    if (open) window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/40 backdrop-blur-[3px] z-40" onClick={onClose} />

      <div className="fixed inset-0 z-50 flex justify-end">
        <div className="bg-white shadow-2xl w-full max-w-2xl flex flex-col h-full overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-1 h-4 rounded-full bg-emerald-500" />
              <h2 className="text-sm font-bold text-gray-900">Historique des logs</h2>
              <span className="text-xs font-bold bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                {logs.length}
              </span>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-xl text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
              aria-label="Fermer"
            >
              <XIcon />
            </button>
          </div>

          {/* Timeline */}
          <div className="flex-1 overflow-y-auto px-6 py-5">
            {logs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gray-100 flex items-center justify-center text-2xl">📋</div>
                <p className="text-sm text-gray-400">Aucun log disponible.</p>
              </div>
            ) : (
              <div className="relative">
                {/* Vertical line */}
                <div className="absolute left-4 top-0 bottom-0 w-px bg-gray-100" />

                <div className="space-y-5">
                  {logs.map((log) => {
                    const isModif = log.type === "modification";
                    return (
                      <div key={log.id} className="flex gap-4 relative">
                        {/* Dot */}
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 z-10 ${
                          isModif
                            ? "bg-blue-100 text-blue-600"
                            : "bg-emerald-100 text-emerald-600"
                        }`}>
                          {isModif ? <EditIcon /> : <PlusCircleIcon />}
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0 pb-1">
                          <div className="flex items-center gap-2 mb-2 flex-wrap">
                            <span className={`text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full ${
                              isModif
                                ? "bg-blue-50 text-blue-700 border border-blue-200"
                                : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            }`}>
                              {isModif ? "Modification" : "Création"}
                            </span>
                            <span className="text-xs text-gray-400">{log.date}</span>
                            <span className="text-xs text-gray-400">par</span>
                            <span className="text-xs font-semibold text-gray-700">{log.author}</span>
                          </div>

                          <div className="bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 space-y-1.5">
                            {Object.entries(log.fields).map(([key, value]) => (
                              <div key={key} className="flex items-start gap-2">
                                <span className="text-xs font-semibold text-gray-400 min-w-[100px] shrink-0">{key}</span>
                                <span className="text-xs text-gray-700">{value || <span className="text-gray-300 italic">—</span>}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
