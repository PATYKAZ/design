"use client";

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Cell, PieChart, Pie, Legend,
} from "recharts";
import { otaAgents, getDateRange, computeDayStats } from "@/data/mockData";
import { useTimelineContext } from "@/context/TimelineContext";
import { useMemo } from "react";

// ─── Palette ──────────────────────────────────────────────────────────────────

const COLORS = {
  confirmed:   "#10b981", // emerald-500
  cancelled:   "#ef4444", // red-500
  unreachable: "#f97316", // orange-500
  postponed:   "#a855f7", // purple-500
};

const STATUS_LABELS: Record<string, string> = {
  confirmed:   "Confirmé",
  cancelled:   "Annulé",
  unreachable: "Injoignable",
  postponed:   "Reporté",
};

const BAR_COLORS = [
  "#10b981","#3b82f6","#a855f7","#f97316","#06b6d4",
  "#f59e0b","#ec4899","#6366f1","#14b8a6","#84cc16",
];

// ─── Tooltip custom ───────────────────────────────────────────────────────────

function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: { name: string; value: number; color: string }[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-xl px-4 py-3 text-sm">
      <p className="font-semibold text-gray-800 mb-1.5">{label}</p>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: p.color }} />
          <span className="text-gray-500">{p.name}</span>
          <span className="font-bold text-gray-900 ml-auto pl-4">{p.value}</span>
        </div>
      ))}
    </div>
  );
}

function PieTooltip({ active, payload }: { active?: boolean; payload?: { name: string; value: number; payload: { fill: string } }[] }) {
  if (!active || !payload?.length) return null;
  const p = payload[0];
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-xl px-4 py-3 text-sm">
      <div className="flex items-center gap-2">
        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: p.payload.fill }} />
        <span className="text-gray-700 font-medium">{p.name}</span>
        <span className="font-bold text-gray-900 ml-auto pl-4">{p.value}</span>
      </div>
    </div>
  );
}

// ─── Section wrapper ──────────────────────────────────────────────────────────

