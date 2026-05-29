import MainLayout from "@/components/layout/MainLayout";
import ManagerPage from "@/components/manager/ManagerPage";

// Manager Maroc = uniquement la source Call Maroc
export default function ManagerMaroc() {
  return (
    <MainLayout>
      <ManagerPage allowedSources={["Call Maroc"]} pageTitle="Manager Maroc" />
    </MainLayout>
  );
}
