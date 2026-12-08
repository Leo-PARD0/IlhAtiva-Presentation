import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bug, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { actions, usePresentation } from "@/lib/presentationStore";
import {
  AUDIENCE_TOPICS,
  EPICS,
  METRICS,
  POLOS,
  findEpic,
  findScene,
} from "@/utils/presentationData";
import { getActiveSpeaker } from "@/utils/presentationSpeakers";
import { spring } from "@/utils/motion";

function Btn({ active, color, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex min-h-11 items-center gap-1 rounded-control border px-3 text-sm font-bold transition",
        active
          ? "border-transparent text-petrol"
          : "border-slate-200/80 bg-surface-base/90 text-slate-700 shadow-xs backdrop-blur-sm hover:border-slate-300 hover:text-petrol",
      )}
      style={
        active
          ? {
              background: color ?? "#FEFEFE",
              color: "#0C2127",
            }
          : undefined
      }
    >
      {children}
    </button>
  );
}

function Row({ label, children }) {
  return (
    <div className="mt-2.5 flex items-start gap-2">
      <span className="mt-2 w-16 shrink-0 text-sm font-bold uppercase tracking-[0.08em] text-slate-800">
        {label}
      </span>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

export default function StageDebugBar() {
  const state = usePresentation();
  const [open, setOpen] = useState(false);
  const [setIndex, setSetIndex] = useState(0);

  const epic = findEpic(state.epic);
  const scene = findScene(state.scene) ?? epic.scenes[0];
  const activeSpeaker = getActiveSpeaker(epic.id, scene.id, state.polo);
  const polo = POLOS[activeSpeaker] ?? POLOS.vitoria;
  const audienceTopic = AUDIENCE_TOPICS.find((item) => item.sceneId === scene.id);

  const fillAudienceResponses = () => {
    if (!audienceTopic) return;
    audienceTopic.questions.forEach((question, index) => {
      actions.setAudienceResponse(
        audienceTopic.id,
        question.id,
        question.variable,
        8 + setIndex * 4 + index * 3,
      );
    });
    setSetIndex((current) => current + 1);
  };

  return (
    <div className="absolute bottom-[104px] left-5 z-[80] flex flex-col items-start gap-2">
      <AnimatePresence>
        {open ? (
          <motion.div
            key="panel"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={spring}
            className="w-[452px] rounded-card border border-slate-200/90 bg-surface-base/85 p-3 text-petrol shadow-[0_8px_24px_-6px_rgba(15,23,42,0.08)] backdrop-blur-md"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.12em] text-slate-900">
                  Barra de teste
                </p>
                <p className="mt-0.5 text-sm font-semibold text-slate-800">
                  MVP {scene.code} · {scene.title}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                {!state.presentationStartedAt ? (
                  <button
                    onClick={actions.startPresentation}
                    className="rounded-lg border border-slate-200/80 bg-surface-base/90 px-2 py-1.5 text-sm font-bold uppercase tracking-[0.08em] text-slate-900 shadow-xs backdrop-blur-sm hover:border-slate-300"
                  >
                    iniciar
                  </button>
                ) : null}
                <button
                  onClick={actions.reset}
                  className="rounded-lg border border-slate-200/80 bg-surface-base/90 px-2 py-1.5 text-sm font-bold uppercase tracking-[0.08em] text-slate-900 shadow-xs backdrop-blur-sm hover:border-slate-300"
                >
                  reiniciar
                </button>
                <button
                  onClick={() => setOpen(false)}
                  aria-label="Fechar barra de teste"
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200/80 bg-surface-base/90 text-slate-700 shadow-xs backdrop-blur-sm hover:border-slate-300"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <Row label="Épico">
              {EPICS.map((item) => (
                <Btn
                  key={item.id}
                  active={state.epic === item.id}
                  color={polo.color}
                  onClick={() => actions.setEpic(item.id)}
                >
                  Ato {item.id}
                </Btn>
              ))}
            </Row>

            <Row label="Cena">
              {epic.scenes.map((item) => (
                <Btn
                  key={item.id}
                  active={state.scene === item.id}
                  color={polo.color}
                  onClick={() => actions.setScene(item.id)}
                >
                  {item.code}
                </Btn>
              ))}
            </Row>

            <Row label="Polo">
              <Btn
                active={activeSpeaker === "vitoria"}
                color={POLOS.vitoria.color}
                onClick={() => actions.setPolo("vitoria")}
              >
                Vitória
              </Btn>
              <Btn
                active={activeSpeaker === "leo"}
                color={POLOS.leo.color}
                onClick={() => actions.setPolo("leo")}
              >
                Leo
              </Btn>
            </Row>

            <Row label="Ações">
              <Btn
                color={polo.color}
                onClick={() =>
                  actions.revealNext(
                    scene.steps ?? METRICS.length,
                    String(epic.id) === "3"
                      ? state.reveal >= 2
                        ? "leo"
                        : "vitoria"
                      : undefined,
                  )
                }
              >
                + revelar
              </Btn>
              {audienceTopic ? (
                <Btn color={POLOS.vitoria.color} onClick={fillAudienceResponses}>
                  preencher respostas
                </Btn>
              ) : null}
              {state.epic !== 3 ? (
                <Btn active={state.breath} color="#FFB200" onClick={actions.toggleBreath}>
                  modo respiro
                </Btn>
              ) : null}
            </Row>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <button
        onClick={() => setOpen((current) => !current)}
        className="flex min-h-11 items-center gap-2 rounded-control border border-slate-200/90 bg-surface-base/90 px-3.5 py-2 text-sm font-bold uppercase tracking-[0.1em] text-slate-900 shadow-xs backdrop-blur-sm transition hover:translate-y-0.5"
      >
        <Bug className="h-3.5 w-3.5" style={{ color: polo.color }} />
        {open ? "fechar teste" : "testar telão"}
      </button>
    </div>
  );
}