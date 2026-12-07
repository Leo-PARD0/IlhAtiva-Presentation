import { motion } from "framer-motion";
import { Ticket } from "lucide-react";
import { useStageAnimationsEnabled } from "@/components/stage/StageAnimationContext";
import { POLOS, SCENE_CONTENT } from "@/utils/presentationData";
import { cardVariants } from "@/utils/motion";

export default function RaffleIntroScene({ polo }) {
  const animationsEnabled = useStageAnimationsEnabled();
  const accent = POLOS[polo]?.color ?? POLOS.leo.color;
  const content = SCENE_CONTENT["6.1"];

  return (
    <div className="flex h-full flex-col items-center justify-center px-16 text-center">
      <motion.div
        initial="hidden"
        animate={animationsEnabled ? "show" : "hidden"}
        variants={cardVariants}
        className="flex h-28 w-28 items-center justify-center rounded-full bg-surface-base/90 shadow-card"
      >
        <Ticket className="h-12 w-12" style={{ color: accent }} aria-hidden="true" />
      </motion.div>
      <motion.p
        initial="hidden"
        animate={animationsEnabled ? "show" : "hidden"}
        variants={cardVariants}
        className="mt-7 rounded-full bg-[#F5F4F0]/90 px-4 py-1 text-sm font-bold uppercase tracking-[0.16em] text-slate-800"
      >
        {content.eyebrow}
      </motion.p>
      <motion.h1
        initial="hidden"
        animate={animationsEnabled ? "show" : "hidden"}
        variants={cardVariants}
        className="mt-3 font-display text-[5rem] font-black leading-none tracking-[-0.04em] text-petrol"
      >
        {content.title}
      </motion.h1>
      <motion.p
        initial="hidden"
        animate={animationsEnabled ? "show" : "hidden"}
        variants={cardVariants}
        className="mt-5 max-w-2xl text-xl font-medium text-slate-700"
      >
        {content.summary}
      </motion.p>
    </div>
  );
}
