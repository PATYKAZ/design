"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { Prospect } from "@/data/prospectsData";

interface ProspectFormContextType {
  isOpen: boolean;
  editProspect: Prospect | null;
  open: (prospect?: Prospect) => void;
  close: () => void;
}

const ProspectFormContext = createContext<ProspectFormContextType | null>(null);

export function ProspectFormProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [editProspect, setEditProspect] = useState<Prospect | null>(null);

  const open = (prospect?: Prospect) => {
    setEditProspect(prospect ?? null);
    setIsOpen(true);
  };

  const close = () => {
    setIsOpen(false);
    setEditProspect(null);
  };

  return (
    <ProspectFormContext.Provider value={{ isOpen, editProspect, open, close }}>
      {children}
    </ProspectFormContext.Provider>
  );
}

export function useProspectForm() {
  const ctx = useContext(ProspectFormContext);
  if (!ctx) throw new Error("useProspectForm must be used inside ProspectFormProvider");
  return ctx;
}
