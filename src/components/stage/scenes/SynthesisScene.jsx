import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import KineticCard from "@/utils/KineticCard";
import {
  PATTERNS,
  POLOS,
  RAW_SIGNALS,
  SCENE_CONTENT,
} from "@/utils/presentationData";
import { cardVariants, staggerContainer } from "@/utils/motion";
import { useStageAnimationsEnabled } from "@/components/stage/StageAnimationContext";

function ColumnTitle({ children, accent }) {
  return (
    <motion.p
      variants={cardVariants}
      className="inline-flex items-center gap-2 rounded bg-[#F5F4F0]/90 px-3 py-1 text-base font-bold uppercase tracking-[0.12em] text-slate-900 backdrop-blur-sm [text-shadow:0_1px_2px_rgba(255,255,255,1)]"
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: accent }} />
      {children}
    </motion.p>
  );
}

function Arrow({ delay = 0 }) {
  const animationsEnabled = useStageAnimationsEnabled();

  return (
    <motion.div variants={cardVariants} className="flex items-center justify-center">
      <motion.span
        animate={animationsEnabled ? { x: [0, 6, 0] } : { x: 0 }}
        transition={
          animationsEnabled
            ? { duration: 2.2, repeat: Infinity, delay, ease: "easeInOut" }
            : { duration: 0 }
        }
      >
        <ArrowRight className="h-7 w-7 text-slate-500" />
      </motion.span>
    </motion.div>
  );
}

export default function SynthesisScene({ polo }) {
  const accent = POLOS[polo]?.color ?? POLOS.leo.color;
  const content = SCENE_CONTENT["2.1"];
  const animationsEnabled = useStageAnimationsEnabled();

  return (
    <div className="flex h-full flex-col px-20 pb-2">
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
        variants={staggerContainer(0.08)}
        initial="hidden"
        animate={animationsEnabled ? "show" : "hidden"}
        className="mt-9 grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_88px_minmax(0,1.2fr)_88px] items-stretch gap-4"
      >
        <div className="flex min-h-0 flex-col gap-5">
          <ColumnTitle accent={accent}>{content.signalsLabel}</ColumnTitle>
          {RAW_SIGNALS.map((signal) => (
            <motion.span
              key={signal}
              variants={cardVariants}
              className="flex min-h-0 flex-1 items-center rounded-xl border border-slate-200/90 border-l-4 border-l-orange-500 bg-surface-base/85 px-6 py-5 text-xl leading-snug text-slate-700 shadow-[0_8px_24px_-6px_rgba(15,23,42,0.08)] backdrop-blur-md"
            >
              {signal}
            </motion.span>
          ))}
        </div>

        <Arrow />

        <div className="flex min-h-0 flex-col gap-5">
          <ColumnTitle accent={accent}>{content.patternsLabel}</ColumnTitle>
          {PATTERNS.map((pattern, index) => (
            <KineticCard
              key={pattern.title}
              accent={index === 0 ? POLOS.vitoria.color : POLOS.leo.color}
              className="flex min-h-0 flex-1 flex-col justify-center p-6"
            >
              <p className="font-display text-2xl font-semibold">{pattern.title}</p>
              <p className="mt-3 text-lg leading-relaxed text-slate-700">{pattern.copy}</p>
            </KineticCard>
          ))}
        </div>

        <Arrow delay={0.3} />
      </motion.div>
    </div>
  );
}