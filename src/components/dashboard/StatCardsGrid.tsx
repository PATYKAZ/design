import { statCards, todayStats, type RdvStatus } from "@/data/mockData";
import StatCard from "./StatCard";

// Map each card status to its computed today value
const todayValueMap: Record<RdvStatus | "encoded", number> = {
  encoded:     todayStats.encoded,
  confirmed:   todayStats.confirmed,
  cancelled:   todayStats.cancelled,
  unreachable: todayStats.unreachable,
  postponed:   todayStats.postponed,
};

export default function StatCardsGrid() {
  return (
    <div className="grid grid-cols-5 gap-3">
      {statCards.map((card) => (
        <StatCard
          key={card.status}
          card={card}
          value={todayValueMap[card.status]}
        />
      ))}
    </div>
  );
}
