"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { otaAgents, getDateRange, computeDayStats, type DayStats } from "@/data/mockData";

const PAGE_SIZE = 10;

export function useOtaTable(
  timeline: string,
  selectedAgences: string[],
  selectedPays: string[]
) {
  const [search, setSearch] = useState("");
  const [page, setPage]     = useState(1);

  const agencesKey = selectedAgences.slice().sort().join("|");
  const paysKey    = selectedPays.slice().sort().join("|");

  // Reset page on any filter change
  const prevFilters = useRef({ timeline, agencesKey, paysKey, search });
  useEffect(() => {
    const prev = prevFilters.current;
    if (
      prev.timeline   !== timeline   ||
      prev.agencesKey !== agencesKey ||
      prev.paysKey    !== paysKey    ||
      prev.search     !== search
    ) {
      setPage(1);
      prevFilters.current = { timeline, agencesKey, paysKey, search };
    }
  }, [timeline, agencesKey, paysKey, search]);

  // Compute stats for each agent based on real date filtering
  const agentsForPeriod = useMemo(() => {
    const range = getDateRange(timeline); // null = All (no date filter)

    return otaAgents.map((a) => {
      const rdvsInRange = range
        ? a.rdvs.filter((r) => r.date >= range.from && r.date <= range.to)
        : a.rdvs; // "All" = every RDV

      const stats: DayStats = computeDayStats(rdvsInRange);
      return { ...a, ...stats };
    });
  }, [timeline]);

  // "All" = paginated; any other timeline = single page
  const hasActiveFilters =
    timeline !== "All"       ||
    search.trim() !== ""     ||
    selectedAgences.length > 0 ||
    selectedPays.length > 0;

  // Filter by search + agence + pays
  const filtered = useMemo(() => {
    return agentsForPeriod.filter((a) => {
      const matchSearch =
        search.trim() === "" ||
        a.name.toLowerCase().includes(search.toLowerCase()) ||
        a.agence.toLowerCase().includes(search.toLowerCase());

      const matchAgence =
        selectedAgences.length === 0 || selectedAgences.includes(a.agence);

      const matchPays =
        selectedPays.length === 0 || selectedPays.includes(a.pays);

      return matchSearch && matchAgence && matchPays;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [agentsForPeriod, search, agencesKey, paysKey]);

  // Totals
  const totals = useMemo<DayStats>(
    () =>
      filtered.reduce(
        (acc, a) => ({
          total:    acc.total    + a.total,
          lundi:    acc.lundi    + a.lundi,
          mardi:    acc.mardi    + a.mardi,
          mercredi: acc.mercredi + a.mercredi,
          jeudi:    acc.jeudi    + a.jeudi,
          vendredi: acc.vendredi + a.vendredi,
          samedi:   acc.samedi   + a.samedi,
        }),
        { total: 0, lundi: 0, mardi: 0, mercredi: 0, jeudi: 0, vendredi: 0, samedi: 0 }
      ),
    [filtered]
  );

  const totalPages = hasActiveFilters
    ? 1
    : Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));

  const safePage = Math.min(page, totalPages);

  const paginated = useMemo(
    () =>
      hasActiveFilters
        ? filtered
        : filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [filtered, safePage, hasActiveFilters]
  );

  const allZero = useMemo(
    () => agentsForPeriod.every((a) => a.total === 0),
    [agentsForPeriod]
  );

  return {
    search, setSearch,
    page: safePage, setPage,
    totalPages,
    paginated,
    totals,
    filtered,
    allZero,
    hasActiveFilters,
  };
}
