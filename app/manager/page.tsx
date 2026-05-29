import MainLayout from "@/components/layout/MainLayout";
import ManagerPage from "@/components/manager/ManagerPage";
import { leadSources } from "@/data/prospectsData";

// Manager = toutes les sources SAUF Call Maroc
const MANAGER_SOURCES = leadSources.filter((s) => s !== "Call Maroc");

export default function Manager() {
  return (
    <MainLayout>
      <ManagerPage allowedSources={MANAGER_SOURCES} pageTitle="Manager" />
    </MainLayout>
  );
}
