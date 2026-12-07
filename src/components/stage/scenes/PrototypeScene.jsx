import { motion } from "framer-motion";
import PhoneMockup from "@/utils/PhoneMockup";
import {
  POLOS,
  SCENE_CONTENT,
  STORIES,
  UX_TAGS,
} from "@/utils/presentationData";
import { cardVariants, staggerContainer } from "@/utils/motion";
import { useStageAnimationsEnabled } from "@/components/stage/StageAnimationContext";

export default function PrototypeScene({ story = 0, polo }) {
  const animationsEnabled = useStageAnimationsEnabled();
  const current = STORIES[story] ?? STORIES[0];
  const accent = POLOS[polo]?.color ?? POLOS.leo.color;
  const content = SCENE_CONTENT["4.3"];

  return (
    <div className="relative h-full w-full">
      <motion.div
        variants={staggerContainer(0.08)}
        initial="hidden"
        animate={animationsEnabled ? "show" : "hidden"}
        className="absolute left-16 top-1/2 w-[300px] -translate-y-1/2"
      >
        <motion.p
          variants={cardVariants}
          className="inline-flex items-center gap-2 rounded bg-[#F5F4F0]/90 px-2 py-0.5 text-sm font-bold uppercase tracking-[0.12em] text-slate-900 backdrop-blur-sm [text-shadow:0_1px_2px_rgba(255,255,255,1)]"
        >
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: accent }} />
          {content.eyebrow}
        </motion.p>
        <div className="relative isolate mt-3">
          <div
            aria-hidden="true"
            className="absolute -inset-x-10 -inset-y-8 z-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.92)_0%,rgba(255,255,255,0.65)_55%,transparent_80%)] blur-md"
          />
          <motion.h2
            variants={cardVariants}
            className="relative z-10 font-display text-[3rem] font-extrabold leading-[0.95] tracking-[-0.03em] drop-shadow-[0_1px_8px_rgba(255,255,255,0.95)]"
          >
            {content.title}
          </motion.h2>
          <motion.p
            variants={cardVariants}
            className="relative z-10 mt-4 text-sm leading-relaxed text-slate-700 [text-shadow:0_1px_10px_rgba(255,255,255,0.95)]"
          >
            {content.summary}
          </motion.p>
        </div>
        <motion.div
          variants={cardVariants}
          className="mt-5 inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-surface-base/90 px-3 py-1.5 text-sm font-bold uppercase tracking-[0.12em] text-slate-900 shadow-xs backdrop-blur-sm"
        >
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: accent }} />
          {current.proto?.split("/").pop() ?? content.emptyRouteLabel}
        </motion.div>
      </motion.div>

      <div className="absolute inset-0 flex items-center justify-center">
        <PhoneMockup
          layoutId="stage-phone"
          src={current.proto}
          width={300}
          accentColor={accent}
        />
      </div>

      <motion.div
        variants={staggerContainer(0.08, 0.15)}
        initial="hidden"
        animate={animationsEnabled ? "show" : "hidden"}
        className="absolute right-16 top-1/2 w-[352px] -translate-y-1/2"
      >
        <motion.p
          variants={cardVariants}
          className="inline-flex items-center gap-2 rounded bg-[#F5F4F0]/90 px-2 py-0.5 text-sm font-bold uppercase tracking-[0.12em] text-slate-900 backdrop-blur-sm [text-shadow:0_1px_2px_rgba(255,255,255,1)]"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-teal-500" />
          {content.productEyebrow}
        </motion.p>
        <motion.h3
          variants={cardVariants}
          className="mt-2 font-display text-2xl font-bold drop-shadow-[0_1px_8px_rgba(255,255,255,0.95)]"
        >
          {content.productTitle}
        </motion.h3>
        <div className="mt-4 space-y-2">
          {UX_TAGS.map((tag) => (
            <motion.div
              key={tag.label}
              variants={cardVariants}
              className="rounded-2xl border border-slate-200/90 border-l-4 border-l-teal-500 bg-surface-base/85 px-4 py-2.5 shadow-[0_8px_24px_-6px_rgba(15,23,42,0.08)] backdrop-blur-md"
            >
              <p
                className="font-display text-sm font-semibold text-teal-700"
              >
                {tag.label}
              </p>
              <p className="mt-0.5 text-sm text-slate-800">{tag.note}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}