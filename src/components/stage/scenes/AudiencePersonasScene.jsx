import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CircleDot, Sparkles } from "lucide-react";
import { POLOS, ARCHETYPES, AUDIENCE_RESPONSE_VARIABLES } from "@/utils/presentationData";
import { calculateAudiencePersonas } from "@/utils/audiencePersonaCalculations";
import { cardVariants, staggerContainer } from "@/utils/motion";
import { useStageAnimationsEnabled } from "@/components/stage/StageAnimationContext";

const AXIS_LABELS = {
  coletivo: "Esporte coletivo",
  outdoor_infra: "Outdoor e infraestrutura",
};

function PersonaCard({ persona, index, color }) {
  const axisLabel = AXIS_LABELS[persona.eixo] ?? persona.eixo;

  return (
    <motion.article
      variants={cardVariants}
      className="flex min-h-0 flex-col rounded-3xl border border-slate-200/90 bg-surface-base/90 p-7 shadow-[0_16px_40px_-12px_rgba(15,23,42,0.16)] backdrop-blur-md"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p
            className="text-sm font-bold uppercase tracking-[0.14em]"
            style={{ color }}
          >
            Persona 0{index + 1} · {axisLabel}
          </p>
          <h3 className="mt-2 font-display text-3xl font-extrabold leading-tight text-slate-900">
            {persona.nome}
          </h3>
          <p className="mt-1 text-sm font-bold uppercase tracking-[0.1em] text-slate-600">
            {persona.subtitulo}
          </p>
        </div>
        <span
          className="shrink-0 rounded-full px-4 py-2 text-sm font-extrabold tabular-nums"
          style={{ background: `${color}20`, color }}
        >
          {persona.aderencia}% aderência
        </span>
      </div>

      <p className="mt-5 text-base leading-relaxed text-slate-700">
        {persona.descricao_base}
      </p>

      <div className="mt-5 grid grid-cols-2 gap-4">
        <div className="rounded-2xl bg-slate-100/80 px-4 py-3">
          <p className="text-xs font-bold uppercase tracking-[0.1em] text-slate-600">
            Faixa etária
          </p>
          <p className="mt-1 font-display text-lg font-bold text-slate-900">
            {persona.faixaEtaria}
          </p>
        </div>
        <div className="rounded-2xl bg-slate-100/80 px-4 py-3">
          <p className="text-xs font-bold uppercase tracking-[0.1em] text-slate-600">
            Frequência
          </p>
          <p className="mt-1 font-display text-lg font-bold text-slate-900">
            {persona.frequencia}
          </p>
        </div>
      </div>

      <div className="mt-5">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-700">
          Principais dores · respostas da sala
        </p>
        <div className="mt-3 space-y-3">
          {persona.dores.map((pain) => (
            <div key={`${pain.variavel}-${pain.texto}`}>
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm leading-snug text-slate-700">{pain.texto}</p>
                <span className="shrink-0 font-display text-sm font-extrabold tabular-nums text-slate-900">
                  {pain.porcentagem}%
                </span>
              </div>
              <div
                role="progressbar"
                aria-label={`${pain.texto}: ${pain.porcentagem}%`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={pain.porcentagem}
                className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-200"
              >
                <div
                  className="h-full rounded-full transition-[width] duration-500"
                  style={{ width: `${pain.porcentagem}%`, background: color }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div
        className="mt-auto rounded-2xl border-l-4 bg-slate-50 px-4 py-3"
        style={{ borderLeftColor: color }}
      >
        <p className="text-xs font-bold uppercase tracking-[0.1em] text-slate-600">
          Foco da solução
        </p>
        <p className="mt-1 text-sm font-semibold leading-relaxed text-slate-800">
          {persona.foco_solucao}
        </p>
      </div>
    </motion.article>
  );
}

function ProcessingScene({ totalPeople }) {
  const orbitLabels = ["Q1", "Q3", "Q5", "Q8"];

  return (
    <motion.div
      key="processing"
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.03, filter: "blur(8px)" }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="absolute inset-0 flex flex-col items-center justify-center px-16 pb-8 text-center"
    >
      <div className="relative flex h-56 w-56 items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 14, ease: "linear", repeat: Infinity }}
          className="absolute inset-2 rounded-full border border-dashed border-slate-400/70"
        />
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 19, ease: "linear", repeat: Infinity }}
          className="absolute inset-7 rounded-full border border-slate-300/80"
        />
        <div className="relative flex h-24 w-24 items-center justify-center rounded-full border border-white/80 bg-surface-base/95 text-[#C2410C] shadow-[0_12px_35px_-10px_rgba(15,23,42,0.3)]">
          <CircleDot className="h-14 w-14" strokeWidth={1.6} aria-hidden="true" />
        </div>
        {orbitLabels.map((label, index) => (
          <motion.span
            key={label}
            animate={{ y: [0, -5, 0], opacity: [0.7, 1, 0.7] }}
            transition={{
              duration: 1.8,
              delay: index * 0.2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-[10px] font-extrabold tracking-wide text-slate-700 shadow-sm"
            style={{
              top: index < 2 ? "0.5rem" : "auto",
              bottom: index >= 2 ? "0.5rem" : "auto",
              left: index % 2 === 0 ? "0.5rem" : "auto",
              right: index % 2 === 1 ? "0.5rem" : "auto",
            }}
          >
            {label}
          </motion.span>
        ))}
      </div>

      <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-surface-base/90 px-4 py-2 text-xs font-extrabold uppercase tracking-[0.16em] text-slate-700 shadow-sm">
        <Sparkles className="h-4 w-4 text-[#C2410C]" aria-hidden="true" />
        Dados em processamento
      </p>
      <h2 className="mt-4 font-display text-4xl font-extrabold tracking-[-0.03em] text-slate-900">
        Cruzando respostas e arquétipos
      </h2>
      <p className="mt-2 text-base font-semibold text-slate-700">
        {AUDIENCE_RESPONSE_VARIABLES.length} variáveis · {ARCHETYPES.length} arquétipos · 2 personas
      </p>
      <div className="mt-7 h-2 w-[28rem] max-w-full overflow-hidden rounded-full bg-slate-200">
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 2, ease: "easeInOut" }}
          className="h-full origin-left rounded-full bg-gradient-to-r from-[#FF8800] to-[#19E6CE]"
        />
      </div>
      <p className="mt-3 text-sm font-medium text-slate-600">
        Base de {totalPeople.toLocaleString("pt-BR")} pessoas na sala
      </p>
    </motion.div>
  );
}

export default function AudiencePersonasScene({ audienceVariables = {} }) {
  const animationsEnabled = useStageAnimationsEnabled();
  const [isProcessing, setIsProcessing] = useState(animationsEnabled);
  const { cards, totalPeople } = calculateAudiencePersonas(
    ARCHETYPES,
    audienceVariables,
    AUDIENCE_RESPONSE_VARIABLES,
  );
  const totalConfigured = audienceVariables.total_pessoas != null;

  useEffect(() => {
    if (!animationsEnabled) {
      setIsProcessing(false);
      return undefined;
    }

    setIsProcessing(true);
    const timer = window.setTimeout(() => setIsProcessing(false), 2000);
    return () => window.clearTimeout(timer);
  }, [animationsEnabled]);

  return (
    <div className="relative h-full">
      <AnimatePresence mode="wait" initial={false}>
        {isProcessing ? (
          <ProcessingScene key="processing" totalPeople={totalPeople} />
        ) : (
          <motion.div
            key="personas"
            initial={animationsEnabled ? { opacity: 0, y: 18 } : false}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="absolute inset-0 flex flex-col px-20 pb-2"
          >
            <div className="flex shrink-0 items-end justify-between gap-8">
              <div>
                <p className="inline-flex items-center gap-2 rounded bg-[#F5F4F0]/90 px-2 py-0.5 text-sm font-bold uppercase tracking-[0.12em] text-slate-900 backdrop-blur-sm [text-shadow:0_1px_2px_rgba(255,255,255,1)]">
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: POLOS.vitoria.color }} />
                  Ato 2 · Retrato da plateia
                </p>
                <h2 className="mt-3 font-display text-[3.2rem] font-extrabold leading-none tracking-[-0.03em] drop-shadow-[0_1px_8px_rgba(255,255,255,0.95)]">
                  Duas personas que representam a sala
                </h2>
              </div>
              <p className="shrink-0 rounded-full border border-slate-200/80 bg-surface-base/90 px-4 py-2 text-sm font-bold text-slate-800 shadow-xs backdrop-blur-sm">
                Base: {totalConfigured ? totalPeople.toLocaleString("pt-BR") : "—"} pessoas
              </p>
            </div>

            {totalPeople === 0 ? (
              <p className="mt-3 shrink-0 text-sm font-semibold text-slate-700">
                Informe um total maior que zero e registre as respostas para calcular as personas.
              </p>
            ) : null}

            <motion.div
              variants={staggerContainer(0.12)}
              initial="hidden"
              animate={animationsEnabled ? "show" : "hidden"}
              className="mt-6 grid min-h-0 flex-1 grid-cols-2 gap-6"
            >
              {cards.map((persona, index) => (
                <PersonaCard
                  key={persona.id}
                  persona={persona}
                  index={index}
                  color={index === 0 ? POLOS.vitoria.color : POLOS.leo.color}
                />
              ))}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
