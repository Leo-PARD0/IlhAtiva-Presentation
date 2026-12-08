import { lazy, Suspense, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { registerScreen, trackScreenImport, updateScreen } from "@/lib/loadingMonitor";
import StageCanvas from "@/components/stage/StageCanvas";
import PresentationStandby from "@/components/stage/PresentationStandby";
import { preloadEssentialScreens } from "@/lib/preloadEssentialScreens";

registerScreen(
  "stage-test",
  "Modo de teste do telão",
  "pending",
  "Carrega os componentes do telão e dos controles de teste.",
);
const StagePresentation = lazy(() =>
  trackScreenImport(
    "stage-test",
    "Telão · modo de teste",
    () => import("@/components/stage/StagePresentation"),
  ),
);

export const Route = createFileRoute("/test")({
  component: TestRoute,
  head: () => ({
    meta: [
      { title: "IlhAtiva · Teste do telão" },
      { name: "description", content: "Modo de teste do telão da apresentação IlhAtiva." },
    ],
  }),
});

function TestRoute() {
  useEffect(() => {
    updateScreen("application", "Aplicativo", "loaded", "Interface principal iniciada.");
    updateScreen("stage-test", "Modo de teste do telão", "loaded", "Modo de teste pronto.");

    void Promise.allSettled([
      preloadEssentialScreens({ includeStage: false }),
      document.fonts?.ready ?? Promise.resolve(),
    ]);
  }, []);

  return (
    <div className="fixed inset-0 z-10">
      <Suspense
        fallback={
          <StageCanvas>
            <PresentationStandby />
          </StageCanvas>
        }
      >
        <StagePresentation showDebugBar />
      </Suspense>
    </div>
  );
}
