import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { actions, usePresentation } from "@/lib/presentationStore";
import { EPICS, POLOS, findEpic, findScene } from "@/utils/presentationData";
import TopographicBackground from "@/components/shared/TopographicBackground";
import ControllerHeader from "@/components/controller/ControllerHeader";
import PoloSwitch from "@/components/controller/PoloSwitch";
import SceneGrid from "@/components/controller/SceneGrid";
import RevealPanel from "@/components/controller/RevealPanel";
import PersonaForm from "@/components/controller/PersonaForm";
import StoryPicker from "@/components/controller/StoryPicker";
import ControllerFooter from "@/components/controller/ControllerFooter";

export const Route = createFileRoute("/controller")({
  component: ControllerPage,
  head: () => ({
    meta: [
      { title: "IlhAtiva · Controle" },
      { name: "description", content: "Soundboard do apresentador da palestra IlhAtiva." },
    ],
  }),
});

function ControllerPage() {
  const state = usePresentation();
  const polo = POLOS[state.polo] ?? POLOS.vitoria;
  const epic = findEpic(state.epic);
  const scene = findScene(state.scene) ?? epic.scenes[0];
  const scenes = EPICS.flatMap((item) => item.scenes);
  const sceneIndex = scenes.findIndex((item) => item.id === scene.id);
  const nextScene = scenes[sceneIndex + 1];

  return (
    <div className="relative flex h-dvh flex-col overflow-hidden bg-surface-light font-body text-petrol">
      <TopographicBackground accent={polo.color} intensity={0.8} />
      <ControllerHeader polo={polo} startedAt={state.presentationStartedAt} />

      <section className="relative z-10 flex h-[clamp(46px,9.4dvh,72px)] shrink-0 items-center justify-between gap-4 border-b border-border-subtle bg-surface-light/80 px-5 py-1 sm:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <span className="shrink-0 text-xs font-bold uppercase tracking-[0.12em] text-slate-700">
            Polo ativo
          </span>
          <PoloSwitch active={state.polo} />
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
                {scenes.length} cenas · clique para ir direto ao slide
              </p>
            </div>
            <span className="font-mono text-xs font-semibold tabular-nums text-slate-600">
              {String(sceneIndex + 1).padStart(2, "0")} / {String(scenes.length).padStart(2, "0")}
            </span>
          </div>

          <SceneGrid activeScene={scene.id} polo={polo} />
        </section>

        <footer className="flex shrink-0 flex-col gap-2 border-t border-border-subtle bg-surface-light/95 py-[clamp(4px,1.56dvh,12px)] sm:flex-row sm:items-end">
          <section className="min-w-0 flex-1">
            <div className="mb-1.5 flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-[0.12em] text-slate-800">
                Controles da cena
              </h2>
              <span className="truncate pl-3 text-xs font-medium text-slate-600">
                {scene.code} · {scene.title}
              </span>
            </div>
            <div className="flex h-[clamp(72px,17.2dvh,132px)] min-w-0 items-stretch gap-2 overflow-x-auto overflow-y-hidden pb-1">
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

              {scene.steps ? (
                <RevealPanel
                  reveal={state.reveal}
                  total={scene.steps}
                  labels={scene.revealLabels}
                  polo={polo}
                  onReveal={() =>
                    actions.revealNext(
                      scene.steps,
                      state.reveal >= 2 ? "leo" : "vitoria",
                    )
                  }
                />
              ) : null}

              {scene.id === "2.2" ? <PersonaForm /> : null}
              {scene.id === "3.1" ? (
                <StoryPicker active={state.story} polo={polo} />
              ) : null}

              {!scene.steps && scene.id !== "2.2" && scene.id !== "3.1" ? (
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
