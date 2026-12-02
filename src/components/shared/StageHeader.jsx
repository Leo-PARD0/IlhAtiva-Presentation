import { POLOS } from "@/utils/presentationData";
import PolarityBadge from "@/utils/PolarityBadge";

export default function StageHeader({ epic, scene, polo = "vitoria" }) {
  const active = POLOS[polo] ?? POLOS.vitoria;

  return (
    <header className="relative z-20 flex shrink-0 items-center justify-between px-20 pt-7">
      <div className="flex items-center gap-5">
        <span className="font-display text-xl font-extrabold tracking-tight">
          Ilh<span style={{ color: active.color }}>Ativa</span>
        </span>
        <span className="h-5 w-px bg-[#0C2127]/15" />
        <span className="rounded-full border border-border-subtle bg-surface-base px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.28em] text-text-secondary">
          {epic.label} · {epic.title}
        </span>
        <span className="text-[10px] uppercase tracking-[0.28em] text-text-tertiary">
          MVP {scene.code} · {scene.title}
        </span>
      </div>
      <div className="flex items-center gap-4">
        <span className="text-[10px] uppercase tracking-[0.28em] text-text-tertiary">
          {active.role}
        </span>
        <PolarityBadge active={polo} size="lg" />
      </div>
    </header>
  );
}