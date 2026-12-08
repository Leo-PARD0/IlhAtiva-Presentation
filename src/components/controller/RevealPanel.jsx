import { RotateCcw } from "lucide-react";
import { actions } from "@/lib/presentationStore";

export default function RevealPanel({ reveal, total, polo, labels, onReveal }) {
  const done = reveal >= total;
  const nextLabel = labels?.[reveal];

  return (
    <div className="flex h-full w-[330px] shrink-0 items-center gap-3 rounded-card border border-border-subtle bg-container-primary px-3 shadow-sm">
      <div className="min-w-[74px]">
        <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-700">
          Revelação
        </p>
        <p className="mt-1 font-mono text-lg font-bold tabular-nums text-petrol">
          {reveal}/{total}
        </p>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex gap-1">
          {Array.from({ length: total }).map((_, index) => (
            <span
              key={index}
              className="h-1.5 flex-1 rounded-full transition-colors"
              style={{ background: index < reveal ? polo.color : "rgba(12, 33, 39,0.12)" }}
            />
          ))}
        </div>
        <button
          onClick={onReveal ?? (() => actions.revealNext(total))}
          disabled={done}
          data-keyboard-repeat
          className="mt-2 min-h-10 w-full truncate rounded-control px-3 text-xs font-bold text-slate-900 shadow-button transition disabled:cursor-not-allowed disabled:bg-slate-300"
          style={{ background: done ? "#CBD5E1" : polo.color }}
        >
          {done ? "Tudo revelado" : `Revelar ${nextLabel ?? "próximo dado"}`}
        </button>
      </div>
      <button
        onClick={actions.resetReveal}
        aria-label="Limpar revelações"
        title="Limpar revelações"
        data-keyboard-ignore
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border-subtle bg-surface-base text-slate-700"
      >
        <RotateCcw className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
