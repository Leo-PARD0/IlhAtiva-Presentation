import { motion } from "framer-motion";
import { UserRound } from "lucide-react";
import { ATHLETES, POLOS, SCENE_CONTENT } from "@/utils/presentationData";
import { cardVariants, staggerContainer } from "@/utils/motion";
import { useStageAnimationsEnabled } from "@/components/stage/StageAnimationContext";

export default function AthleteProfilesScene({ polo, scene = "2.2" }) {
  const accent = POLOS[polo]?.color ?? POLOS.leo.color;
  const content = SCENE_CONTENT[scene] ?? SCENE_CONTENT["2.2"];
  const animationsEnabled = useStageAnimationsEnabled();

  return (
    <div className="flex h-full flex-col px-20 pb-2">
      <div className="flex shrink-0 items-end justify-between">
        <div>
          <p className="inline-flex items-center gap-2 rounded bg-[#F5F4F0]/90 px-2 py-0.5 text-sm font-bold uppercase tracking-[0.12em] text-slate-900 backdrop-blur-sm [text-shadow:0_1px_2px_rgba(255,255,255,1)]">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: accent }} />
            {content.eyebrow}
          </p>
          <h2 className="mt-3 font-display text-[3.4rem] font-extrabold leading-none tracking-[-0.03em] drop-shadow-[0_1px_8px_rgba(255,255,255,0.95)]">
            {content.title}
          </h2>
        </div>
        <p className="max-w-sm text-right text-sm leading-relaxed text-slate-700 [text-shadow:0_1px_10px_rgba(255,255,255,0.95)]">
          {content.summary}
        </p>
      </div>

      <motion.div
        variants={staggerContainer(0.1)}
        initial="hidden"
        animate={animationsEnabled ? "show" : "hidden"}
        className="mt-7 grid min-h-0 flex-1 grid-cols-3 gap-6"
      >
        {ATHLETES.map((athlete, index) => (
          <motion.article
            key={athlete.name || index}
            variants={cardVariants}
            className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-surface-base/90 shadow-[0_12px_32px_-8px_rgba(15,23,42,0.12)] backdrop-blur-md"
          >
            <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-slate-100">
              {athlete.photo ? (
                <img
                  src={athlete.photo}
                  alt={
                    athlete.name
                      ? `${content.photoAltPrefix} ${athlete.name}`
                      : content.photoMissingLabel
                  }
                  className="absolute inset-0 h-full w-full scale-105 object-cover"
                  style={{ objectPosition: "center -10px" }}
                />
              ) : (
                <div className="flex flex-col items-center gap-3 text-slate-400">
                  <UserRound className="h-16 w-16" strokeWidth={1.25} aria-hidden="true" />
                  <span className="text-xs font-bold uppercase tracking-[0.12em]">
                    {content.photoMissingLabel}
                  </span>
                </div>
              )}
              <span
                className="absolute left-4 top-4 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-[0.1em] text-slate-900"
                style={{ background: accent }}
              >
                {content.athleteLabel} 0{index + 1}
              </span>
            </div>

            <div className="shrink-0 p-5">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="truncate font-display text-2xl font-bold text-slate-900">
                  {athlete.name || content.missingNameLabel}
                </h3>
                <span className="shrink-0 text-sm font-semibold text-slate-600">
                  {athlete.age != null && athlete.age !== ""
                    ? `${athlete.age} ${content.yearsSuffix}`
                    : content.missingAgeLabel}
                </span>
              </div>
              <p className="mt-1 text-sm font-bold uppercase tracking-[0.1em] text-slate-700">
                {athlete.sport || content.missingSportLabel}
              </p>
              <p
                className="mt-4 border-l-4 pl-3 font-display text-lg font-medium leading-snug text-slate-800"
                style={{ borderColor: accent }}
              >
                {athlete.persona || content.missingPersonaLabel}
              </p>
            </div>
          </motion.article>
        ))}
      </motion.div>
    </div>
  );
}
