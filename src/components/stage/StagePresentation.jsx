import { AnimatePresence } from "framer-motion";
import { actions, usePresentation } from "@/lib/presentationStore";
import { POLOS, findEpic, findScene } from "@/utils/presentationData";
import { getActiveSpeaker } from "@/utils/presentationSpeakers";
import StageCanvas from "@/components/stage/StageCanvas";
import StageScene from "@/components/stage/StageScene";
import BreathOverlay from "@/components/stage/BreathOverlay";
import StageHeader from "@/components/shared/StageHeader";
import TopographicBackground from "@/components/shared/TopographicBackground";
import CourtLines from "@/components/shared/CourtLines";
import SportProgressBar from "@/utils/SportProgressBar";
import BallWipeTransition from "@/utils/BallWipeTransition";
import StageDebugBar from "@/components/stage/StageDebugBar";
import PresentationStandby from "@/components/stage/PresentationStandby";

export default function StagePresentation() {
  const state = usePresentation();
  const presentationStarted = Boolean(state.presentationStartedAt);
  const epic = findEpic(state.epic);
  const scene = findScene(state.scene) ?? epic.scenes[0];
  const activeSpeaker = getActiveSpeaker(epic.id, scene.id, state.polo);
  const polo = POLOS[activeSpeaker] ?? POLOS.vitoria;

  return (
    <StageCanvas>
      <div className="relative h-full w-full overflow-hidden bg-surface-light font-body text-petrol">
        {presentationStarted ? (
          <>
            <TopographicBackground accent={polo.color} />
            <CourtLines accent={polo.color} />
          </>
        ) : null}

        <div className="relative flex h-full flex-col">
          {presentationStarted ? (
            <StageHeader epic={epic} scene={scene} polo={activeSpeaker} />
          ) : null}
          <main className="relative min-h-0 flex-1 pt-5">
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
          {presentationStarted ? (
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
              {state.breath ? <BreathOverlay key="breath" /> : null}
            </AnimatePresence>
            <StageDebugBar />
          </>
        ) : (
          <div className="absolute inset-0 z-30">
            <PresentationStandby />
          </div>
        )}
      </div>
    </StageCanvas>
  );
}
