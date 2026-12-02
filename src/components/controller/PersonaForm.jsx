import { useEffect, useRef, useState } from "react";
import { actions, usePresentation } from "@/lib/presentationStore";
import { PERSONA_FIELDS, POLOS } from "@/utils/presentationData";

const PLACEHOLDERS = {
  name: "Camila",
  sport: "Vôlei de areia",
  frequency: "3x por semana",
  barreira: "Chegar e a quadra estar cheia",
};

const toDraft = (persona) => ({
  name: persona.name || "",
  sport: persona.sport || "",
  frequency: persona.frequency || "",
  barreira: persona.barreira || "",
  frustration: Number(persona.frustration) || 0,
});

export default function PersonaForm() {
  const { personas } = usePresentation();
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
    <div className="space-y-2">
      <div className="grid gap-2 sm:grid-cols-2">
        {drafts.map((draft, index) => {
          const polo = index === 0 ? POLOS.vitoria : POLOS.leo;
          const { color } = polo;
          const sent = Boolean(personas[index]?.name);
          return (
            <div
              key={index}
              className="rounded-card border border-border-subtle bg-container-secondary p-3.5"
            >
              <div className="flex items-center justify-between">
                <span
                  className="text-sm font-bold uppercase tracking-[0.12em]"
                  style={{ color: polo.id === "vitoria" ? "#C2410C" : "#0F766E" }}
                >
                  Perfil 0{index + 1}
                </span>
                <span className="text-sm font-bold uppercase tracking-[0.1em] text-slate-800">
                  {sent ? "no telão" : "vazio"}
                </span>
              </div>

              <div className="mt-2.5 space-y-2">
                {PERSONA_FIELDS.map((field) => (
                  <label key={field.key} className="block">
                    <span className="text-sm font-semibold uppercase tracking-[0.08em] text-slate-800">
                      {field.label}
                    </span>
                    <input
                      value={draft[field.key]}
                      onChange={(event) => update(index, field.key, event.target.value)}
                      placeholder={PLACEHOLDERS[field.key]}
                      className="mt-1 w-full rounded-control border border-border-default bg-surface-base px-3 py-2.5 text-base text-petrol placeholder:text-slate-600 focus:border-brand-secondary focus:outline-none"
                    />
                  </label>
                ))}
              </div>

              <label className="mt-2 block">
                <span                 className="flex items-center justify-between text-sm font-semibold uppercase tracking-[0.08em] text-slate-800">
                  Barra de frustração
                  <span style={{ color: polo.id === "vitoria" ? "#C2410C" : "#0F766E" }}>
                    {draft.frustration}%
                  </span>
                </span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={draft.frustration}
                  onChange={(event) => update(index, "frustration", Number(event.target.value))}
                  className="mt-2 w-full"
                  style={{ accentColor: color }}
                />
              </label>

              <button
                onClick={() => actions.updatePersona(index, draft)}
                className="mt-2.5 min-h-11 w-full rounded-control text-sm font-bold shadow-button"
                style={{ background: color, color: "#0F172A" }}
              >
                Enviar ao telão
              </button>
            </div>
          );
        })}
      </div>

      <button
        onClick={actions.clearPersonas}
        className="min-h-11 w-full rounded-control border border-border-subtle bg-surface-base text-sm font-bold uppercase tracking-[0.1em] text-slate-900"
      >
        Limpar personas do telão
      </button>
    </div>
  );
}