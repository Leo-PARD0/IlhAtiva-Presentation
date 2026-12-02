import { useEffect, useState } from "react";
import { Clock3 } from "lucide-react";
import { actions } from "@/lib/presentationStore";

function formatDuration(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  return [hours, minutes, remainingSeconds]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
}

export default function ControllerHeader({ polo, startedAt }) {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    actions.startTimer();
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, []);

  const elapsed = startedAt
    ? Math.max(0, Math.floor((now - startedAt) / 1000))
    : 0;

  return (
    <header className="relative z-10 flex h-[clamp(46px,8.85dvh,68px)] shrink-0 items-center justify-between border-b border-border-subtle bg-surface-base/90 px-5 backdrop-blur-xl sm:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <span className="shrink-0 font-display text-xl font-extrabold tracking-tight">
          Ilh
          <span style={{ color: polo.id === "vitoria" ? "#C2410C" : "#0F766E" }}>
            Ativa
          </span>
        </span>
        <span className="flex items-center gap-2 rounded-full border border-border-subtle bg-white px-3 py-1.5 text-xs font-bold uppercase tracking-[0.08em] text-slate-800">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          sincronizado
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-2.5 rounded-control border border-border-subtle bg-white px-3.5 py-2">
        <Clock3 className="h-4 w-4 text-slate-600" aria-hidden="true" />
        <span
          className="font-mono text-lg font-bold tabular-nums tracking-[0.08em] text-petrol"
          aria-label="Tempo corrido da apresentação"
        >
          {formatDuration(elapsed)}
        </span>
      </div>
    </header>
  );
}
