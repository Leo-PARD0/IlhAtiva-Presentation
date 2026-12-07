import { motion } from "framer-motion";
import { POLOS, SCENE_CONTENT } from "@/utils/presentationData";
import { resolvePresentationAsset } from "@/utils/presentationConfig";
import { cardVariants, staggerContainer } from "@/utils/motion";
import { useStageAnimationsEnabled } from "@/components/stage/StageAnimationContext";

export default function ActPersonasScene({ polo }) {
  const animationsEnabled = useStageAnimationsEnabled();
  const accent = POLOS[polo]?.color ?? POLOS.leo.color;
  const content = SCENE_CONTENT["4.2"];
  const personas = content.personas ?? [];

  return (
    <div className="flex h-full flex-col px-20 pb-6">
      <div className="flex shrink-0 items-end justify-between">
        <div>
          <p className="inline-flex items-center gap-2 rounded bg-[#F5F4F0]/90 px-2 py-0.5 text-sm font-bold uppercase tracking-[0.12em] text-slate-900 backdrop-blur-sm [text-shadow:0_1px_2px_rgba(255,255,255,1)]">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: accent }} />
            {content.eyebrow}
          </p>
          <h2 className="mt-3 font-display text-[3.4rem] font-extrabold leading-none tracking-[-0.03em] drop-shadow-[0_1px_8px_rgba(255,255,255,0.95)]">
            {content.title}
          </h2>
        </div>
        <p className="max-w-sm text-right text-sm leading-relaxed text-slate-700 [text-shadow:0_1px_10px_rgba(255,255,255,0.95)]">
          {content.summary}
        </p>
      </div>

      <motion.div
        variants={staggerContainer(0.12)}
        initial="hidden"
        animate={animationsEnabled ? "show" : "hidden"}
        className="relative mt-10 grid flex-1 grid-cols-[1fr_1fr_1fr] items-center gap-10"
      >
        <motion.div
          variants={cardVariants}
          className="absolute left-1/2 top-1/2 h-[1px] w-[82%] -translate-x-1/2 -translate-y-1/2 bg-slate-300/80"
        />

        {personas.map((persona, index) => (
          <motion.article
            key={persona.name}
            variants={cardVariants}
            className="relative z-10 grid grid-cols-[160px_1fr] items-center gap-4"
          >
            <div className="text-center">
              <div className="mx-auto h-[160px] w-[160px] overflow-hidden rounded-full border-[4px] bg-slate-100 shadow-[0_10px_28px_-12px_rgba(15,23,42,0.35)]" style={{ borderColor: index === 0 ? "#FFB200" : accent }}>
                <img
                  src={resolvePresentationAsset(persona.photo)}
                  alt={persona.name}
                  className="h-full w-full object-cover"
                  style={{ objectPosition: "center 18%" }}
                />
              </div>
              <h3 className="mt-4 font-display text-2xl font-bold text-slate-900">{persona.name}</h3>
              <p className="mt-1 text-sm font-semibold text-slate-600">{persona.age} anos · {persona.sport}</p>
            </div>

            <div className="border-l-2 pl-5" style={{ borderColor: accent }}>
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">Arquétipo</p>
              <p className="mt-2 font-display text-xl font-bold leading-tight text-slate-900">{persona.archetype}</p>
              <p className="mt-3 text-sm leading-relaxed text-slate-700">{persona.role}</p>
              <p className="mt-3 text-sm font-semibold leading-relaxed" style={{ color: accent }}>{persona.need}</p>
            </div>
          </motion.article>
        ))}
      </motion.div>
    </div>
  );
}
