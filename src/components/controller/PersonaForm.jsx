import { useEffect, useRef, useState } from "react";
import { actions, usePresentation } from "@/lib/presentationStore";
import {
  PERSONA_FIELDS,
  POLOS,
  SCENE_CONTENT,
} from "@/utils/presentationData";

const toDraft = (persona) => ({
  name: persona.name || "",
  sport: persona.sport || "",
  frequency: persona.frequency || "",
  barreira: persona.barreira || "",
  frustration: Number(persona.frustration) || 0,
});

export default function PersonaForm() {
  const { personas } = usePresentation();
  const content = SCENE_CONTENT["2.3"];
  const [drafts, setDrafts] = useState(() => personas.map(toDraft));
  const prefilled = useRef(false);

  useEffect(() => {
    if (prefilled.current) return;
    const hasData = personas.some(
      (persona) =>
        persona.name || persona.sport || persona.frequency || persona.barreira,
    );
    if (hasData) {
      setDrafts(personas.map(toDraft));
      prefilled.current = true;
    }
  }, [personas]);

  const update = (index, key, value) => {
    setDrafts((current) =>
      current.map((draft, i) => (i === index ? { ...draft, [key]: value } : draft)),
    );
  };

  return (
    <div className="flex h-full shrink-0 items-stretch gap-2">
      {drafts.map((draft, index) => {
        const polo = index === 0 ? POLOS.vitoria : POLOS.leo;
        const { color } = polo;
        const sent = Boolean(personas[index]?.name);
        return (
          <div
            key={index}
            className="flex h-full w-[620px] shrink-0 flex-col justify-between rounded-card border border-border-subtle bg-container-secondary px-3 py-2"
          >
            <div className="flex items-center justify-between">
              <span
                className="text-[10px] font-bold uppercase tracking-[0.12em]"
                style={{ color: polo.id === "vitoria" ? "#C2410C" : "#0F766E" }}
              >
                Perfil 0{index + 1}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-700">
                {sent ? content.sentStatus : content.draftStatus}
              </span>
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              {PERSONA_FIELDS.map((field) => (
                <label key={field.key} className="min-w-0">
                  <span className="block truncate text-[9px] font-semibold uppercase tracking-[0.06em] text-slate-700">
                    {field.label}
                  </span>
                  <input
                    value={draft[field.key]}
                    onChange={(event) => update(index, field.key, event.target.value)}
                    placeholder={content.fieldPlaceholders[field.key]}
                    className="mt-0.5 h-8 w-full rounded-control border border-border-default bg-surface-base px-2 text-xs text-petrol placeholder:text-slate-500 focus:border-brand-secondary focus:outline-none"
                  />
                </label>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <label className="flex min-w-0 flex-1 items-center gap-2">
                <span className="shrink-0 text-[9px] font-semibold uppercase tracking-[0.06em] text-slate-700">
                  {content.frustrationControlLabel}{" "}
                  <b style={{ color }}>{draft.frustration}%</b>
                </span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={draft.frustration}
                  onChange={(event) => update(index, "frustration", Number(event.target.value))}
                  className="min-w-0 flex-1"
                  style={{ accentColor: color }}
                />
              </label>
              <button
                onClick={() => actions.updatePersona(index, draft)}
                className="min-h-8 shrink-0 rounded-control px-3 text-[10px] font-bold uppercase tracking-[0.06em] shadow-button"
                style={{ background: color, color: "#0F172A" }}
              >
                Enviar
              </button>
            </div>
          </div>
        );
      })}
      <button
        onClick={actions.clearPersonas}
        data-keyboard-ignore
        className="h-full w-[112px] shrink-0 rounded-card border border-border-subtle bg-surface-base px-3 text-[10px] font-bold uppercase tracking-[0.06em] text-slate-700"
      >
        {content.clearButtonLabel}
      </button>
    </div>
  );
}
