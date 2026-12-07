import { lazy, Suspense, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import StageAnimationContext from "@/components/stage/StageAnimationContext";
import {
  AUDIENCE_TOPICS,
  EPICS,
} from "@/utils/presentationData";
import { getActiveSpeaker } from "@/utils/presentationSpeakers";
import {
  getLoadingSnapshot,
  trackScreenImport,
  updateScreen,
} from "@/lib/loadingMonitor";
import {
  getSceneComponentKey,
  SCENE_COMPONENTS,
} from "@/components/stage/sceneLoaders";

const SCENE_COMPONENTS_LAZY = Object.fromEntries(
  Object.entries(SCENE_COMPONENTS).map(([id, component]) => [
    id,
    lazy(() =>
      trackScreenImport(`scene-component-${id}`, component.label, component.load),
    ),
  ]),
);
const OpeningScene = SCENE_COMPONENTS_LAZY.opening;

function SceneReady({ id, label, children }) {
  useEffect(() => {
    updateScreen(`scene-${id}`, label, "loaded", "Cena pronta para exibição.");
  }, [id, label]);

  return children;
}

export default function StageScene({
  state,
  animationsEnabled = true,
  mapStatusId,
  onMapStateChange,
}) {
  const topic = AUDIENCE_TOPICS.find((item) => item.sceneId === state.scene);
  const activeSpeaker = getActiveSpeaker(
    state.epic,
    state.scene,
    state.polo,
  );
  const sceneState = { ...state, polo: activeSpeaker };
  const Scene =
    SCENE_COMPONENTS_LAZY[getSceneComponentKey(state.scene)] ??
    SCENE_COMPONENTS_LAZY.opening;
  const scene = EPICS.flatMap((epic) => epic.scenes).find(
    (item) => item.id === state.scene,
  );
  const sceneLabel = `${state.scene} · ${scene?.title ?? "Cena"}`;
  const storyIndex = state.scene.startsWith("3.")
    ? Number(state.scene.slice(2)) - 1
    : undefined;
  const isOpeningScene = state.scene === "1.1";
  const openingScene = EPICS.flatMap((epic) => epic.scenes).find(
    (item) => item.id === "1.1",
  );
  const openingLabel = `1.1 · ${openingScene?.title ?? "Abertura"}`;

  useEffect(() => {
    const existing = getLoadingSnapshot().screens.find(
      (item) => item.id === `scene-${state.scene}`,
    );
    if (existing && existing.status !== "pending") return;

    updateScreen(
      `scene-${state.scene}`,
      sceneLabel,
      "loading",
      "Carregando o componente e os recursos desta cena.",
    );
  }, [sceneLabel, state.scene]);

  return (
    <div className="absolute inset-0">
      <div
        className={`absolute inset-0 transition-opacity duration-300 ${
          isOpeningScene
            ? "z-10 opacity-100"
            : "pointer-events-none opacity-0"
        }`}
        aria-hidden={!isOpeningScene}
      >
        <StageAnimationContext.Provider value={animationsEnabled}>
          <Suspense
            fallback={
              <div className="flex h-full items-center justify-center text-sm font-bold text-slate-700">
                Preparando {openingScene?.title ?? "a abertura"}…
              </div>
            }
          >
            <SceneReady id="1.1" label={openingLabel}>
              <OpeningScene
                {...sceneState}
                active={Boolean(state.presentationStartedAt) && isOpeningScene}
                mapStatusId={mapStatusId}
                onMapStateChange={onMapStateChange}
              />
            </SceneReady>
          </Suspense>
        </StageAnimationContext.Provider>
      </div>
      <AnimatePresence initial={false}>
        {!isOpeningScene ? (
          <motion.div
            key={state.scene}
            className="absolute inset-0"
            initial={{ opacity: 0, y: 14 }}
            animate={animationsEnabled ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.32, ease: "easeOut" }}
          >
            <StageAnimationContext.Provider value={animationsEnabled}>
              <Suspense
                fallback={
                  <div className="flex h-full items-center justify-center text-sm font-bold text-slate-700">
                    Preparando {scene?.title ?? "a cena"}…
                  </div>
                }
              >
                <SceneReady id={state.scene} label={sceneLabel}>
                  <Scene
                    {...sceneState}
                    {...(topic ? { topic } : {})}
                    {...(storyIndex !== undefined ? { story: storyIndex } : {})}
                  />
                </SceneReady>
              </Suspense>
            </StageAnimationContext.Provider>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
