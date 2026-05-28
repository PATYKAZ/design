"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { timelineOptions } from "@/data/mockData";

interface TimelineContextType {
  selected: string;
  setSelected: (v: string) => void;
  options: string[];
}

const TimelineContext = createContext<TimelineContextType | null>(null);

export function TimelineProvider({ children }: { children: ReactNode }) {
  const [selected, setSelected] = useState<string>("All");

  return (
    <TimelineContext.Provider value={{ selected, setSelected, options: timelineOptions }}>
      {children}
    </TimelineContext.Provider>
  );
}

export function useTimelineContext() {
  const ctx = useContext(TimelineContext);
  if (!ctx) throw new Error("useTimelineContext must be used inside TimelineProvider");
  return ctx;
}
