import { motion } from "framer-motion";
import { MoveRight } from "lucide-react";
import { Image } from "@/components/ui/image";
import PhoneMockup from "@/utils/PhoneMockup";
import { POLOS, SCENE_CONTENT, STORIES } from "@/utils/presentationData";
import { cardVariants, staggerContainer } from "@/utils/motion";
import { useStageAnimationsEnabled } from "@/components/stage/StageAnimationContext";

export default function BeforeAfterScene({ story = 0, polo }) {
  const animationsEnabled = useStageAnimationsEnabled();
  const accentColor = POLOS[polo]?.color ?? POLOS.vitoria.color;
  const current = STORIES[story] ?? STORIES[0];
  const content = SCENE_CONTENT["4.2"];

  return (
    <div className="relative flex h-full flex-col px-20 pb-2">
      <div className="flex shrink-0 items-end justify-between">
        <div>
          <p className="inline-flex items-center gap-2 rounded bg-[#F5F4F0]/90 px-2 py-0.5 text-sm font-bold uppercase tracking-[0.12em] text-slate-900 backdrop-blur-sm [text-shadow:0_1px_2px_rgba(255,255,255,1)]">
            <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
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

      <motion.div
        variants={staggerContainer(0.08)}
        initial="hidden"
        animate={animationsEnabled ? "show" : "hidden"}
        className="relative mt-7 grid flex-1 grid-cols-2 items-center gap-10"
      >
        <motion.div variants={cardVariants}>
          <p className="mb-3 inline-flex items-center gap-2 rounded bg-[#F5F4F0]/90 px-2 py-0.5 text-sm font-bold uppercase tracking-[0.12em] text-slate-900 backdrop-blur-sm [text-shadow:0_1px_2px_rgba(255,255,255,1)]">
            <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
            {content.beforeLabel}
          </p>
          <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-surface-base/85 p-2 shadow-[0_8px_24px_-6px_rgba(15,23,42,0.08)] backdrop-blur-md">
            <Image
              src={content.sketchImage}
              alt={content.beforeImageAlt}
              fittingType="fill"
              className="h-[330px] w-full rounded-xl object-cover"
            />
          </div>
        </motion.div>

        <motion.div variants={cardVariants} className="flex flex-col items-center">
          <p className="mb-3 inline-flex self-start items-center gap-2 rounded bg-[#F5F4F0]/90 px-2 py-0.5 text-sm font-bold uppercase tracking-[0.12em] text-slate-900 backdrop-blur-sm [text-shadow:0_1px_2px_rgba(255,255,255,1)]">
            <span className="h-1.5 w-1.5 rounded-full bg-teal-500" />
            {content.afterLabel}
          </p>
          <PhoneMockup
            layoutId="phone-before-after"
            src={current.proto}
            width={240}
            accentColor={accentColor}
          />
        </motion.div>

        <motion.span
          className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200/80 bg-surface-base/90 shadow-xs backdrop-blur-sm"
          animate={animationsEnabled ? { x: [-3, 3, -3] } : { x: 0 }}
          transition={
            animationsEnabled
              ? { duration: 2.6, repeat: Infinity, ease: "easeInOut" }
              : { duration: 0 }
          }
        >
          <MoveRight className="h-5 w-5 text-slate-700" />
        </motion.span>
      </motion.div>
    </div>
  );
}