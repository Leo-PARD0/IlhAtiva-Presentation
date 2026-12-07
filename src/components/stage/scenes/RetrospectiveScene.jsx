import { motion } from "framer-motion";
import { POLOS, SCENE_CONTENT } from "@/utils/presentationData";
import { cardVariants, staggerContainer } from "@/utils/motion";
import { useStageAnimationsEnabled } from "@/components/stage/StageAnimationContext";

export default function RetrospectiveScene({ polo }) {
  const animationsEnabled = useStageAnimationsEnabled();
  const accent = POLOS[polo]?.color ?? POLOS.leo.color;
  const content = SCENE_CONTENT["4.1"];

  return (
    <div className="relative flex h-full flex-col px-20 pb-6">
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
        className="relative mt-12 grid flex-1 grid-cols-[0.82fr_1.18fr] items-stretch gap-12"
      >
        <motion.article variants={cardVariants} className="flex flex-col justify-center">
          <p className="text-sm font-bold uppercase tracking-[0.14em] text-slate-600">{content.hypothesisLabel}</p>
          <p className="mt-5 max-w-[520px] font-display text-[3.1rem] font-extrabold leading-[1.08] tracking-[-0.025em] text-slate-900">
            {content.hypothesis}
          </p>
        </motion.article>

        <motion.article variants={cardVariants} className="relative flex flex-col justify-center border-l border-slate-300/70 pl-12">
          <p className="text-sm font-bold uppercase tracking-[0.14em] text-slate-600">{content.validatedLabel}</p>
          <div className="mt-7 space-y-6">
            {(content.validated ?? []).map((item, index) => (
              <div key={item.label} className="grid grid-cols-[150px_1fr] items-center gap-5">
                <p className="font-display text-[2.8rem] font-extrabold leading-none" style={{ color: index === 2 ? "#C2410C" : accent }}>
                  {item.value}
                </p>
                <div>
                  <div className="h-3 overflow-hidden rounded-full bg-slate-200/80">
                    <motion.div
                      className="h-full rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: animationsEnabled ? `${item.percentage}%` : "0%" }}
                      transition={{ duration: animationsEnabled ? 0.8 : 0, delay: index * 0.12 }}
                      style={{ background: index === 2 ? "#C2410C" : accent }}
                    />
                  </div>
                  <p className="mt-2 text-sm leading-snug text-slate-700">{item.label}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.article>
      </motion.div>
    </div>
  );
}
