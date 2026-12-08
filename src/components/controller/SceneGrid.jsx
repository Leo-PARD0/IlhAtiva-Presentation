import { useEffect, useRef } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { actions } from "@/lib/presentationStore";
import { EPICS } from "@/utils/presentationData";

export default function SceneGrid({ activeScene, polo, onSceneSelect }) {
  const sceneRefs = useRef(new Map());

  useEffect(() => {
    sceneRefs.current
      .get(activeScene)
      ?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }, [activeScene]);

  return (
    <div
      role="region"
      className="min-h-0 flex-1 overflow-x-auto overflow-y-hidden rounded-card"
      aria-label="Linha do tempo da apresentação"
    >
      <div
        className="flex h-full w-max items-center gap-3"
        style={{ paddingInline: "max(1.5rem, calc(50vw - 8.5rem))" }}
      >
        {EPICS.map((epic, epicIndex) => (
          <div key={epic.id} className="flex h-full shrink-0 items-center gap-3">
            {epicIndex > 0 ? (
              <div
                className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-full border border-border-subtle bg-surface-base text-slate-500"
                aria-label={`Transição para ${epic.label}`}
              >
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
                <span className="text-[9px] font-bold uppercase">ato</span>
              </div>
            ) : null}
            <section className="controller-act-group flex h-full min-h-0 max-h-[19rem] flex-col rounded-xl border-2 border-dashed border-border-default bg-surface-base/45 px-3 py-2">
              <div className="mb-1 flex h-4 shrink-0 items-baseline gap-2 px-1">
                <span className="text-xs font-extrabold uppercase tracking-[0.12em] text-slate-700">
                  {epic.label}
                </span>
                <span className="max-w-[200px] truncate text-xs font-medium text-slate-600">
                  {epic.title}
                </span>
              </div>
              <div className="flex min-h-0 min-w-0 flex-1 items-center gap-2">
                {epic.scenes.map((scene, sceneIndex) => {
                  const isActive = activeScene === scene.id;
                  return (
                    <div key={scene.id} className="flex shrink-0 items-center gap-2">
                      <button
                        ref={(element) => {
                          if (element) sceneRefs.current.set(scene.id, element);
                          else sceneRefs.current.delete(scene.id);
                        }}
                        onClick={() => {
                          onSceneSelect?.(scene.id);
                          actions.setScene(scene.id);
                        }}
                        aria-current={isActive ? "step" : undefined}
                        className={cn(
                          "controller-scene-card h-[clamp(72px,19.8dvh,152px)] min-h-0 w-[216px] rounded-control border p-2.5 text-left transition duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#19E6CE] active:translate-y-0 active:shadow-sm",
                          isActive
                            ? "border-transparent shadow-button hover:brightness-95"
                            : "border-border-subtle bg-surface-base text-slate-800 hover:border-border-default",
                        )}
                        style={
                          isActive
                            ? { background: polo.color, color: polo.foreground }
                            : undefined
                        }
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={cn(
                              "font-mono text-xs font-bold uppercase tracking-[0.08em]",
                              isActive ? "opacity-90" : "text-slate-600",
                            )}
                          >
                            MVP {scene.code}
                          </span>
                          {isActive ? (
                            <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.08em]">
                              <span
                                className="h-1.5 w-1.5 animate-pulse rounded-full"
                                style={{ background: polo.foreground }}
                              />
                              no ar
                            </span>
                          ) : null}
                        </div>
                        <p className="controller-scene-title mt-2 line-clamp-2 font-display text-base font-semibold leading-tight">
                          {scene.title}
                        </p>
                        <p
                          className={cn(
                            "controller-scene-hint mt-1.5 line-clamp-2 text-xs leading-snug",
                            isActive ? "opacity-90" : "text-slate-700",
                          )}
                        >
                          {scene.hint}
                        </p>
                      </button>
                      {sceneIndex < epic.scenes.length - 1 ? (
                        <span
                          className="h-px w-3 shrink-0 bg-border-default"
                          aria-hidden="true"
                        />
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        ))}
      </div>
    </div>
  );
}
