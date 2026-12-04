import { motion } from "framer-motion";
import { POLOS } from "@/utils/presentationData";
import { cardVariants, staggerContainer } from "@/utils/motion";
import { useStageAnimationsEnabled } from "@/components/stage/StageAnimationContext";

export default function AudienceAnswersScene({
  topic,
  audienceVariables = {},
  audienceResponses = {},
  polo,
}) {
  const accent = POLOS[polo]?.color ?? POLOS.vitoria.color;
  const animationsEnabled = useStageAnimationsEnabled();
  const audienceTotal = audienceVariables.total_pessoas;

  return (
    <div className="flex h-full flex-col px-20 pb-2">
      <div className="flex shrink-0 items-end justify-between gap-8">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-2 rounded bg-[#F5F4F0]/90 px-2 py-0.5 text-sm font-bold uppercase tracking-[0.12em] text-slate-900 backdrop-blur-sm [text-shadow:0_1px_2px_rgba(255,255,255,1)]">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: accent }} />
            Ato 2 · Respostas do público
          </p>
          <h2 className="mt-3 max-w-5xl font-display text-[3.2rem] font-extrabold leading-none tracking-[-0.03em] drop-shadow-[0_1px_8px_rgba(255,255,255,0.95)]">
            {topic.title}
          </h2>
        </div>
        <p className="max-w-sm shrink-0 text-right text-sm leading-relaxed text-slate-700 [text-shadow:0_1px_10px_rgba(255,255,255,0.95)]">
          {audienceTotal == null
            ? "Defina o total da sala no slide anterior para calcular os gráficos."
            : audienceTotal > 0
              ? `${audienceTotal} pessoas na sala · respostas em proporção ao público`
              : "Informe um total maior que zero para calcular os gráficos."}
        </p>
      </div>

      <motion.div
        variants={staggerContainer(0.08)}
        initial="hidden"
        animate={animationsEnabled ? "show" : "hidden"}
        className="mt-8 grid min-h-0 flex-1 gap-5"
        style={{
          gridTemplateColumns: `repeat(${topic.questions.length}, minmax(0, 1fr))`,
        }}
      >
        {topic.questions.map((question, index) => {
          const count = Math.max(
            0,
            Math.trunc(
              Number(
                audienceVariables[question.variable] ??
                  audienceResponses[topic.id]?.[question.id],
              ) || 0,
            ),
          );
          const percentage = audienceTotal
            ? Math.round((count / audienceTotal) * 100)
            : null;
          const barWidth = Math.min(percentage ?? 0, 100);
          const questionAccent = index % 2 === 0 ? POLOS.vitoria.color : POLOS.leo.color;

          return (
            <motion.article
              key={question.id}
              variants={cardVariants}
              className="flex min-h-0 flex-col rounded-2xl border border-slate-200/90 border-t-4 bg-surface-base/90 p-6 shadow-[0_12px_32px_-8px_rgba(15,23,42,0.12)] backdrop-blur-md"
              style={{ borderTopColor: questionAccent }}
            >
              <p className="text-sm font-bold uppercase tracking-[0.12em] text-slate-600">
                Resposta 0{index + 1}
              </p>
              <div className="flex min-h-0 flex-1 items-center py-5">
                <p className="font-display text-xl font-semibold leading-snug text-slate-900">
                  {question.text}
                </p>
              </div>
              <div className="space-y-4 border-t border-slate-200 pt-4">
                <div className="flex items-end justify-between gap-3">
                  <motion.span
                    key={count}
                    initial={animationsEnabled ? { opacity: 0, y: 8 } : false}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className="font-display text-6xl font-extrabold leading-none tabular-nums text-slate-900"
                  >
                    {count}
                  </motion.span>
                  <span className="pb-1 text-right text-sm font-bold uppercase tracking-[0.1em] text-slate-600">
                    {count === 1 ? "pessoa" : "pessoas"}
                  </span>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs font-bold uppercase tracking-[0.08em] text-slate-600">
                    <span>Do total da sala</span>
                    <span>{percentage == null ? "—" : `${percentage}%`}</span>
                  </div>
                  <div
                    role="progressbar"
                    aria-label={`${count} de ${audienceTotal ?? "total não definido"} pessoas`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={barWidth}
                    className="h-2.5 overflow-hidden rounded-full bg-slate-200"
                  >
                    <div
                      className="h-full rounded-full transition-[width] duration-500"
                      style={{ width: `${barWidth}%`, background: questionAccent }}
                    />
                  </div>
                </div>
              </div>
            </motion.article>
          );
        })}
      </motion.div>
    </div>
  );
}
