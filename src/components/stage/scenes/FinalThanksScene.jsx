import { motion } from "framer-motion";
import logo3d from "@/assets/Logo3d.png";
import { useStageAnimationsEnabled } from "@/components/stage/StageAnimationContext";

export default function FinalThanksScene() {
  const animationsEnabled = useStageAnimationsEnabled();

  const entrance = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <div className="flex h-full flex-col items-center justify-center gap-8 px-12 text-center text-[#F5F5F0]">
      <motion.img
        src={logo3d}
        alt="Logo IlhAtiva"
        initial="hidden"
        animate={animationsEnabled ? "show" : "hidden"}
        variants={entrance}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="h-52 w-auto object-contain"
      />
      <motion.h1
        initial="hidden"
        animate={animationsEnabled ? "show" : "hidden"}
        variants={entrance}
        transition={{ duration: 0.8, delay: 0.15, ease: "easeOut" }}
        className="font-display text-7xl font-black uppercase leading-none tracking-[-0.04em] sm:text-8xl"
      >
        Muito obrigado!
      </motion.h1>
    </div>
  );
}
