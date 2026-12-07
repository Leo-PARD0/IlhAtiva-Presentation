import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { EPICS } from "@/utils/presentationData";
import { spring } from "@/utils/motion";

export default function SportProgressBar({ epic = 0, color = "#FF8800", className }) {
  const acts = EPICS.filter(
    (item) => Number(item.id) >= 0 && Number(item.id) <= 4,
  );
  const activeIndex = Math.min(
    acts.length - 1,
    Math.max(
      0,
      EPICS.findIndex((item) => String(item.id) === String(epic)),
    ),
  );
  const progress = (activeIndex / (acts.length - 1)) * 100;

  return (
    <div className={cn("relative px-20 pb-7 pt-4", className)}>
      <div className="relative h-12">
        <div className="absolute inset-x-0 top-7 h-[3px] rounded-full bg-[#0C2127]/10" />
        <motion.div
          className="absolute left-0 top-7 h-[3px] rounded-full"
          style={{ background: color }}
          initial={false}
          animate={{ width: `${progress}%` }}
          transition={spring}
        />

        {acts.map((act, index) => {
          const left = (index / (acts.length - 1)) * 100;
          const done = index <= activeIndex;
          return (
            <span
              key={act.id}
              className="absolute top-7 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{
                left: `${left}%`,
                background: done ? color : "var(--surface-light)",
                boxShadow: "0 0 0 2px #D9D9BF",
              }}
            />
          );
        })}

        <motion.span
          className="absolute top-0 -translate-x-1/2"
          initial={false}
          animate={{ left: `${progress}%` }}
          transition={spring}
        >
          <span
            className="block h-3.5 w-3.5 rounded-full border-2 border-border-default"
            style={{ background: color }}
          />
        </motion.span>
      </div>

      <div className="flex items-center justify-between">
        {acts.map((act, index) => {
          const isActive = index === activeIndex;
          return (
            <span
              key={act.id}
              className={cn(
                "inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[0.1em] text-slate-600 transition-colors [text-shadow:0_1px_2px_rgba(255,255,255,1)]",
              )}
              style={isActive ? { color: "#0F172A" } : undefined}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ background: isActive ? "#EA580C" : index % 2 === 0 ? "#C2410C" : "#0F766E" }}
              />
              {String(act.id) === "0" ? "Agradecimentos" : act.title}
            </span>
          );
        })}
      </div>
    </div>
  );
}