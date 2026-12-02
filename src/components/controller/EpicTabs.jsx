import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { actions } from "@/lib/presentationStore";
import { EPICS } from "@/utils/presentationData";

export default function EpicTabs({ activeEpic, polo }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {EPICS.map((epic) => {
        const isActive = activeEpic === epic.id;
        return (
          <button
            key={epic.id}
            onClick={() => actions.setEpic(epic.id)}
            className={cn(
              "relative min-h-[84px] overflow-hidden rounded-card border px-3 py-2.5 text-left transition",
              isActive
                ? "border-transparent text-petrol"
                : "border-border-subtle bg-surface-base text-text-secondary hover:border-border-default",
            )}
          >
            {isActive ? (
              <motion.span
                layoutId="epic-tab"
                className="absolute inset-0"
                style={{
                  background: polo.soft,
                  boxShadow: `inset 0 0 0 1px ${polo.color}`,
                }}
                transition={{ type: "spring", stiffness: 350, damping: 25 }}
              />
            ) : null}
            <span className="relative block text-[9px] font-bold uppercase tracking-[0.22em] opacity-60">
              {epic.label}
            </span>
            <span className="relative mt-1 block font-display text-[13px] font-semibold leading-tight">
              {epic.title}
            </span>
            <span
              className={cn(
                "relative mt-1 block text-[10px] leading-tight",
                isActive ? "text-text-secondary" : "text-text-tertiary",
              )}
            >
              {epic.subtitle}
            </span>
          </button>
        );
      })}
    </div>
  );
}