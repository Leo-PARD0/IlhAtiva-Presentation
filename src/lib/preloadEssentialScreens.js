import { trackScreenImport, updateScreen } from "@/lib/loadingMonitor";
import { findScene } from "@/utils/presentationData";
import { SCENE_COMPONENTS } from "@/components/stage/sceneLoaders";

export function preloadEssentialScreens({
  includeController = false,
  includeStage = true,
} = {}) {
  const loads = Object.entries(SCENE_COMPONENTS).map(([id, component]) =>
    trackScreenImport(
      `scene-component-${id}`,
      component.label,
      component.load,
    ).then((module) => {
      component.sceneIds.forEach((sceneId) => {
        const scene = findScene(sceneId);
        updateScreen(
          `scene-${sceneId}`,
          `${sceneId} · ${scene?.title ?? "Cena"}`,
          "loaded",
          "Componente pré-carregado; cena pronta para exibição.",
        );
      });
      return module;
    }).catch((error) => {
      component.sceneIds.forEach((sceneId) => {
        const scene = findScene(sceneId);
        updateScreen(
          `scene-${sceneId}`,
          `${sceneId} · ${scene?.title ?? "Cena"}`,
          "failed",
          error instanceof Error ? error.message : "Falha ao carregar o componente da cena.",
        );
      });
      throw error;
    }),
  );

  if (includeStage) {
    loads.push(
      trackScreenImport(
        "stage-presentation",
        "Componentes do Telão",
        () => import("@/components/stage/StagePresentation"),
      ),
    );
  }

  if (includeController) {
    loads.push(
      trackScreenImport(
        "controller-workspace",
        "Painel de controle",
        () => import("@/components/controller/ControllerWorkspace"),
      ),
    );
  }

  return Promise.allSettled(loads);
}
