import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import KineticCard from "@/utils/KineticCard";
import { PERSONA_FIELDS, POLOS, SCENE_CONTENT } from "@/utils/presentationData";
import { elastic, spring } from "@/utils/motion";
import { useStageAnimationsEnabled } from "@/components/stage/StageAnimationContext";

function Field({ label, value, big, emptyLabel }) {
  const animationsEnabled = useStageAnimationsEnabled();

  return (
    <div>
      <p className="text-sm font-bold uppercase tracking-[0.12em] text-slate-800">
        {label}
      </p>
      <AnimatePresence mode="wait">
        <motion.p
          key={value || `empty-${label}`}
          initial={{ opacity: 0, scale: 0.6, y: 10 }}
          animate={
            animationsEnabled
              ? { opacity: 1, scale: 1, y: 0 }
              : { opacity: 0, scale: 0.6, y: 10 }
          }
          exit={{ opacity: 0, scale: 0.92 }}
          transition={elastic}
          className={cn(
            "mt-1.5 font-display leading-tight",
            big ? "text-[2.9rem] font-extrabold tracking-[-0.02em]" : "text-xl font-semibold",
          )}
          style={{ color: value ? "#0F172A" : "#475569" }}
        >
          {value || emptyLabel}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}

function PersonaCard({ persona, index, color }) {
  const animationsEnabled = useStageAnimationsEnabled();
  const content = SCENE_CONTENT["2.3"];
  const fieldLabels = Object.fromEntries(
    PERSONA_FIELDS.map((field) => [field.key, field.label]),
  );
  const level = Math.max(0, Math.min(100, Number(persona.frustration) || 0));
  const empty =
    !persona.name && !persona.sport && !persona.frequency && !persona.barreira;

  return (
    <KineticCard
      accent={color}
      className={cn("relative flex h-full flex-col p-7", empty && "border-dashed")}
    >
      <div className="flex items-center justify-between">
        <span
          className="rounded-full border border-slate-200/80 bg-surface-base/90 px-3 py-1 text-sm font-bold uppercase tracking-[0.12em] text-slate-900 shadow-xs backdrop-blur-sm"
        >
          {content.profileLabel} 0{index + 1}
        </span>
        <span className="text-sm font-bold uppercase tracking-[0.12em] text-slate-800">
          {empty ? content.emptyStatus : content.liveStatus}
        </span>
      </div>

      <div className="mt-5 flex flex-1 flex-col gap-5">
        <Field
          label={fieldLabels.name}
          value={persona.name}
          big
          emptyLabel={content.emptyFieldValue}
        />
        <div className="grid grid-cols-2 gap-4">
          <Field
            label={fieldLabels.sport}
            value={persona.sport}
            emptyLabel={content.emptyFieldValue}
          />
          <Field
            label={fieldLabels.frequency}
            value={persona.frequency}
            emptyLabel={content.emptyFieldValue}
          />
        </div>

        <div>
          <div className="flex items-baseline justify-between">
            <p className="text-sm font-bold uppercase tracking-[0.12em] text-slate-800">
              {content.frustrationLabel}
            </p>
            <span
              className="font-display text-sm font-bold"
              style={{
                color: level ? (color === POLOS.vitoria.color ? "#C2410C" : "#0F766E") : "#475569",
              }}
            >
              {level}%
            </span>
          </div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[#0C2127]/10">
            <motion.div
              className="h-full rounded-full"
              style={{ background: `linear-gradient(90deg, ${color}77, ${color})` }}
              initial={false}
              animate={{ width: animationsEnabled ? `${level}%` : "0%" }}
              transition={animationsEnabled ? spring : { duration: 0 }}
            />
          </div>
        </div>

        <Field
          label={fieldLabels.barreira}
          value={persona.barreira}
          emptyLabel={content.emptyFieldValue}
        />
      </div>

      <AnimatePresence>
        {empty ? null : (
          <motion.span
            key={persona.tick}
            className="pointer-events-none absolute inset-0 rounded-3xl"
            style={{ boxShadow: `inset 0 0 0 2px ${color}` }}
            initial={{ opacity: 0.9 }}
            animate={{ opacity: animationsEnabled ? 0 : 0.9 }}
            transition={{ duration: 1.2 }}
          />
        )}
      </AnimatePresence>
    </KineticCard>
  );
}

export default function PersonaScoreboardScene({ personas = [] }) {
  const list = [personas[0] ?? {}, personas[1] ?? {}];
  const content = SCENE_CONTENT["2.3"];

  return (
    <div className="flex h-full flex-col px-20 pb-2">
      <div className="flex shrink-0 items-end justify-between">
        <div>
          <p className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[0.12em] text-slate-800 [text-shadow:0_1px_2px_rgba(255,255,255,1)]">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: POLOS.vitoria.color }} />
            {content.eyebrow}
          </p>
          <h2 className="mt-3 font-display text-[3.4rem] font-extrabold leading-none tracking-[-0.03em] drop-shadow-[0_1px_8px_rgba(255,255,255,0.95)]">
            {content.title}
          </h2>
        </div>
        <p className="max-w-xs text-right text-sm leading-relaxed text-slate-700 [text-shadow:0_1px_10px_rgba(255,255,255,0.95)]">
          {content.summary}
        </p>
      </div>

      <div className="mt-7 grid flex-1 grid-cols-2 gap-6">
        {list.map((persona, index) => (
          <PersonaCard
            key={index}
            persona={persona}
            index={index}
            color={index === 0 ? POLOS.vitoria.color : POLOS.leo.color}
          />
        ))}
      </div>
    </div>
  );
}