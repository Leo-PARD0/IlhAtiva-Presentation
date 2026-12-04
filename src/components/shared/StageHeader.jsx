import { POLOS } from "@/utils/presentationData";
import PolarityBadge from "@/utils/PolarityBadge";

export default function StageHeader({ epic, scene, polo = "vitoria" }) {
  const active = POLOS[polo] ?? POLOS.vitoria;

  return (
    <header className="relative z-20 flex shrink-0 items-center justify-between px-20 pt-7">
      <div className="flex items-center gap-5">
        <span className="font-display text-xl font-extrabold tracking-tight">
          Ilh
          <span style={{ color: active.id === "vitoria" ? "#C2410C" : "#0F766E" }}>
            Ativa
          </span>
        </span>
        <span className="h-5 w-px bg-[#0C2127]/15" />
        <span className="rounded-full border border-slate-200/80 bg-surface-base/90 px-4 py-1.5 text-sm font-bold uppercase tracking-[0.12em] text-slate-900 shadow-xs backdrop-blur-sm">
          {epic.label} · {epic.title}
        </span>
        <span className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[0.12em] text-slate-900 [text-shadow:0_1px_2px_rgba(255,255,255,1)]">
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: active.color }} />
          MVP {scene.code} · {scene.title}
        </span>
      </div>
      <div className="flex items-center gap-4">
        <span className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[0.12em] text-slate-900 [text-shadow:0_1px_2px_rgba(255,255,255,1)]">
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: active.color }} />
          {active.role}
        </span>
        <PolarityBadge active={polo} size="lg" />
      </div>
    </header>
  );
}