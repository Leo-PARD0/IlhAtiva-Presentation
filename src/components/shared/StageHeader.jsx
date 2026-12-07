import { POLOS } from "@/utils/presentationData";
import PolarityBadge from "@/utils/PolarityBadge";

export default function StageHeader({ polo = "vitoria" }) {
  const active = POLOS[polo] ?? POLOS.vitoria;

  return (
    <header className="relative z-20 flex shrink-0 items-center justify-between px-20 pt-7">
      <div>
        <span className="font-display text-xl font-extrabold tracking-tight">
          Ilh
          <span style={{ color: active.id === "vitoria" ? "#C2410C" : "#0F766E" }}>
            Ativa
          </span>
        </span>
      </div>
      <div className="flex items-center gap-4">
        <PolarityBadge active={polo} size="lg" />
      </div>
    </header>
  );
}