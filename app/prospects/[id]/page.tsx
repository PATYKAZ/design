import MainLayout from "@/components/layout/MainLayout";
import ProspectDetail from "@/components/prospects/ProspectDetail";
import { prospects } from "@/data/prospectsData";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function ProspectDetailsPage({ params }: Props) {
  const { id } = await params;
  const prospect = prospects.find((p) => p.id === id) ?? null;

  return (
    <MainLayout>
      <ProspectDetail prospect={prospect} />
    </MainLayout>
  );
}
