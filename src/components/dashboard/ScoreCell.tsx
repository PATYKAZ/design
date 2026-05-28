// Replaces DotBadge — a modern pill with gradient fill based on value intensity

interface Props {
  value: number;
  max?: number;   // used to compute relative fill width
  isTotal?: boolean;
}

type Level = "zero" | "low" | "mid" | "high" | "top";

function getLevel(value: number, max: number): Level {
  if (value === 0)              return "zero";
  const pct = value / max;
  if (pct < 0.15)               return "low";
  if (pct < 0.35)               return "mid";
  if (pct < 0.65)               return "high";
  return "top";
}

const STYLES: Record<Level, { pill: string; text: string; bar: string }> = {
  zero: {
    pill: "bg-gray-100 border border-gray-200",
    text: "text-gray-400",
    bar:  "bg-gray-300",
  },
  low: {
    pill: "bg-sky-50 border border-sky-200",
    text: "text-sky-600",
    bar:  "bg-gradient-to-r from-sky-300 to-sky-400",
  },
  mid: {
    pill: "bg-violet-50 border border-violet-200",
    text: "text-violet-600",
    bar:  "bg-gradient-to-r from-violet-400 to-purple-400",
  },
  high: {
    pill: "bg-emerald-50 border border-emerald-200",
    text: "text-emerald-700",
    bar:  "bg-gradient-to-r from-emerald-400 to-teal-400",
  },
  top: {
    pill: "bg-emerald-100 border border-emerald-300",
    text: "text-emerald-800",
    bar:  "bg-gradient-to-r from-emerald-500 to-teal-500",
  },
};

export default function ScoreCell({ value, max = 30, isTotal = false }: Props) {
  const level  = getLevel(value, max);
  const styles = STYLES[level];
  const pct    = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;

  if (isTotal) {
    return (
      <span className="text-sm font-bold text-gray-800 tabular-nums">{value}</span>
    );
  }

  return (
    <div className={`inline-flex flex-col gap-0.5 rounded-lg px-2.5 py-1.5 min-w-[52px] ${styles.pill}`}>
      {/* Value */}
      <span className={`text-sm font-bold tabular-nums leading-none ${styles.text}`}>
        {value}
      </span>
      {/* Mini progress bar */}
      <div className="w-full h-1 rounded-full bg-black/5 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${styles.bar}`}
          style={{ width: value === 0 ? "0%" : `${Math.max(8, pct)}%` }}
        />
      </div>
    </div>
  );
}
