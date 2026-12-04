import { motion } from "framer-motion";
import { Image } from "@/components/ui/image";
import { POLOS, SCENE_CONTENT } from "@/utils/presentationData";
import { cardVariants, staggerContainer } from "@/utils/motion";
import { useStageAnimationsEnabled } from "@/components/stage/StageAnimationContext";

export default function HypothesisScene() {
  const coral = POLOS.vitoria.color;
  const content = SCENE_CONTENT["1.5"];
  const animationsEnabled = useStageAnimationsEnabled();

  return (
    <div className="relative h-full w-full overflow-hidden">
      <Image
        src={content.image}
        alt={content.imageAlt}
        fittingType="fill"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-surface-light/95 via-surface-light/75 to-surface-light/15" />
      <div className="absolute inset-0 bg-gradient-to-t from-surface-light/50 via-transparent to-transparent" />

      <motion.div
        variants={staggerContainer(0.08)}
        initial="hidden"
        animate={animationsEnabled ? "show" : "hidden"}
        className="relative flex h-full flex-col justify-center px-24"
      >
        <motion.div
          variants={cardVariants}
          className="inline-flex w-fit items-center gap-2 rounded-full border border-slate-200/80 bg-surface-base/90 px-4 py-1.5 text-sm font-bold uppercase tracking-[0.12em] text-slate-900 shadow-xs backdrop-blur-sm"
        >
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: coral }} />
          {content.eyebrow}
        </motion.div>

        <motion.blockquote
          variants={cardVariants}
          className="mt-8 max-w-[880px] font-display text-[3.4rem] font-semibold leading-[1.08] tracking-[-0.02em] drop-shadow-[0_1px_8px_rgba(255,255,255,0.95)]"
        >
          {content.quote}
        </motion.blockquote>

        <motion.p
          variants={cardVariants}
          className="mt-8 text-lg font-medium text-slate-800 [text-shadow:0_1px_2px_rgba(255,255,255,1)]"
        >
          {content.attribution}
        </motion.p>

        <motion.p
          variants={cardVariants}
          className="mt-2 max-w-lg text-sm font-medium leading-relaxed text-slate-800 [text-shadow:0_1px_2px_rgba(255,255,255,1)]"
        >
          {content.takeaway}
        </motion.p>
      </motion.div>
    </div>
  );
}
