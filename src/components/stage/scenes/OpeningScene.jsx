import { motion } from "framer-motion";
import IlhaMap from "@/components/shared/IlhaMap";
import { POLOS } from "@/utils/presentationData";
import { cardVariants, spring, staggerContainer } from "@/utils/motion";
import { useStageAnimationsEnabled } from "@/components/stage/StageAnimationContext";

export default function OpeningScene({ polo }) {
  const active = POLOS[polo] ?? POLOS.vitoria;
  const animationsEnabled = useStageAnimationsEnabled();

  return (
    <div className="grid h-full grid-cols-[1.05fr_0.95fr] items-center gap-8 px-20 pb-2">
      <motion.div
        variants={staggerContainer(0.08)}
        initial="hidden"
        animate={animationsEnabled ? "show" : "hidden"}
      >
        <motion.div
          variants={cardVariants}
          className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/90 px-4 py-1.5 text-sm font-bold uppercase tracking-[0.12em] text-slate-900 shadow-xs backdrop-blur-sm"
        >
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: active.color }} />
          Palestra ao vivo · UX Design
        </motion.div>

        <div className="relative isolate mt-6 w-fit">
          <div
            aria-hidden="true"
            className="absolute -inset-x-16 -inset-y-10 z-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.92)_0%,rgba(255,255,255,0.65)_55%,transparent_80%)] blur-md"
          />
          <motion.h1
            variants={cardVariants}
            className="relative z-10 font-display text-[7.5rem] font-extrabold leading-[0.82] tracking-[-0.045em] drop-shadow-[0_1px_8px_rgba(255,255,255,0.95)]"
          >
            Ilh
            <span style={{ color: active.id === "vitoria" ? "#C2410C" : "#0F766E" }}>
              Ativa
            </span>
          </motion.h1>

          <motion.p
            variants={cardVariants}
            className="relative z-10 mt-6 max-w-xl rounded px-2 py-0.5 text-2xl font-medium leading-snug text-slate-800 [text-shadow:0_1px_2px_rgba(255,255,255,1)]"
          >
            UX Design aplicado à experiência do esportista nos espaços públicos de
            Ilhabela.
          </motion.p>
        </div>

        <motion.div variants={cardVariants} className="mt-8 flex flex-wrap gap-3">
          {[POLOS.vitoria, POLOS.leo].map((host) => (
            <span
              key={host.id}
              className={`flex items-center gap-3 rounded-2xl border-2 border-slate-200 bg-white/95 px-4 py-3 shadow-md backdrop-blur-md border-l-4 ${host.id === "vitoria" ? "border-l-orange-500" : "border-l-teal-500"}`}
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ background: host.color }}
              />
              <span>
                <span className="block font-display text-sm font-semibold">{host.name}</span>
                <span className="block text-sm font-semibold uppercase leading-snug tracking-[0.08em] text-slate-800">
                  {host.role}
                </span>
              </span>
            </span>
          ))}
        </motion.div>

        <motion.p
          variants={cardVariants}
          className="mt-8 inline-flex items-center gap-2 rounded bg-[#F5F4F0]/90 px-2 py-0.5 text-sm font-bold uppercase tracking-[0.12em] text-slate-900 backdrop-blur-sm [text-shadow:0_1px_2px_rgba(255,255,255,1)]"
        >
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: active.color }} />
          Ato 0 · Apresentações e agradecimentos
        </motion.p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={
          animationsEnabled
            ? { opacity: 1, scale: 1 }
            : { opacity: 0, scale: 0.9 }
        }
        transition={{ ...spring, delay: 0.1 }}
        className="relative flex h-full items-center justify-center"
      >
        <IlhaMap color={active.color} className="h-[540px] w-auto" />
        <div className="absolute bottom-4 right-0 rounded-2xl border border-slate-200/90 border-l-4 border-l-orange-500 bg-white/85 px-4 py-3 text-right shadow-[0_8px_24px_-6px_rgba(15,23,42,0.08)] backdrop-blur-md">
          <p className="font-display text-4xl font-extrabold leading-none">9</p>
          <p className="mt-1 text-sm font-bold uppercase tracking-[0.1em] text-slate-800">
            espaços públicos mapeados
          </p>
        </div>
      </motion.div>
    </div>
  );
}