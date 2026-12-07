import { motion } from "framer-motion";
import { TicketCheck } from "lucide-react";
import { usePresentation } from "@/lib/presentationStore";
import { POLOS, SCENE_CONTENT } from "@/utils/presentationData";
import { cardVariants, staggerContainer } from "@/utils/motion";
import { useStageAnimationsEnabled } from "@/components/stage/StageAnimationContext";
import { getLastRaffleDrawWinners } from "@/lib/raffle";

function getWinnerLabel(winner, content) {
  if (winner.kind === "coordinate") {
    return `${content.coordinatePrefix} ${winner.row} · ${content.coordinateJoiner} ${winner.column}`;
  }

  return [winner.name, winner.surname].filter(Boolean).join(" ");
}

export default function RaffleResultsScene({ polo }) {
  const state = usePresentation();
  const animationsEnabled = useStageAnimationsEnabled();
  const accent = POLOS[polo]?.color ?? POLOS.leo.color;
  const content = SCENE_CONTENT["6.2"];
  const winners = getLastRaffleDrawWinners(state.raffle);

  return (
    <div className="flex h-full flex-col px-20 py-8">
      <header className="shrink-0 text-center">
        <p className="inline-flex items-center gap-2 rounded-full bg-[#F5F4F0]/90 px-4 py-1 text-sm font-bold uppercase tracking-[0.14em] text-slate-800">
          <span className="h-2 w-2 rounded-full" style={{ background: accent }} />
          {content.eyebrow}
        </p>
        <h1 className="mt-3 font-display text-6xl font-extrabold tracking-tight text-petrol">
          {content.title}
        </h1>
      </header>

      {winners.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <TicketCheck className="h-16 w-16 text-slate-500" aria-hidden="true" />
          <h2 className="mt-5 font-display text-3xl font-bold text-petrol">
            {content.waitingTitle}
          </h2>
          <p className="mt-2 text-lg text-slate-700">{content.waitingMessage}</p>
        </div>
      ) : (
        <>
          <p className="mt-2 shrink-0 text-center text-lg font-semibold text-slate-700">
            {winners.length} {content.winnerCountLabel}
          </p>
          <motion.div
            variants={staggerContainer(0.08)}
            initial="hidden"
            animate={animationsEnabled ? "show" : "hidden"}
            className="mt-6 grid min-h-0 flex-1 auto-rows-min grid-cols-2 content-center gap-5 overflow-y-auto"
            aria-live="polite"
          >
            {winners.map((winner, index) => (
              <motion.article
                key={`${winner.id}-${index}`}
                variants={cardVariants}
                className="flex min-h-[112px] items-center gap-5 rounded-2xl border border-white/80 bg-surface-base/90 px-7 py-5 shadow-card"
              >
                <span
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full font-display text-2xl font-extrabold text-white"
                  style={{ background: accent }}
                >
                  {index + 1}
                </span>
                <h2 className="min-w-0 break-words font-display text-3xl font-bold leading-tight text-petrol">
                  {getWinnerLabel(winner, content)}
                </h2>
              </motion.article>
            ))}
          </motion.div>
        </>
      )}
    </div>
  );
}
