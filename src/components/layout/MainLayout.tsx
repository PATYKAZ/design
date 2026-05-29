import Sidebar from "./Sidebar";
import TopBar from "./TopBar";
import { TimelineProvider } from "@/context/TimelineContext";
import { RdvFormProvider } from "@/context/RdvFormContext";
import { ProspectFormProvider } from "@/context/ProspectFormContext";
import NouveauRdvForm from "@/components/rdv/NouveauRdvForm";
import NouveauProspectForm from "@/components/prospects/NouveauProspectForm";

interface Props {
  children: React.ReactNode;
}

export default function MainLayout({ children }: Props) {
  return (
    <ProspectFormProvider>
      <RdvFormProvider>
        <TimelineProvider>
          <div className="flex bg-gray-50 w-full" style={{ height: "100dvh", overflow: "hidden" }}>
            <Sidebar />
            <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
              <TopBar />
              <main className="flex-1 overflow-y-auto p-6 min-h-0">
                {children}
              </main>
            </div>
          </div>
          {/* Slide-over forms — rendered outside the scroll container */}
          <NouveauRdvForm />
          <NouveauProspectForm />
        </TimelineProvider>
      </RdvFormProvider>
    </ProspectFormProvider>
  );
}
