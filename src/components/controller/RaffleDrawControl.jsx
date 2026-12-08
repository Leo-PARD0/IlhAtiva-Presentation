import { useEffect, useMemo, useState } from "react";
import { Dices } from "lucide-react";
import { actions } from "@/lib/presentationStore";
import {
  getAvailableRaffleCandidates,
  getRaffleCandidates,
} from "@/lib/raffle";

function winnerSummary(winner) {
  if (winner.kind === "coordinate") {
    return `Fileira ${winner.row} · coluna ${winner.column}`;
  }
  const name = [winner.name, winner.surname].filter(Boolean).join(" ");
  return winner.phoneSuffix ? `${name} ···· ${winner.phoneSuffix}` : name;
}

function candidateLabel(candidate) {
  if (candidate.kind === "coordinate") {
    return `Fileira ${candidate.row} · coluna ${candidate.column}`;
  }
  const name = [candidate.name, candidate.surname].filter(Boolean).join(" ");
  return candidate.phoneSuffix ? `${name} ··${candidate.phoneSuffix}` : name;
}

export default function RaffleDrawControl({ raffle }) {
  const allCandidates = useMemo(() => getRaffleCandidates(raffle), [raffle]);
  const candidates = useMemo(
    () => getAvailableRaffleCandidates(raffle),
    [raffle],
  );
  const usedCount = allCandidates.length - candidates.length;
  const [countDraft, setCountDraft] = useState(String(raffle.winnerCount ?? 1));

  useEffect(() => {
    setCountDraft(
      candidates.length > 0 ? String(raffle.winnerCount ?? 1) : "0",
    );
  }, [candidates.length, raffle.winnerCount]);

  const count = Number(countDraft);
  const validCount =
    Number.isInteger(count) &&
    count >= 1 &&
    count <= candidates.length &&
    count === raffle.winnerCount;
  const canDraw = candidates.length > 0 && validCount;

  const changeCount = (value) => {
    setCountDraft(value);
    const nextCount = Number(value);
    if (
      value &&
      Number.isInteger(nextCount) &&
      nextCount >= 1 &&
      nextCount <= candidates.length
    ) {
      actions.setRaffleWinnerCount(nextCount);
    }
  };

  const draw = () => {
    if (canDraw) {
      actions.drawRaffle();
    }
  };

  return (
    <div className="flex h-full w-[640px] shrink-0 items-stretch gap-2">
      <section className="flex h-full w-[220px] shrink-0 flex-col justify-between rounded-card border border-border-subtle bg-surface-base px-3 py-2">
        <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-slate-700">
          Quantidade de ganhadores
        </span>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={candidates.length > 0 ? "1" : "0"}
            max={Math.max(candidates.length, 1)}
            step="1"
            value={countDraft}
            onChange={(event) => changeCount(event.currentTarget.value)}
            disabled={candidates.length === 0}
            aria-label="Quantidade de ganhadores"
            className="h-8 w-20 rounded-control border border-border-default bg-surface-light px-2 text-center font-display text-lg font-bold tabular-nums text-petrol focus:border-brand-secondary focus:outline-none disabled:opacity-50"
          />
          <span className="text-[10px] text-slate-600">
            {candidates.length} disponíveis
          </span>
        </div>
      </section>

      <button
        type="button"
        onClick={draw}
        disabled={!canDraw}
        aria-label={
          canDraw
            ? `Sortear ${count} ${count === 1 ? "ganhador" : "ganhadores"}`
            : "Configure participantes na cena anterior para sortear"
        }
        title={
          canDraw
            ? "Sortear ganhadores"
            : "Configure participantes na cena 6.1 para habilitar o sorteio"
        }
        className="flex h-full w-[152px] shrink-0 flex-col items-center justify-center gap-2 rounded-card bg-[#F97316] px-3 text-white shadow-card transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:bg-orange-300 disabled:shadow-none"
      >
        <Dices className="h-8 w-8" aria-hidden="true" />
        <span className="font-display text-sm font-extrabold uppercase leading-tight">
          Sortear agora
        </span>
        <span className="text-[10px] font-semibold">
          {validCount
            ? `${count} ${count === 1 ? "ganhador" : "ganhadores"}`
            : "Configure participantes"}
        </span>
      </button>

      <section className="flex h-full min-w-0 flex-1 flex-col rounded-card border border-border-subtle bg-surface-base px-3 py-2">
        <div className="flex shrink-0 items-center justify-between gap-1">
          <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-slate-700">
            Possibilidades · {candidates.length}
          </span>
          <button
            type="button"
            onClick={actions.resetRafflePossibilities}
            disabled={usedCount === 0}
            data-keyboard-ignore
            className="shrink-0 text-[9px] font-bold uppercase text-teal-800 underline underline-offset-2 disabled:cursor-not-allowed disabled:text-slate-400 disabled:no-underline"
          >
            Reiniciar possibilidades
          </button>
        </div>
        <div
          role="list"
          aria-label="Possibilidades disponíveis para sorteio"
          className="mt-1 flex min-h-0 flex-1 flex-wrap content-start gap-1 overflow-y-auto"
        >
          {candidates.length > 0 ? (
            candidates.map((candidate) => (
              <span
                key={candidate.id}
                role="listitem"
                title={candidateLabel(candidate)}
                className="h-fit max-w-full truncate rounded-full bg-slate-100 px-2 py-0.5 text-[9px] font-semibold text-slate-800"
              >
                {candidateLabel(candidate)}
              </span>
            ))
          ) : (
            <span className="text-[10px] text-slate-600">
              Todas as possibilidades foram sorteadas. Reinicie para começar de
              novo.
            </span>
          )}
        </div>
        {raffle.winners.length > 0 ? (
          <div
            className="mt-1 flex max-h-6 shrink-0 items-center gap-1 overflow-x-auto"
            aria-live="polite"
          >
            <span className="shrink-0 text-[9px] font-bold uppercase text-slate-600">
              Sorteados {raffle.winners.length}/{allCandidates.length}
            </span>
            {raffle.winners.slice(-3).map((winner, index) => (
              <span
                key={`${winner.id}-${raffle.winners.length - 3 + index}`}
                title={winnerSummary(winner)}
                className="h-fit max-w-[110px] shrink-0 truncate rounded-full bg-orange-100 px-2 py-0.5 text-[9px] font-semibold text-slate-800"
              >
                {winnerSummary(winner)}
              </span>
            ))}
          </div>
        ) : (
          <span className="mt-1 shrink-0 truncate text-[9px] text-slate-600">
            Configure participantes na cena 6.1.
          </span>
        )}
      </section>
    </div>
  );
}
