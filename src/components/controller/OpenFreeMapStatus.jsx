import useOpenFreeMapStatus from "@/hooks/useOpenFreeMapStatus";

const STATUS_PRESENTATION = {
  checking: {
    label: "Mapa: verificando",
    color: "bg-amber-500",
    surface: "border-amber-200 bg-amber-50 text-amber-900",
  },
  connected: {
    label: "Mapa: online · sem chave",
    color: "bg-emerald-500",
    surface: "border-emerald-200 bg-emerald-50 text-emerald-900",
  },
  timeout: {
    label: "Mapa: sem resposta",
    color: "bg-orange-500",
    surface: "border-orange-200 bg-orange-50 text-orange-900",
  },
  unavailable: {
    label: "Mapa: offline",
    color: "bg-orange-500",
    surface: "border-orange-200 bg-orange-50 text-orange-900",
  },
};

export default function OpenFreeMapStatus() {
  const status = useOpenFreeMapStatus();
  const presentation =
    STATUS_PRESENTATION[status.state] ?? STATUS_PRESENTATION.unavailable;

  return (
    <span
      className={`flex max-w-[170px] shrink-0 items-center gap-1.5 rounded-full border px-2 py-1 text-[10px] font-bold uppercase tracking-[0.04em] ${presentation.surface}`}
      title={status.detail || presentation.label}
      role="status"
      aria-live="polite"
    >
      <span
        className={`h-1.5 w-1.5 shrink-0 rounded-full ${presentation.color} ${
          status.state === "checking" ? "animate-pulse" : ""
        }`}
        aria-hidden="true"
      />
      <span className="truncate">{presentation.label}</span>
    </span>
  );
}
