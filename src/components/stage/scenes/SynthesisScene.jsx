import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import KineticCard from "@/utils/KineticCard";
import { PATTERNS, POLOS, PROFILES, RAW_SIGNALS } from "@/utils/presentationData";
import { cardVariants, staggerContainer } from "@/utils/motion";
import { useStageAnimationsEnabled } from "@/components/stage/StageAnimationContext";

function ColumnTitle({ children, accent }) {
  return (
    <motion.p
      variants={cardVariants}
      className="inline-flex items-center gap-2 rounded bg-[#F5F4F0]/90 px-2 py-0.5 text-sm font-bold uppercase tracking-[0.12em] text-slate-900 backdrop-blur-sm [text-shadow:0_1px_2px_rgba(255,255,255,1)]"
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: accent }} />
      {children}
    </motion.p>
  );
}

function Arrow({ delay = 0 }) {
  const animationsEnabled = useStageAnimationsEnabled();

  return (
    <motion.div variants={cardVariants} className="flex justify-center">
      <motion.span
        animate={animationsEnabled ? { x: [0, 6, 0] } : { x: 0 }}
        transition={
          animationsEnabled
            ? { duration: 2.2, repeat: Infinity, delay, ease: "easeInOut" }
            : { duration: 0 }
        }
      >
        <ArrowRight className="h-5 w-5 text-slate-500" />
      </motion.span>
    </motion.div>
  );
}

export default function SynthesisScene({ polo }) {
  const accent = POLOS[polo]?.color ?? POLOS.leo.color;
  const animationsEnabled = useStageAnimationsEnabled();

  return (
    <div className="flex h-full flex-col px-20 pb-2">
      <div className="flex shrink-0 items-end justify-between">
        <div>
          <p className="inline-flex items-center gap-2 rounded bg-[#F5F4F0]/90 px-2 py-0.5 text-sm font-bold uppercase tracking-[0.12em] text-slate-900 backdrop-blur-sm [text-shadow:0_1px_2px_rgba(255,255,255,1)]">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: accent }} />
            Ato 2 · Síntese de dados
          </p>
          <h2 className="mt-3 font-display text-[3.4rem] font-extrabold leading-none tracking-[-0.03em] drop-shadow-[0_1px_8px_rgba(255,255,255,0.95)]">
            Da resposta ao perfil
          </h2>
        </div>
        <p className="max-w-sm text-right text-sm leading-relaxed text-slate-700 [text-shadow:0_1px_10px_rgba(255,255,255,0.95)]">
          Nenhum dado sozinho vira decisão. O padrão é que vira perfil.
        </p>
      </div>

      <motion.div
        variants={staggerContainer(0.08)}
        initial="hidden"
        animate={animationsEnabled ? "show" : "hidden"}
        className="mt-9 grid flex-1 grid-cols-[1fr_52px_1.2fr_52px_1fr] items-center gap-4"
      >
        <div className="flex flex-col gap-3">
          <ColumnTitle accent={accent}>Dados soltos</ColumnTitle>
          {RAW_SIGNALS.map((signal) => (
            <motion.span
              key={signal}
              variants={cardVariants}
              className="rounded-xl border border-slate-200/90 border-l-4 border-l-orange-500 bg-white/85 px-4 py-2.5 text-sm text-slate-700 shadow-[0_8px_24px_-6px_rgba(15,23,42,0.08)] backdrop-blur-md"
            >
              {signal}
            </motion.span>
          ))}
        </div>

        <Arrow />

        <div className="flex flex-col gap-3">
          <ColumnTitle accent={accent}>Padrões de comportamento</ColumnTitle>
          {PATTERNS.map((pattern, index) => (
            <KineticCard
              key={pattern.title}
              accent={index === 0 ? POLOS.vitoria.color : POLOS.leo.color}
              className="p-4"
            >
              <p className="font-display text-lg font-semibold">{pattern.title}</p>
              <p className="mt-1 text-sm leading-snug text-slate-700">{pattern.copy}</p>
            </KineticCard>
          ))}
        </div>

        <Arrow delay={0.3} />

        <div className="flex flex-col gap-3">
          <ColumnTitle accent={accent}>Perfis reais</ColumnTitle>
          {PROFILES.map((profile) => (
            <motion.div
              key={profile.name}
              variants={cardVariants}
              className="rounded-xl border border-slate-200/90 border-l-4 border-l-teal-500 bg-white/85 px-4 py-3 shadow-[0_8px_24px_-6px_rgba(15,23,42,0.08)] backdrop-blur-md"
            >
              <p className="font-display text-sm font-semibold text-slate-900">
                {profile.role}
              </p>
              <p className="mt-1 text-sm text-slate-800">
                {profile.name} · {profile.detail}
              </p>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}