import { lazy, Suspense, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  registerScreen,
  trackScreenImport,
  updateScreen,
} from "@/lib/loadingMonitor";
import StageCanvas from "@/components/stage/StageCanvas";
import PresentationStandby from "@/components/stage/PresentationStandby";
import { preloadEssentialScreens } from "@/lib/preloadEssentialScreens";

registerScreen(
  "stage-presentation",
  "Componentes do Telão",
  "pending",
  "Carrega em modo de preparação sem mostrar a apresentação.",
);
const StagePresentation = lazy(() =>
  trackScreenImport(
    "stage-presentation",
    "Telão · componentes da apresentação",
    () => import("@/components/stage/StagePresentation"),
  ),
);

export const Route = createFileRoute("/stage")({
  component: StageRoute,
  head: () => ({
    meta: [
      { title: "IlhAtiva · Telão" },
      { name: "description", content: "Palco visual da apresentação IlhAtiva." },
    ],
  }),
});

function StageStandby() {
  return (
    <StageCanvas>
      <PresentationStandby />
    </StageCanvas>
  );
}

function StageRoute() {
  useEffect(() => {
    updateScreen("application", "Aplicativo", "loaded", "Interface principal iniciada.");
    updateScreen(
      "stage",
      "Telão · preparação",
      "loaded",
      "Tela de espera e abertura da apresentação preparadas.",
    );

    void Promise.allSettled([
      preloadEssentialScreens({ includeStage: false }),
      document.fonts?.ready ?? Promise.resolve(),
    ]);
    return undefined;
  }, []);

  return (
    <div className="fixed inset-0 z-10">
      <Suspense fallback={<StageStandby />}>
        <StagePresentation />
      </Suspense>
    </div>
  );
}
