"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import {
  prospects as allProspects,
  computeProspectStats,
  type ProspectStatus,
  type ProspectOrigin,
} from "@/data/prospectsData";

const PAGE_SIZE = 10;

export function useProspects() {
  const [search,         setSearch]         = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string[]>([]);
  const [selectedPays,   setSelectedPays]   = useState<string[]>([]);
  const [selectedOrigin, setSelectedOrigin] = useState<string[]>([]);
  const [dateFrom,       setDateFrom]       = useState("");
  const [dateTo,         setDateTo]         = useState("");
  const [page,           setPage]           = useState(1);

  // ── Derived filter key for reset detection ──────────────────────────────────
  const statusKey = selectedStatus.slice().sort().join("|");
  const paysKey   = selectedPays.slice().sort().join("|");
  const originKey = selectedOrigin.slice().sort().join("|");

  const prevFilters = useRef({ search, statusKey, paysKey, originKey, dateFrom, dateTo });
  useEffect(() => {
    const prev = prevFilters.current;
    if (
      prev.search    !== search    ||
      prev.statusKey !== statusKey ||
      prev.paysKey   !== paysKey   ||
      prev.originKey !== originKey ||
      prev.dateFrom  !== dateFrom  ||
      prev.dateTo    !== dateTo
    ) {
      setPage(1);
      prevFilters.current = { search, statusKey, paysKey, originKey, dateFrom, dateTo };
    }
  }, [search, statusKey, paysKey, originKey, dateFrom, dateTo]);

  // ── hasActiveFilters ────────────────────────────────────────────────────────
  const hasActiveFilters =
    search.trim() !== ""     ||
    selectedStatus.length > 0 ||
    selectedPays.length > 0   ||
    selectedOrigin.length > 0 ||
    dateFrom !== ""           ||
    dateTo   !== "";

  // ── Filtered list ───────────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    return allProspects.filter((p) => {
      const fullName = `${p.firstName} ${p.lastName}`.toLowerCase();

      const matchSearch =
        search.trim() === "" ||
        fullName.includes(search.toLowerCase()) ||
        p.email.toLowerCase().includes(search.toLowerCase()) ||
        p.phone.includes(search);

      const matchStatus =
        selectedStatus.length === 0 ||
        selectedStatus.includes(p.status);

      const matchPays =
        selectedPays.length === 0 ||
        selectedPays.includes(p.country);

      const matchOrigin =
        selectedOrigin.length === 0 ||
        selectedOrigin.includes(p.origin);

      const matchDateFrom =
        dateFrom === "" || p.createdAt >= dateFrom;

      const matchDateTo =
        dateTo === "" || p.createdAt <= dateTo;

      return matchSearch && matchStatus && matchPays && matchOrigin && matchDateFrom && matchDateTo;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, statusKey, paysKey, originKey, dateFrom, dateTo]);

  // ── Pagination ──────────────────────────────────────────────────────────────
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

  // ── Stats (always computed on full list) ────────────────────────────────────
  const stats = useMemo(() => computeProspectStats(allProspects), []);

  // ── Toggle helpers ──────────────────────────────────────────────────────────
  const toggleStatus = (v: string) =>
    setSelectedStatus((prev) =>
      prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v]
    );

  const togglePays = (v: string) =>
    setSelectedPays((prev) =>
      prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v]
    );

  const toggleOrigin = (v: string) =>
    setSelectedOrigin((prev) =>
      prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v]
    );

  const clearFilters = () => {
    setSearch("");
    setSelectedStatus([]);
    setSelectedPays([]);
    setSelectedOrigin([]);
    setDateFrom("");
    setDateTo("");
  };

  return {
    // filter state
    search,         setSearch,
    selectedStatus, toggleStatus,
    selectedPays,   togglePays,
    selectedOrigin, toggleOrigin,
    dateFrom,       setDateFrom,
    dateTo,         setDateTo,
    clearFilters,
    // pagination
    page: safePage, setPage,
    totalPages,
    // data
    filtered,
    paginated,
    stats,
    hasActiveFilters,
  };
}
