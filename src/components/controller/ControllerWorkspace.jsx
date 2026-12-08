import { useEffect, useRef } from "react";
import { ArrowRight, Eye, EyeOff, Image as ImageIcon, X } from "lucide-react";
import { actions, usePresentation } from "@/lib/presentationStore";
import {
  AUDIENCE_TOPICS,
  AUDIENCE_TOTAL_SCENE,
  EPICS,
  POLOS,
  SCENE_CONTENT,
  findEpic,
  findScene,
} from "@/utils/presentationData";
import TopographicBackground from "@/components/shared/TopographicBackground";
import ControllerHeader from "@/components/controller/ControllerHeader";
import PoloSwitch from "@/components/controller/PoloSwitch";
import SceneGrid from "@/components/controller/SceneGrid";
import RevealPanel from "@/components/controller/RevealPanel";
import AudienceResponsesControl from "@/components/controller/AudienceResponsesControl";
import AudienceTestSetsControl from "@/components/controller/AudienceTestSetsControl";
import AudienceTotalControl from "@/components/controller/AudienceTotalControl";
import RaffleDrawControl from "@/components/controller/RaffleDrawControl";
import RaffleSetupControl from "@/components/controller/RaffleSetupControl";
import ControllerFooter from "@/components/controller/ControllerFooter";
import OpenFreeMapStatus from "@/components/controller/OpenFreeMapStatus";
import { getActiveSpeaker } from "@/utils/presentationSpeakers";

const ALL_SCENES = EPICS.flatMap((item) => item.scenes);

