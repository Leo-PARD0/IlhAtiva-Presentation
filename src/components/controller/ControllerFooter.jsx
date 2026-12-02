import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { actions } from "@/lib/presentationStore";

export default function ControllerFooter() {
  const [confirming, setConfirming] = useState(false);

  return (
    <button
      onClick={() => {
        if (confirming) {
          actions.reset();
          setConfirming(false);
          return;
        }
        setConfirming(true);
        window.setTimeout(() => setConfirming(false), 4000);
      }}
      className="flex min-h-10 items-center justify-center gap-2 rounded-control border border-border-subtle bg-surface-base px-3 text-xs font-bold uppercase tracking-[0.08em] text-slate-700 transition hover:border-border-default"
    >
      <RotateCcw className="h-4 w-4" aria-hidden="true" />
      {confirming ? "Toque de novo para reiniciar" : "Reiniciar"}
    </button>
  );
}
