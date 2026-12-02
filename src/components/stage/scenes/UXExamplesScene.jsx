import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { POLOS } from "@/utils/presentationData";
import { cardVariants, staggerContainer } from "@/utils/motion";
import { useStageAnimationsEnabled } from "@/components/stage/StageAnimationContext";

const EXAMPLES = [
  {
    title: "O carro",
    copy: "O carro que vocês usam foi pensado para entregar uma experiência: conforto, segurança e controles ao alcance.",
  },
  {
    title: "Esta apresentação",
    copy: "Esta apresentação foi pensada para apresentar uma experiência: ritmo, imagens e participação conduzem a atenção.",
  },
  {
    title: "A praça",
    copy: "Uma praça bem sinalizada ajuda você a encontrar a quadra e chegar com mais tranquilidade.",
  },
  {
    title: "O café",
    copy: "Em um café, o caminho da fila ao pedido pode ser simples e acolhedor — e muda como você se sente no lugar.",
  },
];

export default function UXExamplesScene({ reveal = 0, polo }) {
  const accent = POLOS[polo]?.color ?? POLOS.leo.color;
  const animationsEnabled = useStageAnimationsEnabled();

  return (
    <div className="flex h-full flex-col px-20 pb-2">
      <div className="flex shrink-0 items-end justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.12em] text-slate-700">
            UX além do software
          </p>
          <h2 className="mt-3 font-display text-[3.4rem] font-extrabold leading-none tracking-[-0.03em]">
            Experiências do cotidiano
          </h2>
        </div>
        <p className="text-right text-sm text-slate-700">
          {Math.min(reveal, EXAMPLES.length)} de {EXAMPLES.length} exemplos
        </p>
      </div>

      <motion.div
        variants={staggerContainer(0.08)}
        initial="hidden"
        animate={animationsEnabled ? "show" : "hidden"}
        className="mt-8 grid flex-1 grid-cols-2 grid-rows-2 gap-5"
      >
        {EXAMPLES.map((example, index) => {
          const active = index < reveal;

          return (
            <motion.article
              key={example.title}
              variants={cardVariants}
              className={cn(
                "flex flex-col justify-center rounded-2xl border border-slate-200/90 border-l-4 bg-white/90 p-7 shadow-[0_8px_24px_-6px_rgba(15,23,42,0.08)] backdrop-blur-md",
                active ? "" : "border-dashed border-l-slate-300",
              )}
              style={{ borderLeftColor: active ? accent : undefined }}
              aria-live="polite"
            >
              {active ? (
                <>
                  <p className="font-display text-2xl font-bold text-slate-950">
                    {example.title}
                  </p>
                  <p className="mt-3 text-lg leading-relaxed text-slate-700">
                    {example.copy}
                  </p>
                </>
              ) : (
                <p className="text-center text-sm font-bold uppercase tracking-[0.12em] text-slate-500">
                  Próximo exemplo
                </p>
              )}
            </motion.article>
          );
        })}
      </motion.div>
    </div>
  );
}
