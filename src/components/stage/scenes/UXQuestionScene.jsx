import { motion } from "framer-motion";
import { cardVariants } from "@/utils/motion";
import { useStageAnimationsEnabled } from "@/components/stage/StageAnimationContext";

export default function UXQuestionScene() {
  const animationsEnabled = useStageAnimationsEnabled();

  return (
    <div className="flex h-full items-center justify-center px-16">
      <motion.h1
        variants={cardVariants}
        initial="hidden"
        animate={animationsEnabled ? "show" : "hidden"}
        className="text-center font-display text-[8rem] font-extrabold leading-[0.95] tracking-[-0.05em] text-slate-950 md:text-[9.5rem]"
      >
        O que é{" "}
        <span className="text-teal-700">UX?</span>
      </motion.h1>
    </div>
  );
}