function ChartCard({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col gap-4">
      <div>
        <h3 className="text-sm font-bold text-gray-900">{title}</h3>
        {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function DashboardCharts() {
  const { selected: timeline } = useTimelineContext();

  const agentsData = useMemo(() => {
    const range = getDateRange(timeline);
    return otaAgents.map((a) => {
      const rdvsInRange = range
        ? a.rdvs.filter((r) => r.date >= range.from && r.date <= range.to)
        : a.rdvs;
      const stats = computeDayStats(rdvsInRange);

      const confirmed   = rdvsInRange.filter((r) => r.status === "confirmed").length;
      const cancelled   = rdvsInRange.filter((r) => r.status === "cancelled").length;
      const unreachable = rdvsInRange.filter((r) => r.status === "unreachable").length;
      const postponed   = rdvsInRange.filter((r) => r.status === "postponed").length;

      return { ...a, ...stats, confirmed, cancelled, unreachable, postponed };
    });
  }, [timeline]);

  // ── Chart 1: Top 10 OTA par total RDV ──
  const topOtaData = useMemo(() =>
    [...agentsData]
      .sort((a, b) => b.total - a.total)
      .slice(0, 10)
      .map((a) => ({ name: a.name.split(" ")[0] + " " + (a.name.split(" ")[1]?.[0] ?? "") + ".", total: a.total }))
  , [agentsData]);

  // ── Chart 2: RDV par jour de la semaine ──
  const dayData = useMemo(() => {
    const totals = agentsData.reduce(
      (acc, a) => ({
        lundi:    acc.lundi    + a.lundi,
        mardi:    acc.mardi    + a.mardi,
        mercredi: acc.mercredi + a.mercredi,
        jeudi:    acc.jeudi    + a.jeudi,
        vendredi: acc.vendredi + a.vendredi,
        samedi:   acc.samedi   + a.samedi,
      }),
      { lundi: 0, mardi: 0, mercredi: 0, jeudi: 0, vendredi: 0, samedi: 0 }
    );
    return [
      { jour: "Lun", rdv: totals.lundi },
      { jour: "Mar", rdv: totals.mardi },
      { jour: "Mer", rdv: totals.mercredi },
      { jour: "Jeu", rdv: totals.jeudi },
      { jour: "Ven", rdv: totals.vendredi },
      { jour: "Sam", rdv: totals.samedi },
    ];
  }, [agentsData]);

  // ── Chart 3: Répartition par statut (donut) ──
  const statusData = useMemo(() => {
    const totals = agentsData.reduce(
      (acc, a) => ({
        confirmed:   acc.confirmed   + a.confirmed,
        cancelled:   acc.cancelled   + a.cancelled,
        unreachable: acc.unreachable + a.unreachable,
        postponed:   acc.postponed   + a.postponed,
      }),
      { confirmed: 0, cancelled: 0, unreachable: 0, postponed: 0 }
    );
    return Object.entries(totals).map(([key, value]) => ({
      name: STATUS_LABELS[key],
      value,
      fill: COLORS[key as keyof typeof COLORS],
    }));
  }, [agentsData]);

  // ── Chart 4: Top agences ──
  const agenceData = useMemo(() => {
    const map: Record<string, number> = {};
    agentsData.forEach((a) => {
      map[a.agence] = (map[a.agence] ?? 0) + a.total;
    });
    return Object.entries(map)
      .map(([agence, total]) => ({ agence, total }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 8);
  }, [agentsData]);

  return (
    <div className="grid grid-cols-2 gap-4">

      {/* ── Chart 1: Top OTA ── */}
      <ChartCard title="Top 10 OTA" subtitle="Classement par nombre de RDV">
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={topOtaData} layout="vertical" margin={{ left: 8, right: 24, top: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f3f4f6" />
            <XAxis type="number" tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: "#374151" }} axisLine={false} tickLine={false} width={80} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: "#f9fafb" }} />
            <Bar dataKey="total" name="RDV" radius={[0, 6, 6, 0]} maxBarSize={20}>
              {topOtaData.map((_, i) => (
                <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* ── Chart 2: RDV par jour ── */}
      <ChartCard title="RDV par jour de la semaine" subtitle="Distribution hebdomadaire">
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={dayData} margin={{ left: 0, right: 8, top: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
            <XAxis dataKey="jour" tick={{ fontSize: 12, fill: "#6b7280" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: "#f9fafb" }} />
            <Bar dataKey="rdv" name="RDV" radius={[6, 6, 0, 0]} maxBarSize={40}>
              {dayData.map((_, i) => (
                <Cell key={i} fill={i === 2 ? "#10b981" : "#3b82f6"} opacity={i === 2 ? 1 : 0.7} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* ── Chart 3: Répartition statuts ── */}
      <ChartCard title="Répartition par statut" subtitle="Tous les RDV de la période">
        <div className="flex items-center gap-4">
          <ResponsiveContainer width="55%" height={240}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={95}
                paddingAngle={3}
                dataKey="value"
              >
                {statusData.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip content={<PieTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex-1 space-y-2.5">
            {statusData.map((s) => {
              const total = statusData.reduce((a, b) => a + b.value, 0);
              const pct = total > 0 ? Math.round((s.value / total) * 100) : 0;
              return (
                <div key={s.name}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: s.fill }} />
                      <span className="text-xs text-gray-600">{s.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-gray-900">{s.value}</span>
                      <span className="text-[10px] text-gray-400">{pct}%</span>
                    </div>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: s.fill }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </ChartCard>

      {/* ── Chart 4: Top agences ── */}
      <ChartCard title="Top agences" subtitle="Classement par volume de RDV">
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={agenceData} layout="vertical" margin={{ left: 8, right: 24, top: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f3f4f6" />
            <XAxis type="number" tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="agence" tick={{ fontSize: 11, fill: "#374151" }} axisLine={false} tickLine={false} width={110} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: "#f9fafb" }} />
            <Bar dataKey="total" name="RDV" radius={[0, 6, 6, 0]} maxBarSize={18}>
              {agenceData.map((_, i) => (
                <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

    </div>
  );
}
