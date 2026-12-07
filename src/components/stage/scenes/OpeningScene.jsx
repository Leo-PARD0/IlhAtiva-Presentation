import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import IlhaMap from "@/components/shared/IlhaMap";
import { POLOS, SCENE_CONTENT } from "@/utils/presentationData";
import { cardVariants, spring, staggerContainer } from "@/utils/motion";
import { useStageAnimationsEnabled } from "@/components/stage/StageAnimationContext";

const PRESENTER_ACCENTS = {
  vitoria: "#E86A24",
  leo: "#2563EB",
};
const MIN_PRESENTER_INTERVAL_SECONDS = 8;
const MAX_PRESENTER_INTERVAL_SECONDS = 15;

export default function OpeningScene({
  polo,
  active = true,
  mapStatus,
  mapStatusId,
  onMapStateChange,
}) {
  const [displayedPolo, setDisplayedPolo] = useState(() =>
    POLOS[polo] ? polo : "vitoria",
  );
  const content = SCENE_CONTENT["1.1"];
  const animationsEnabled = useStageAnimationsEnabled();

  useEffect(() => {
    if (!active) return undefined;

    const startingPolo = POLOS[polo] ? polo : "vitoria";
    setDisplayedPolo(startingPolo);

    let timeout;
    const scheduleNextSwitch = () => {
      const intervalSeconds =
        MIN_PRESENTER_INTERVAL_SECONDS +
        Math.floor(
          Math.random() *
            (MAX_PRESENTER_INTERVAL_SECONDS -
              MIN_PRESENTER_INTERVAL_SECONDS +
              1),
        );
      timeout = window.setTimeout(() => {
        setDisplayedPolo((current) =>
          current === "leo" ? "vitoria" : "leo",
        );
        scheduleNextSwitch();
      }, intervalSeconds * 1000);
    };

    scheduleNextSwitch();
    return () => window.clearTimeout(timeout);
  }, [active, polo]);

  const activeAccent = PRESENTER_ACCENTS[displayedPolo] ?? PRESENTER_ACCENTS.vitoria;

  return (
    <div className="grid h-full grid-cols-[36%_64%] items-center gap-0 px-20 pb-2">
      <motion.div
        variants={staggerContainer(0.08)}
        initial="hidden"
        animate={animationsEnabled ? "show" : "hidden"}
        className="min-w-0"
      >
        <motion.div
          variants={cardVariants}
          className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-surface-base/90 px-4 py-1.5 text-sm font-bold uppercase tracking-[0.12em] text-slate-900 shadow-xs backdrop-blur-sm"
        >
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{
              background: activeAccent,
              transition: "background-color 700ms ease",
            }}
          />
          {content.eyebrow}
        </motion.div>

        <div className="relative isolate mt-6 w-fit">
          <div
            aria-hidden="true"
            className="absolute -inset-x-16 -inset-y-10 z-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.92)_0%,rgba(255,255,255,0.65)_55%,transparent_80%)] blur-md"
          />
          <motion.h1
            variants={cardVariants}
            className="relative z-10 font-display text-[7.5rem] font-extrabold leading-[0.82] tracking-[-0.045em] drop-shadow-[0_1px_8px_rgba(255,255,255,0.95)]"
          >
            {content.brandStart}
            <span
              style={{
                color: activeAccent,
                transition: "color 700ms ease",
              }}
            >
              {content.brandEnd}
            </span>
          </motion.h1>

          <motion.p
            variants={cardVariants}
            className="relative z-10 mt-6 max-w-xl rounded px-2 py-0.5 text-2xl font-medium leading-snug text-slate-800 [text-shadow:0_1px_2px_rgba(255,255,255,1)]"
          >
            {content.subtitle}
          </motion.p>
        </div>

        <motion.div variants={cardVariants} className="mt-8 flex flex-wrap gap-3">
          {[POLOS.vitoria, POLOS.leo].map((host) => (
            <span
              key={host.id}
              className={`flex items-center gap-3 rounded-2xl border-2 border-slate-200 bg-surface-base/95 px-4 py-3 shadow-md backdrop-blur-md border-l-4 ${host.id === "vitoria" ? "border-l-orange-500" : "border-l-blue-500"}`}
              style={{
                outline:
                  displayedPolo === host.id
                    ? `2px solid ${activeAccent}`
                    : "2px solid transparent",
                outlineOffset: 2,
                transition: "outline-color 700ms ease",
              }}
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ background: host.color }}
              />
              <span>
                <span className="block font-display text-sm font-semibold">{host.name}</span>
                <span className="block text-sm font-semibold uppercase leading-snug tracking-[0.08em] text-slate-800">
                  {host.role}
                </span>
              </span>
            </span>
          ))}
        </motion.div>

        <motion.p
          variants={cardVariants}
          className="mt-8 inline-flex items-center gap-2 rounded bg-[#F5F4F0]/90 px-2 py-0.5 text-sm font-bold uppercase tracking-[0.12em] text-slate-900 backdrop-blur-sm [text-shadow:0_1px_2px_rgba(255,255,255,1)]"
        >
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{
              background: activeAccent,
              transition: "background-color 700ms ease",
            }}
          />
          {content.actLabel}
        </motion.p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={
          animationsEnabled
            ? { opacity: 1, scale: 1 }
            : { opacity: 0, scale: 0.9 }
        }
        transition={{ ...spring, delay: 0.1 }}
        className="relative flex h-[80%] min-h-[620px] min-w-0 items-center justify-end"
      >
        <IlhaMap
          className="h-full w-full"
          coastlineColor={activeAccent}
          mapStatus={mapStatus}
          mapStatusId={mapStatusId}
          onMapStateChange={onMapStateChange}
        />
        <div
          className="pointer-events-none absolute bottom-4 right-0 rounded-2xl border border-slate-200/90 border-l-4 bg-surface-base/85 px-4 py-3 text-right shadow-[0_8px_24px_-6px_rgba(15,23,42,0.08)] backdrop-blur-md"
          style={{
            borderLeftColor: activeAccent,
            transition: "border-color 700ms ease",
          }}
        >
          <p className="font-display text-4xl font-extrabold leading-none">
            {content.mappedSpacesValue}
          </p>
          <p className="mt-1 text-sm font-bold uppercase tracking-[0.1em] text-slate-800">
            {content.mappedSpacesLabel}
          </p>
        </div>
      </motion.div>
    </div>
  );
}