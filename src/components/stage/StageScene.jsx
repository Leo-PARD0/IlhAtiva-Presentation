import { lazy, Suspense } from "react";
import { AnimatePresence, motion } from "framer-motion";
import StageAnimationContext from "@/components/stage/StageAnimationContext";
import OpeningScene from "@/components/stage/scenes/OpeningScene";
import AudienceTotalScene from "@/components/stage/scenes/AudienceTotalScene";
import AudiencePersonasScene from "@/components/stage/scenes/AudiencePersonasScene";
import PresenterScene from "@/components/stage/scenes/PresenterScene";
import AcknowledgmentScene from "@/components/stage/scenes/AcknowledgmentScene";
import UXQuestionScene from "@/components/stage/scenes/UXQuestionScene";
import UXExamplesScene from "@/components/stage/scenes/UXExamplesScene";
import VitoriaExperienceScene from "@/components/stage/scenes/VitoriaExperienceScene";
import HypothesisScene from "@/components/stage/scenes/HypothesisScene";
import DataRealityScene from "@/components/stage/scenes/DataRealityScene";
import SynthesisScene from "@/components/stage/scenes/SynthesisScene";
import AthleteProfilesScene from "@/components/stage/scenes/AthleteProfilesScene";
import AudienceAnswersScene from "@/components/stage/scenes/AudienceAnswersScene";
import VoiceBridgeScene from "@/components/stage/scenes/VoiceBridgeScene";
import SketchbookScene from "@/components/stage/scenes/SketchbookScene";
import BeforeAfterScene from "@/components/stage/scenes/BeforeAfterScene";
import PrototypeScene from "@/components/stage/scenes/PrototypeScene";
import {
  AUDIENCE_DASHBOARD_SCENE,
  AUDIENCE_PERSONAS_SCENE,
  AUDIENCE_TOPICS,
  AUDIENCE_TOTAL_SCENE,
} from "@/utils/presentationData";

const AudienceDashboardScene = lazy(
  () => import("@/components/stage/scenes/AudienceDashboardScene"),
);

const SCENES = {
  "1.1": OpeningScene,
  "0.1": PresenterScene,
  "0.2": PresenterScene,
  "0.3": AcknowledgmentScene,
  "0.4": AcknowledgmentScene,
  "0.5": AcknowledgmentScene,
  "1.2": UXQuestionScene,
  "1.3": UXExamplesScene,
  "1.4": VitoriaExperienceScene,
  "1.5": HypothesisScene,
  "1.6": DataRealityScene,
  "2.1": SynthesisScene,
  "2.2": AthleteProfilesScene,
  "3.1": VoiceBridgeScene,
  "3.2": VoiceBridgeScene,
  "3.3": VoiceBridgeScene,
  "4.1": SketchbookScene,
  "4.2": BeforeAfterScene,
  "4.3": PrototypeScene,
};

export default function StageScene({ state, animationsEnabled = true }) {
  const topic = AUDIENCE_TOPICS.find((item) => item.sceneId === state.scene);
  const Scene =
    state.scene === AUDIENCE_TOTAL_SCENE.id
      ? AudienceTotalScene
      : state.scene === AUDIENCE_DASHBOARD_SCENE.id
        ? AudienceDashboardScene
        : state.scene === AUDIENCE_PERSONAS_SCENE.id
          ? AudiencePersonasScene
          : topic
            ? AudienceAnswersScene
            : SCENES[state.scene] ?? OpeningScene;
  const storyIndex = state.scene.startsWith("3.")
    ? Number(state.scene.slice(2)) - 1
    : undefined;

  return (
    <div className="absolute inset-0">
      <AnimatePresence initial={false}>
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
                  Preparando os gráficos da sala…
                </div>
              }
            >
              <Scene
                {...state}
                {...(topic ? { topic } : {})}
                {...(storyIndex !== undefined ? { story: storyIndex } : {})}
              />
            </Suspense>
          </StageAnimationContext.Provider>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}