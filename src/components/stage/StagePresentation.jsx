import { lazy, Suspense } from "react";
import { AnimatePresence } from "framer-motion";
import { actions, usePresentation } from "@/lib/presentationStore";
import {
  POLOS,
  SCENE_CONTENT,
  findEpic,
  findScene,
} from "@/utils/presentationData";
import { getActiveSpeaker } from "@/utils/presentationSpeakers";
import StageCanvas from "@/components/stage/StageCanvas";
import StageScene from "@/components/stage/StageScene";
import BreathOverlay from "@/components/stage/BreathOverlay";
import StageHeader from "@/components/shared/StageHeader";
import TopographicBackground from "@/components/shared/TopographicBackground";
import CourtLines from "@/components/shared/CourtLines";
import SportProgressBar from "@/utils/SportProgressBar";
import BallWipeTransition from "@/utils/BallWipeTransition";
import PresentationStandby from "@/components/stage/PresentationStandby";
import MemeOverlay from "@/components/stage/MemeOverlay";

const StageDebugBar = lazy(() => import("@/components/stage/StageDebugBar"));

export default function StagePresentation({ showDebugBar = false }) {
  const state = usePresentation();
  const presentationStarted = Boolean(state.presentationStartedAt);
  const epic = findEpic(state.epic);
  const scene = findScene(state.scene) ?? epic.scenes[0];
  const activeSpeaker = getActiveSpeaker(epic.id, scene.id, state.polo);
  const polo = POLOS[activeSpeaker] ?? POLOS.vitoria;
  const isClosingQuestionsScene = state.scene === "5.1";
  const isFinalThanksScene = state.scene === "6.3";
  const showStageHud =
    presentationStarted && !isClosingQuestionsScene && !isFinalThanksScene;

  return (
    <StageCanvas>
      <div
        className={`relative h-full w-full overflow-hidden font-body ${
          isFinalThanksScene
            ? "bg-[#1C424A] text-[#F5F5F0]"
            : isClosingQuestionsScene
              ? "bg-[#163A43] text-white"
              : "bg-surface-light text-petrol"
        }`}
      >
        {showStageHud ? (
          <>
            <TopographicBackground accent={polo.color} />
            <CourtLines accent={polo.color} />
          </>
        ) : null}

        <div className="relative flex h-full flex-col">
          {showStageHud ? (
            <StageHeader polo={activeSpeaker} />
          ) : null}
          <main
            className={`relative min-h-0 flex-1 ${
              isClosingQuestionsScene || isFinalThanksScene ? "" : "pt-5"
            }`}
          >
            <div
              className={
                presentationStarted
                  ? "absolute inset-0"
                  : "pointer-events-none absolute inset-0 opacity-0"
              }
              aria-hidden={!presentationStarted}
            >
              <StageScene
                state={state}
                animationsEnabled={
                  presentationStarted && state.sceneAnimationsEnabled
                }
                mapStatusId="stage-map"
              />
            </div>
          </main>
          {showStageHud ? (
            <SportProgressBar epic={state.epic} color={polo.color} />
          ) : null}
        </div>

        {presentationStarted ? (
          <>
            <BallWipeTransition
              trigger={state.epicTick}
              onCover={actions.completeTransition}
              onExit={actions.completeSceneTransition}
              color={polo.color}
            />
            <AnimatePresence>
              {state.breath &&
              !isClosingQuestionsScene &&
              !isFinalThanksScene ? (
                <BreathOverlay key="breath" />
              ) : null}
            </AnimatePresence>
            <AnimatePresence>
              {state.memeVisible && state.scene === "1.4" ? (
                <MemeOverlay
                  key="vitoria-court-meme"
                  image={SCENE_CONTENT["1.4"].memeImage}
                />
              ) : null}
            </AnimatePresence>
          </>
        ) : (
          <div className="absolute inset-0 z-30">
            <PresentationStandby />
          </div>
        )}
      </div>
      {showDebugBar ? (
        <Suspense fallback={null}>
          <StageDebugBar />
        </Suspense>
      ) : null}
    </StageCanvas>
  );
}
