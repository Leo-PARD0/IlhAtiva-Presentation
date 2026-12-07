import { lazy, Suspense, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import LoadingDashboard from "@/components/controller/LoadingDashboard";
import { actions, usePresentation } from "@/lib/presentationStore";
import useOpenFreeMapStatus from "@/hooks/useOpenFreeMapStatus";
import {
  registerScreen,
  trackScreenImport,
  updateScreen,
} from "@/lib/loadingMonitor";

registerScreen(
  "controller-workspace",
  "Painel de controle",
  "pending",
  "Carrega após iniciar a apresentação.",
);
const ControllerWorkspace = lazy(() =>
  trackScreenImport(
    "controller-workspace",
    "Painel de controle",
    () => import("@/components/controller/ControllerWorkspace"),
  ),
);

export const Route = createFileRoute("/controller")({
  component: ControllerRoute,
  head: () => ({
    meta: [
      { title: "IlhAtiva · Controle" },
      { name: "description", content: "Soundboard do apresentador da palestra IlhAtiva." },
    ],
  }),
});

function ControllerRoute() {
  const state = usePresentation();
  const mapStatus = useOpenFreeMapStatus();

  useEffect(() => {
    updateScreen("application", "Aplicativo", "loaded", "Interface principal iniciada.");
    updateScreen("controller", "Controle", "loaded", "Controle pronto.");
  }, []);

  if (!state.presentationStartedAt) {
    return (
      <LoadingDashboard
        mapStatus={mapStatus}
        onStart={actions.startPresentation}
      />
    );
  }

  return (
    <Suspense fallback={<LoadingDashboard mapStatus={mapStatus} />}>
      <ControllerWorkspace mapStatus={mapStatus} />
    </Suspense>
  );
}
