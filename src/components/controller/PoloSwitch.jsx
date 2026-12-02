import { cn } from "@/lib/utils";
import { actions } from "@/lib/presentationStore";
import { POLOS } from "@/utils/presentationData";

export default function PoloSwitch({ active }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {Object.values(POLOS).map((polo) => {
        const isActive = active === polo.id;
        return (
          <button
            key={polo.id}
            onClick={() => actions.setPolo(polo.id)}
            className={cn(
              "relative min-h-[72px] overflow-hidden rounded-card border p-3 text-left transition",
              isActive
                ? "shadow-card"
                : "border-border-subtle bg-surface-base hover:border-border-default",
            )}
            style={
              isActive
                ? { background: polo.soft, borderColor: polo.color }
                : undefined
            }
          >
            <span
              className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.1em]"
              style={{ color: polo.id === "vitoria" ? "#C2410C" : "#0F766E" }}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: polo.color }}
              />
              {polo.name}
            </span>
            <span className="mt-1 block text-sm font-medium leading-snug text-slate-800">
              {polo.role}
            </span>
          </button>
        );
      })}
    </div>
  );
}