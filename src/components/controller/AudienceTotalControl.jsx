import { actions } from "@/lib/presentationStore";

export default function AudienceTotalControl({ total }) {
  return (
    <label className="flex h-full w-[250px] shrink-0 flex-col justify-between rounded-card border border-border-subtle bg-surface-base px-3 py-2">
      <span className="text-[10px] font-semibold leading-tight text-slate-700">
        Total de pessoas presentes
      </span>
      <span className="flex items-center gap-2">
        <input
          type="number"
          min="0"
          step="1"
          inputMode="numeric"
          aria-label="Total de pessoas presentes"
          placeholder="Ex.: 120"
          value={total ?? ""}
          onChange={(event) => actions.setAudienceTotal(event.currentTarget.value)}
          className="h-8 w-28 rounded-control border border-border-default bg-surface-light px-2 text-center font-display text-lg font-bold tabular-nums text-petrol focus:border-brand-secondary focus:outline-none"
        />
        <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-slate-600">
          pessoas
        </span>
      </span>
    </label>
  );
}
