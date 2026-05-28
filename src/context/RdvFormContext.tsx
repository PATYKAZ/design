"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

export interface RdvProspect {
  name: string;
  address: string;
}

interface RdvFormContextType {
  isOpen: boolean;
  prospect: RdvProspect | null;
  open: (prospect?: RdvProspect) => void;
  close: () => void;
}

const RdvFormContext = createContext<RdvFormContextType | null>(null);

export function RdvFormProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [prospect, setProspect] = useState<RdvProspect | null>(null);

  const open = (p?: RdvProspect) => {
    setProspect(p ?? null);
    setIsOpen(true);
  };

  const close = () => {
    setIsOpen(false);
    setProspect(null);
  };

  return (
    <RdvFormContext.Provider value={{ isOpen, prospect, open, close }}>
      {children}
    </RdvFormContext.Provider>
  );
}

export function useRdvForm() {
  const ctx = useContext(RdvFormContext);
  if (!ctx) throw new Error("useRdvForm must be used inside RdvFormProvider");
  return ctx;
}
