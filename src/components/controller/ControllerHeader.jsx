import { useEffect, useState } from "react";
import { Clock3 } from "lucide-react";
import { actions, hydrate } from "@/lib/presentationStore";

function formatDuration(seconds, signed = false) {
  const absoluteSeconds = Math.abs(seconds);
  const hours = Math.floor(absoluteSeconds / 3600);
  const minutes = Math.floor((absoluteSeconds % 3600) / 60);
  const remainingSeconds = absoluteSeconds % 60;
  const sign = signed && seconds < 0 ? "-" : signed && seconds > 0 ? "+" : "";

  return sign + [hours, minutes, remainingSeconds]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
}

export default function ControllerHeader({
  polo,
  startedAt,
  actId,
  actLabel,
  actTimer,
  scheduleBalanceSeconds,
}) {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    hydrate();
    actions.startTimer();
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, []);

  const elapsed = startedAt
    ? Math.max(0, Math.floor((now - startedAt) / 1000))
    : 0;
  const actElapsed = actTimer
    ? actTimer.finishedAt == null
      ? Math.max(0, Math.floor((now - actTimer.startedAt) / 1000))
      : actTimer.elapsedSeconds
    : 0;
  const actRemaining = actTimer
    ? actTimer.plannedSeconds - actElapsed
    : 0;
  const currentOverrun =
    actTimer?.finishedAt == null && actTimer
      ? Math.max(0, actElapsed - actTimer.plannedSeconds)
      : 0;
  const balance =
    (scheduleBalanceSeconds ?? 0) +
    currentOverrun;
  const isBehindSchedule = balance > 0;

  return (
    <header className="relative z-10 flex h-[clamp(54px,9dvh,76px)] shrink-0 items-center justify-between gap-3 border-b border-border-subtle bg-surface-base/90 px-4 backdrop-blur-xl sm:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <span className="shrink-0 font-display text-xl font-extrabold tracking-tight">
          Ilh
          <span style={{ color: polo.id === "vitoria" ? "#C2410C" : "#0F766E" }}>
            Ativa
          </span>
        </span>
        <span className="hidden items-center gap-2 rounded-full border border-border-subtle bg-surface-base px-3 py-1.5 text-xs font-bold uppercase tracking-[0.08em] text-slate-800 md:flex">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          sincronizado
        </span>
      </div>

      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <div className="min-w-[58px] text-center sm:min-w-[88px]">
          <span className="block truncate text-[8px] font-bold uppercase tracking-wide text-slate-600 sm:text-[10px]">
            {actLabel ?? `Ato ${actId}`}
          </span>
          <span
            className={`font-mono text-xs font-bold tabular-nums sm:text-sm ${
              actTimer && actRemaining <= 0 ? "text-red-600" : "text-emerald-700"
            }`}
            aria-label={`Tempo restante do ${actLabel ?? `Ato ${actId}`}`}
          >
            {formatDuration(actRemaining, actRemaining < 0)}
          </span>
        </div>

        <div className="flex min-w-[78px] flex-col items-center rounded-control border border-border-subtle bg-surface-base px-1.5 py-1 sm:min-w-[132px] sm:px-3.5 sm:py-1.5">
          <span className="flex items-center gap-1 text-[8px] font-bold uppercase tracking-wide text-slate-600 sm:text-[10px]">
            <Clock3 className="h-3 w-3" aria-hidden="true" />
            Total
          </span>
          <span
            className={`font-mono text-sm font-bold tabular-nums tracking-wide sm:text-lg ${
              isBehindSchedule ? "text-red-600" : "text-emerald-700"
            }`}
            aria-label="Tempo corrido da apresentação"
          >
            {formatDuration(elapsed)}
          </span>
        </div>

        <div className="min-w-[58px] text-center sm:min-w-[92px]">
          <span className="block text-[8px] font-bold uppercase tracking-wide text-slate-600 sm:text-[10px]">
            {balance > 0 ? "Atraso" : balance < 0 ? "Adiantado" : "No prazo"}
          </span>
          <span
            className={`font-mono text-xs font-bold tabular-nums sm:text-sm ${
              isBehindSchedule ? "text-red-600" : "text-emerald-700"
            }`}
            aria-label={
              isBehindSchedule
                ? "Atraso acumulado"
                : balance < 0
                  ? "Adiantamento acumulado"
                  : "Apresentação no prazo"
            }
          >
            {formatDuration(balance, true)}
          </span>
        </div>
      </div>
    </header>
  );
}
