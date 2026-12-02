import { AnimatePresence, motion } from "framer-motion";
import StageAnimationContext from "@/components/stage/StageAnimationContext";
import OpeningScene from "@/components/stage/scenes/OpeningScene";
import PresenterScene from "@/components/stage/scenes/PresenterScene";
import AcknowledgmentScene from "@/components/stage/scenes/AcknowledgmentScene";
import UXQuestionScene from "@/components/stage/scenes/UXQuestionScene";
import UXExamplesScene from "@/components/stage/scenes/UXExamplesScene";
import VitoriaExperienceScene from "@/components/stage/scenes/VitoriaExperienceScene";
import HypothesisScene from "@/components/stage/scenes/HypothesisScene";
import DataRealityScene from "@/components/stage/scenes/DataRealityScene";
import SynthesisScene from "@/components/stage/scenes/SynthesisScene";
import PersonaScoreboardScene from "@/components/stage/scenes/PersonaScoreboardScene";
import VoiceBridgeScene from "@/components/stage/scenes/VoiceBridgeScene";
import SketchbookScene from "@/components/stage/scenes/SketchbookScene";
import BeforeAfterScene from "@/components/stage/scenes/BeforeAfterScene";
import PrototypeScene from "@/components/stage/scenes/PrototypeScene";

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
  "2.2": PersonaScoreboardScene,
  "3.1": VoiceBridgeScene,
  "4.1": SketchbookScene,
  "4.2": BeforeAfterScene,
  "4.3": PrototypeScene,
};

export default function StageScene({ state, animationsEnabled = true }) {
  const Scene = SCENES[state.scene] ?? OpeningScene;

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
            <Scene {...state} />
          </StageAnimationContext.Provider>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}