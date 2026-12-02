import { actions } from "@/lib/presentationStore";

export default function RevealPanel({ reveal, total, polo, labels, onReveal }) {
  const done = reveal >= total;
  const nextLabel = labels?.[reveal];

  return (
    <div className="rounded-card border border-border-subtle bg-container-primary p-4 shadow-card">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.1em] text-slate-800">
            Revelação passo a passo
          </p>
          <p className="mt-1 font-display text-lg font-semibold">
            {reveal} de {total}
          </p>
        </div>
        <button
          onClick={actions.resetReveal}
          className="min-h-11 rounded-control border border-border-subtle bg-surface-base px-3 text-sm font-bold uppercase tracking-[0.1em] text-slate-900"
        >
          limpar
        </button>
      </div>

      <div className="mt-3 flex gap-1.5">
        {Array.from({ length: total }).map((_, index) => (
          <span
            key={index}
            className="h-1.5 flex-1 rounded-full transition-colors"
            style={{ background: index < reveal ? polo.color : "rgba(12, 33, 39,0.1)" }}
          />
        ))}
      </div>

      <button
        onClick={onReveal ?? (() => actions.revealNext(total))}
        disabled={done}
        className="mt-3 min-h-12 w-full rounded-control text-sm font-bold text-slate-900 shadow-button transition disabled:cursor-not-allowed disabled:bg-slate-300"
        style={{
          background: done ? "#CBD5E1" : polo.color,
          boxShadow: "var(--shadow-button)",
        }}
      >
        {done ? "Tudo revelado" : `Revelar ${nextLabel ?? "próximo dado"}`}
      </button>
    </div>
  );
}