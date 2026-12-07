import { motion } from "framer-motion";
import logo3d from "@/assets/Logo3d.png";
import { cn } from "@/lib/utils";
import { METRICS, POLOS, SCENE_CONTENT } from "@/utils/presentationData";
import { useStageAnimationsEnabled } from "@/components/stage/StageAnimationContext";

function PersonGlyph({ color }) {
  return (
    <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden="true">
      <circle cx="12" cy="7" r="4" fill={color} />
      <path d="M3 21c.8-4.5 4.4-7.5 9-7.5s8.2 3 9 7.5H3Z" fill={color} />
    </svg>
  );
}

function PeopleChart({ stat, accent }) {
  const animationsEnabled = useStageAnimationsEnabled();
  const subsetPercentage =
    (stat.percentage * (stat.subset?.percentage ?? 0)) / 100;

  return (
    <div className="flex h-full min-h-0 flex-col items-center">
      <div
        className="grid h-[60%] w-full grid-cols-5 grid-rows-2 place-items-center gap-1"
        role="img"
        aria-label={`${stat.value} — ${stat.description}${
          stat.subset
            ? ` ${stat.subset.value} ${stat.subset.legend}`
            : ""
        }`}
      >
        {Array.from({ length: 10 }, (_, index) => {
          const fill = Math.max(0, Math.min(1, stat.percentage / 10 - index));
          const subsetFill = Math.max(
            0,
            Math.min(1, subsetPercentage / 10 - index),
          );
          const subsetFillRatio = fill > 0 ? subsetFill / fill : 0;
          const delay = animationsEnabled ? index * 0.055 : 0;

          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: animationsEnabled ? 0.3 : 0, delay }}
              className="relative aspect-square w-full max-w-[3.5rem]"
            >
              <PersonGlyph color="#CBD5E1" />
              {fill > 0 ? (
                <motion.div
                  initial={{ height: "0%" }}
                  animate={{ height: `${fill * 100}%` }}
                  transition={{
                    duration: animationsEnabled ? 0.55 : 0,
                    delay,
                    ease: [0.2, 0.8, 0.2, 1],
                  }}
                  className="absolute inset-x-0 bottom-0 overflow-hidden"
                >
                  <div className="absolute bottom-0 aspect-square w-full max-w-[3.5rem]">
                    <PersonGlyph color={accent} />
                  </div>
                  {subsetFill > 0 ? (
                    <motion.div
                      initial={{ height: "0%" }}
                      animate={{ height: `${subsetFillRatio * 100}%` }}
                      transition={{
                        duration: animationsEnabled ? 0.55 : 0,
                        delay,
                        ease: [0.2, 0.8, 0.2, 1],
                      }}
                      className="absolute inset-x-0 bottom-0 overflow-hidden"
                    >
                      <div className="absolute bottom-0 aspect-square w-full max-w-[3.5rem]">
                        <PersonGlyph color={POLOS.vitoria.color} />
                      </div>
                    </motion.div>
                  ) : null}
                </motion.div>
              ) : null}
            </motion.div>
          );
        })}
      </div>
      <p
        className={cn(
          "flex h-[40%] flex-col items-center justify-center font-display font-extrabold leading-none tracking-[-0.05em]",
          stat.subset ? "text-4xl" : "text-5xl",
        )}
      >
        {stat.value}
        {stat.subset ? (
          <span
            className="mt-2 flex items-center gap-1.5 font-body text-xs font-bold leading-tight tracking-normal"
            style={{ color: POLOS.vitoria.color }}
          >
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: POLOS.vitoria.color }}
            />
            {stat.subset.value} {stat.subset.legend}
          </span>
        ) : null}
      </p>
    </div>
  );
}

function MetricSlot({ metric, active, accent }) {
  const animationsEnabled = useStageAnimationsEnabled();
  const stat = metric.stat;
  const faceClass =
    "absolute inset-0 overflow-hidden rounded-card border border-slate-200/90 border-l-4 bg-surface-base shadow-[0_8px_24px_-6px_rgba(15,23,42,0.12)]";

  return (
    <div className="relative h-full w-full [perspective:1200px]">
      <motion.div
        initial={false}
        animate={{ rotateY: active ? 180 : 0 }}
        transition={{
          duration: animationsEnabled ? 0.85 : 0,
          ease: [0.22, 0.61, 0.36, 1],
        }}
        style={{ transformStyle: "preserve-3d" }}
        className="relative h-full w-full"
      >
        <div
          aria-hidden={active}
          className={cn(faceClass, "flex items-center justify-center")}
          style={{ backfaceVisibility: "hidden", borderLeftColor: accent }}
        >
          <img
            src={logo3d}
            alt=""
            draggable="false"
            className="h-[62%] w-[62%] object-contain"
          />
        </div>
        <div
          aria-hidden={!active}
          className={faceClass}
          style={{
            backfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
            borderLeftColor: accent,
          }}
        >
          <div className="grid h-full grid-rows-3 p-5">
            <div className="flex items-center justify-center border-b border-slate-200/80 px-2 text-center">
              <p className="font-display text-2xl font-bold leading-tight">
                {metric.title}
              </p>
            </div>
            <div className="min-h-0">
              <PeopleChart stat={stat} accent={accent} />
            </div>
            <div className="flex min-h-0 flex-col items-center justify-center border-t border-slate-200/80 px-4 text-center text-slate-700">
              <p className="text-base leading-snug">{stat.description}</p>
              {stat.subset ? (
                <p className="mt-2 text-sm leading-snug">
                  {stat.subset.description}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default function DataRealityScene({ reveal = 0, polo }) {
  const accent = POLOS[polo]?.color ?? POLOS.leo.color;
  const content = SCENE_CONTENT["1.6"];

  return (
    <div className="flex h-full flex-col px-20 pb-2">
      <div className="flex shrink-0 items-end justify-between">
        <div>
          <p className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[0.12em] text-slate-800 [text-shadow:0_1px_2px_rgba(255,255,255,1)]">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: accent }} />
            {content.eyebrow}
          </p>
          <h2 className="mt-3 font-display text-[3.4rem] font-extrabold leading-none tracking-[-0.03em] drop-shadow-[0_1px_8px_rgba(255,255,255,0.95)]">
            {content.title}
          </h2>
        </div>
        <p className="text-right text-sm text-slate-700 [text-shadow:0_1px_10px_rgba(255,255,255,0.95)]">
          {Math.min(reveal, METRICS.length)} de {METRICS.length}{" "}
          {content.revealedLabel}
        </p>
      </div>

      <div className="mt-8 grid flex-1 grid-cols-3 gap-5">
        {METRICS.map((metric, index) => (
          <MetricSlot
            key={metric.title}
            metric={metric}
            accent={accent}
            active={index < reveal}
          />
        ))}
      </div>
    </div>
  );
}