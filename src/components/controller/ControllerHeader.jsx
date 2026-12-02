import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { actions } from "@/lib/presentationStore";

export default function ControllerHeader({ breath, polo, epic, scene }) {
  return (
    <header className="sticky top-0 z-30 -mx-5 mb-4 border-b border-border-subtle bg-surface-base/90 px-5 py-3 backdrop-blur-xl sm:-mx-6 sm:px-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="font-display text-lg font-extrabold tracking-tight">
            Ilh
            <span style={{ color: polo.id === "vitoria" ? "#C2410C" : "#0F766E" }}>
              Ativa
            </span>
          </span>
          <span className="hidden items-center gap-1.5 rounded-full border border-border-subtle bg-white/95 px-2.5 py-1 text-sm font-bold uppercase tracking-[0.08em] text-slate-900 sm:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-[#1C424A]" />
            sincronizado
          </span>
        </div>

        <button
          onClick={actions.toggleBreath}
          className={cn(
            "flex min-h-11 items-center gap-2 rounded-control px-3.5 text-sm font-bold uppercase tracking-[0.1em] transition",
            breath
              ? "bg-victoria text-slate-900 shadow-button"
              : "border border-border-subtle bg-surface-base text-text-secondary hover:border-border-default",
          )}
        >
          {breath ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
          Respiro
        </button>
      </div>

      <div className="mt-2 flex items-center gap-2 text-sm font-bold uppercase tracking-[0.1em]">
        <span
          className="rounded-full px-2 py-0.5 font-semibold"
          style={{
            background: `${polo.color}1F`,
            color: polo.id === "vitoria" ? "#C2410C" : "#0F766E",
          }}
        >
          {epic.label}
        </span>
        <span className="truncate text-slate-900">
          MVP {scene.code} · {scene.title}
        </span>
      </div>
    </header>
  );
}