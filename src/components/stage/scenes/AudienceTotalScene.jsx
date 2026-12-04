import { UsersRound } from "lucide-react";
import { motion } from "framer-motion";
import { POLOS } from "@/utils/presentationData";
import { cardVariants, staggerContainer } from "@/utils/motion";
import { useStageAnimationsEnabled } from "@/components/stage/StageAnimationContext";

export default function AudienceTotalScene({ audienceVariables = {}, polo }) {
  const audienceTotal = audienceVariables.total_pessoas;
  const accent = POLOS[polo]?.color ?? POLOS.vitoria.color;
  const animationsEnabled = useStageAnimationsEnabled();

  return (
    <div className="flex h-full items-center justify-center px-20 pb-8">
      <motion.section
        variants={staggerContainer(0.1)}
        initial="hidden"
        animate={animationsEnabled ? "show" : "hidden"}
        className="flex w-full max-w-5xl flex-col items-center rounded-[2rem] border border-slate-200/90 bg-surface-base/90 px-16 py-12 text-center shadow-[0_20px_56px_-16px_rgba(15,23,42,0.18)] backdrop-blur-md"
      >
        <motion.span
          variants={cardVariants}
          className="inline-flex h-16 w-16 items-center justify-center rounded-full"
          style={{ background: `${accent}20`, color: accent }}
        >
          <UsersRound className="h-8 w-8" aria-hidden="true" />
        </motion.span>
        <motion.p
          variants={cardVariants}
          className="mt-6 text-sm font-bold uppercase tracking-[0.16em] text-slate-600"
        >
          Ato 2 · Preparação da dinâmica
        </motion.p>
        <motion.h2
          variants={cardVariants}
          className="mt-3 font-display text-5xl font-extrabold leading-tight tracking-[-0.03em] text-slate-900"
        >
          Quantas pessoas estão na sala?
        </motion.h2>
        <motion.p
          variants={cardVariants}
          className="mt-4 max-w-2xl text-lg leading-relaxed text-slate-700"
        >
          Esse total será a base para comparar as respostas e visualizar a participação
          nos próximos slides.
        </motion.p>
        <motion.div
          variants={cardVariants}
          className="mt-8 flex items-baseline gap-4"
          aria-live="polite"
        >
          <span
            className="font-display text-8xl font-extrabold leading-none tabular-nums"
            style={{ color: accent }}
          >
            {audienceTotal ?? "—"}
          </span>
          <span className="text-lg font-bold uppercase tracking-[0.12em] text-slate-600">
            pessoas
          </span>
        </motion.div>
        {audienceTotal == null ? (
          <motion.p variants={cardVariants} className="mt-4 text-sm font-semibold text-slate-600">
            Informe o total pelo controle da apresentação.
          </motion.p>
        ) : null}
      </motion.section>
    </div>
  );
}
