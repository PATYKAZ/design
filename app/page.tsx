import MainLayout from "@/components/layout/MainLayout";
import StatCardsGrid from "@/components/dashboard/StatCardsGrid";
import DashboardCharts from "@/components/dashboard/DashboardCharts";
import TimelineButtons from "@/components/dashboard/TimelineButtons";

export default function DashboardPage() {
  return (
    <MainLayout>
      {/* Greeting row + timeline */}
      <div className="flex items-start justify-between mb-6 gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            Bonjour, Patrick 👋
          </h2>
          <p className="text-sm text-gray-500 mt-0.5">
            Voici l&apos;état de votre réseau — aujourd&apos;hui
          </p>
        </div>
        <div className="flex flex-col items-end gap-1 shrink-0">
          <TimelineButtons />
        </div>
      </div>

      <div className="space-y-4 w-full">
        <StatCardsGrid />
        <DashboardCharts />
      </div>
    </MainLayout>
  );
}