export default function ControllerWorkspace({ mapStatus }) {
  const state = usePresentation();
  const epic = findEpic(state.epic);
  const scene = findScene(state.scene) ?? epic.scenes[0];
  const activeSpeaker = getActiveSpeaker(epic.id, scene.id, state.polo);
  const polo = POLOS[activeSpeaker] ?? POLOS.vitoria;
  const audienceTopic = AUDIENCE_TOPICS.find((item) => item.sceneId === scene.id);
  const isAudienceTotalScene = scene.id === AUDIENCE_TOTAL_SCENE.id;
  const isAudienceEpic = String(epic.id) === "2";
  const isStoryEpic = String(epic.id) === "3";
  const isRaffleSetupScene = scene.id === "6.1";
  const isRaffleDrawScene = scene.id === "6.2";
  const isVitoriaExperienceScene = scene.id === "1.4";
  const sceneIndex = ALL_SCENES.findIndex((item) => item.id === scene.id);
  const previousScene = ALL_SCENES[sceneIndex - 1];
  const nextScene = ALL_SCENES[sceneIndex + 1];
  const timerActId = state.timerActId ?? state.epic;
  const timerAct = state.actTimers?.[timerActId];
  const timerActEpic = findEpic(timerActId);
  const keyboardCursor = useRef({
    sceneId: state.scene,
    focusIndex: -1,
    completedIndex: -1,
    afterActions: false,
  });
  const pendingKeyboardCursor = useRef(null);

  useEffect(() => {
    const pending = pendingKeyboardCursor.current;
    if (pending?.sceneId === state.scene) {
      keyboardCursor.current = pending;
      pendingKeyboardCursor.current = null;
      document
        .querySelector('[aria-current="step"]')
        ?.focus({ preventScroll: true });
      return;
    }

    keyboardCursor.current = {
      sceneId: state.scene,
      focusIndex: -1,
      completedIndex: -1,
      afterActions: false,
    };
  }, [state.scene]);

  useEffect(() => {
    if (!state.presentationStartedAt) return undefined;

    const handleArrowNavigation = (event) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (
        event.target instanceof Element &&
        event.target.closest(
          'input, textarea, select, [contenteditable="true"], [role="textbox"], [role="dialog"], [role="alertdialog"]',
        )
      ) {
        return;
      }

      event.preventDefault();
      if (event.repeat || state.pendingTransition || !state.sceneAnimationsEnabled) {
        return;
      }

      const cursor =
        keyboardCursor.current.sceneId === state.scene
          ? keyboardCursor.current
          : {
              sceneId: state.scene,
              focusIndex: -1,
              completedIndex: -1,
              afterActions: false,
            };
      const actionSequence = document.querySelector(
        "[data-scene-action-sequence]",
      );
      const buttons = Array.from(
        actionSequence?.querySelectorAll(
          "button:not([data-keyboard-ignore])",
        ) ?? [],
      );
      const focusCurrentSlide = () => {
        document
          .querySelector('[aria-current="step"]')
          ?.focus({ preventScroll: true });
      };
      const goToScene = (targetScene, position) => {
        pendingKeyboardCursor.current = {
          sceneId: targetScene.id,
          ...position,
        };
        actions.setScene(targetScene.id);
      };

      if (event.key === "ArrowRight") {
        if (cursor.afterActions) {
          if (nextScene) {
            goToScene(nextScene, {
              focusIndex: -1,
              completedIndex: -1,
              afterActions: false,
            });
          }
          return;
        }

        const currentAction = buttons[cursor.completedIndex];
        let nextActionIndex =
          currentAction?.hasAttribute("data-keyboard-repeat") &&
          !currentAction.disabled
            ? cursor.completedIndex
            : cursor.completedIndex + 1;
        while (
          nextActionIndex < buttons.length &&
          buttons[nextActionIndex].disabled
        ) {
          nextActionIndex += 1;
        }

        if (nextActionIndex < buttons.length) {
          const button = buttons[nextActionIndex];
          keyboardCursor.current = {
            sceneId: state.scene,
            focusIndex: nextActionIndex,
            completedIndex: nextActionIndex,
            afterActions: false,
          };
          button.focus({ preventScroll: true });
          button.click();
          return;
        }

        if (nextScene) {
          goToScene(nextScene, {
            focusIndex: -1,
            completedIndex: -1,
            afterActions: false,
          });
        }
        return;
      }

      if (cursor.afterActions) {
        let previousActionIndex = buttons.length - 1;
        while (
          previousActionIndex >= 0 &&
          buttons[previousActionIndex].disabled
        ) {
          previousActionIndex -= 1;
        }

        if (previousActionIndex >= 0) {
          keyboardCursor.current = {
            sceneId: state.scene,
            focusIndex: previousActionIndex,
            completedIndex: Number.POSITIVE_INFINITY,
            afterActions: false,
          };
          buttons[previousActionIndex].focus({ preventScroll: true });
        } else {
          keyboardCursor.current = {
            sceneId: state.scene,
            focusIndex: -1,
            completedIndex: Number.POSITIVE_INFINITY,
            afterActions: false,
          };
          focusCurrentSlide();
        }
        return;
      }

      if (cursor.focusIndex >= 0) {
        let previousActionIndex = Math.min(cursor.focusIndex, buttons.length) - 1;
        while (
          previousActionIndex >= 0 &&
          buttons[previousActionIndex].disabled
        ) {
          previousActionIndex -= 1;
        }

        if (previousActionIndex >= 0) {
          keyboardCursor.current = {
            sceneId: state.scene,
            focusIndex: previousActionIndex,
            completedIndex: cursor.completedIndex,
            afterActions: false,
          };
          buttons[previousActionIndex].focus({ preventScroll: true });
        } else {
          keyboardCursor.current = {
            sceneId: state.scene,
            focusIndex: -1,
            completedIndex: cursor.completedIndex,
            afterActions: false,
          };
          focusCurrentSlide();
        }
        return;
      }

      if (previousScene) {
        goToScene(previousScene, {
          focusIndex: -1,
          completedIndex: Number.POSITIVE_INFINITY,
          afterActions: true,
        });
      }
    };

    window.addEventListener("keydown", handleArrowNavigation);
    return () => window.removeEventListener("keydown", handleArrowNavigation);
  }, [
    nextScene,
    previousScene,
    state.pendingTransition,
    state.presentationStartedAt,
    state.scene,
    state.sceneAnimationsEnabled,
  ]);

  return (
    <div className="relative flex h-dvh flex-col overflow-hidden bg-surface-light font-body text-petrol">
      <TopographicBackground accent={polo.color} intensity={0.8} />
      <ControllerHeader
        polo={polo}
        startedAt={state.presentationStartedAt}
        actId={timerActId}
        actLabel={timerActEpic.label}
        actTimer={timerAct}
        actTimers={state.actTimers}
        scheduleBalanceSeconds={state.scheduleBalanceSeconds}
      />

      <section className="relative z-10 flex h-[clamp(46px,9.4dvh,72px)] shrink-0 items-center justify-between gap-4 border-b border-border-subtle bg-surface-light/80 px-5 py-1 sm:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <span className="shrink-0 text-xs font-bold uppercase tracking-[0.12em] text-slate-700">
            Polo ativo
          </span>
          <PoloSwitch active={activeSpeaker} />
        </div>
        <div className="hidden min-w-0 text-right sm:block">
          <p className="text-xs font-bold uppercase tracking-[0.1em] text-slate-600">
            {epic.label} · {scene.code}
          </p>
          <p className="truncate font-display text-sm font-semibold text-slate-900">
            {scene.title}
          </p>
        </div>
      </section>

      <main className="relative z-10 flex min-h-0 flex-1 flex-col px-5 sm:px-8">
        <section className="flex min-h-0 flex-1 flex-col py-[clamp(2px,1.56dvh,12px)]">
          <div className="mb-2 flex shrink-0 items-center justify-between">
            <div>
              <h1 className="text-xs font-bold uppercase tracking-[0.14em] text-slate-800">
                Linha do tempo
              </h1>
              <p className="text-xs text-slate-600">
                {ALL_SCENES.length} cenas · setas percorrem ações e slides
              </p>
            </div>
            <span className="font-mono text-xs font-semibold tabular-nums text-slate-600">
              {String(sceneIndex + 1).padStart(2, "0")} / {String(ALL_SCENES.length).padStart(2, "0")}
            </span>
          </div>

          <SceneGrid
            activeScene={scene.id}
            polo={polo}
            onSceneSelect={() => {
              pendingKeyboardCursor.current = null;
              keyboardCursor.current = {
                sceneId: state.scene,
                focusIndex: -1,
                completedIndex: -1,
                afterActions: false,
              };
            }}
          />
        </section>

        <footer className="flex shrink-0 flex-col gap-2 border-t border-border-subtle bg-surface-light/95 py-[clamp(4px,1.56dvh,12px)] sm:flex-row sm:items-end">
          <section className="min-w-0 flex-1">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <h2 className="shrink-0 text-xs font-bold uppercase tracking-[0.12em] text-slate-800">
                  Controles da cena
                </h2>
                <OpenFreeMapStatus status={mapStatus} />
              </div>
              <span className="truncate pl-3 text-xs font-medium text-slate-600">
                {scene.code} · {scene.title}
              </span>
            </div>
            <div className="flex h-[clamp(72px,17.2dvh,132px)] min-w-0 items-stretch gap-2 overflow-x-auto overflow-y-hidden pb-1">
              {!isStoryEpic ? (
                <button
                  onClick={actions.toggleBreath}
                  aria-pressed={state.breath}
                  className={`flex h-full w-[112px] shrink-0 flex-col items-center justify-center gap-2 rounded-card border text-xs font-bold uppercase tracking-[0.08em] transition ${
                    state.breath
                      ? "border-transparent bg-victoria text-slate-900 shadow-card"
                      : "border-border-subtle bg-surface-base text-slate-800 hover:border-border-default"
                  }`}
                >
                  {state.breath ? (
                    <Eye className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <EyeOff className="h-5 w-5" aria-hidden="true" />
                  )}
                  Respiro
                </button>
              ) : null}

              <div
                className="contents"
                data-scene-action-sequence
                onClickCapture={(event) => {
                  const button =
                    event.target instanceof Element
                      ? event.target.closest("button")
                      : null;
                  if (!button || !event.currentTarget.contains(button)) return;

                  const buttons = Array.from(
                    event.currentTarget.querySelectorAll(
                      "button:not([data-keyboard-ignore])",
                    ),
                  );
                  const actionIndex = buttons.indexOf(button);
                  if (actionIndex < 0) return;
                  keyboardCursor.current = {
                    sceneId: state.scene,
                    focusIndex: actionIndex,
                    completedIndex: actionIndex,
                    afterActions: false,
                  };
                }}
              >
                {isVitoriaExperienceScene && SCENE_CONTENT["1.4"].memeImage ? (
                  <button
                    type="button"
                    onClick={actions.toggleMeme}
                    aria-pressed={state.memeVisible}
                    className={`flex h-full w-[112px] shrink-0 flex-col items-center justify-center gap-2 rounded-card border text-xs font-bold uppercase tracking-[0.08em] transition ${
                      state.memeVisible
                        ? "border-transparent bg-victoria text-slate-900 shadow-card"
                        : "border-border-subtle bg-surface-base text-slate-800 hover:border-border-default"
                    }`}
                  >
                    {state.memeVisible ? (
                      <X className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <ImageIcon className="h-5 w-5" aria-hidden="true" />
                    )}
                    {state.memeVisible ? "Sair do meme" : "Exibir meme"}
                  </button>
                ) : null}

                {scene.steps ? (
                  <RevealPanel
                    reveal={state.reveal}
                    total={scene.steps}
                    labels={scene.revealLabels}
                    polo={polo}
                    onReveal={() => {
                      if (isStoryEpic) {
                        actions.revealNext(
                          scene.steps,
                          state.reveal >= 2 ? "leo" : "vitoria",
                        );
                        return;
                      }
                      actions.revealNext(scene.steps);
                    }}
                  />
                ) : null}

                {isAudienceTotalScene ? (
                  <AudienceTotalControl
                    total={state.audienceVariables.total_pessoas}
                  />
                ) : null}

                {audienceTopic ? (
                  <AudienceResponsesControl
                    topic={audienceTopic}
                    responses={
                      state.audienceResponses?.[audienceTopic.id] ?? {}
                    }
                    total={state.audienceVariables.total_pessoas}
                  />
                ) : null}
                {isAudienceEpic ? <AudienceTestSetsControl /> : null}
                {isRaffleSetupScene ? (
                  <RaffleSetupControl raffle={state.raffle} />
                ) : null}
                {isRaffleDrawScene ? (
                  <RaffleDrawControl raffle={state.raffle} />
                ) : null}
              </div>

              {!scene.steps &&
              !isAudienceTotalScene &&
              !audienceTopic &&
              !isRaffleSetupScene &&
              !isRaffleDrawScene &&
              !isVitoriaExperienceScene &&
              !isStoryEpic &&
              !isAudienceEpic ? (
                <div className="flex h-full min-w-[220px] items-center rounded-card border border-dashed border-border-default px-4 text-sm text-slate-600">
                  Esta cena não possui ações adicionais.
                </div>
              ) : null}
            </div>
          </section>

          <div className="flex shrink-0 flex-row items-stretch gap-2 sm:w-[210px] sm:flex-col">
            <button
              onClick={() => nextScene && actions.setScene(nextScene.id)}
              disabled={!nextScene}
              className="flex min-h-[clamp(48px,10.7dvh,82px)] flex-1 items-center justify-between gap-3 rounded-card bg-petrol px-4 text-left text-white shadow-card transition hover:bg-[#173941] disabled:cursor-not-allowed disabled:bg-slate-400 sm:flex-none"
            >
              <span>
                <span className="block text-xs font-bold uppercase tracking-[0.12em] text-white/70">
                  {nextScene ? "Próximo slide" : "Fim da apresentação"}
                </span>
                <span className="mt-1 block font-display text-base font-bold">
                  {nextScene ? `MVP ${nextScene.code}` : "Última cena"}
                </span>
              </span>
              <ArrowRight className="h-6 w-6 shrink-0" aria-hidden="true" />
            </button>
            <ControllerFooter />
          </div>
        </footer>
      </main>
    </div>
  );
}
