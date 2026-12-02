import { actions } from "@/lib/presentationStore";
import { POLOS } from "@/utils/presentationData";

export default function PoloSwitch({ active }) {
  return (
    <div className="flex items-center rounded-control border border-border-subtle bg-surface-base p-1">
      {Object.values(POLOS).map((polo) => {
        const isActive = active === polo.id;
        return (
          <button
            key={polo.id}
            onClick={() => actions.setPolo(polo.id)}
            aria-pressed={isActive}
            className="flex min-h-10 items-center gap-2 rounded-full px-3 text-xs font-bold uppercase tracking-[0.08em] transition"
            style={
              isActive
                ? { background: polo.soft, color: polo.id === "vitoria" ? "#9A3412" : "#115E59" }
                : { color: "#475569" }
            }
          >
            <span className="h-2 w-2 rounded-full" style={{ background: polo.color }} />
            {polo.name}
          </button>
        );
      })}
    </div>
  );
}
