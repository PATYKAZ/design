"use client";

import { useState } from "react";
import { timelineOptions } from "@/data/mockData";

export function useTimeline() {
  const [selected, setSelected] = useState<string>("");
  const [open, setOpen]         = useState(false);

  const choose = (value: string) => {
    setSelected(value);
    setOpen(false);
  };

  return {
    options: timelineOptions,
    selected,
    open,
    setOpen,
    choose,
  };
}
