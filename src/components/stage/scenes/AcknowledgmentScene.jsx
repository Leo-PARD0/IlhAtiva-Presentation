import { motion } from "framer-motion";
import { Landmark } from "lucide-react";
import { ACKNOWLEDGMENTS, POLOS, SCENE_CONTENT } from "@/utils/presentationData";
import { useStageAnimationsEnabled } from "@/components/stage/StageAnimationContext";

export default function AcknowledgmentScene({ scene, polo }) {
  const institution = ACKNOWLEDGMENTS.find((item) => item.sceneId === scene);
  if (!institution) {
    throw new Error(`No acknowledgment configured for scene "${scene}"`);
  }

  const accent = POLOS[polo]?.color ?? POLOS.vitoria.color;
  const content = SCENE_CONTENT[scene];
  const animationsEnabled = useStageAnimationsEnabled();

  return (
    <div className="flex h-full items-center justify-center px-5 pb-5 pt-3 sm:px-10 lg:px-16">
      <motion.article
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={
          animationsEnabled
            ? { opacity: 1, y: 0, scale: 1 }
            : { opacity: 0, y: 24, scale: 0.98 }
        }
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="relative grid h-full max-h-[560px] min-h-[420px] w-full max-w-[1180px] overflow-hidden rounded-[2rem] border border-white/90 bg-surface-base/90 shadow-[0_20px_60px_-24px_rgba(15,23,42,0.28)] backdrop-blur-md md:grid-cols-[0.9fr_1.1fr]"
        style={{ borderTop: `6px solid ${accent}` }}
      >
        <div
          className="relative flex min-h-[220px] items-center justify-center overflow-hidden md:min-h-0"
          style={{ backgroundColor: institution.logoBackground ?? "#FEFEFE" }}
        >
          {institution.logos.length > 0 ? (
            <div
              className={`absolute left-1/2 top-1/2 grid w-full -translate-x-1/2 -translate-y-1/2 items-center ${
                institution.logos.length > 1
                  ? "h-48 grid-cols-2"
                  : "aspect-[2/1] grid-cols-1"
              }`}
            >
              {institution.logos.map((logo) => (
                <div
                  key={logo.name}
                  className="flex h-full min-w-0 items-center justify-center"
                >
                  <img
                    src={logo.src}
                    alt={logo.name}
                    className={`h-full w-full ${
                      logo.fit === "cover" ? "object-cover" : "object-contain"
                    }`}
                    style={{ objectPosition: logo.objectPosition ?? "center" }}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 p-7 text-center">
              <div
                className="flex h-16 w-16 items-center justify-center rounded-2xl"
                style={{ color: accent, backgroundColor: `${accent}18` }}
              >
                <Landmark
                  className="h-8 w-8"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </div>
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-slate-500">
                {content.logoPlaceholder}
              </p>
            </div>
          )}
        </div>
        <div className="flex flex-col items-start justify-center px-7 py-8 sm:px-10 md:px-10 lg:px-14">
          <p className="flex items-center gap-3 text-sm font-bold uppercase tracking-[0.18em] text-slate-500">
            <span
              className="h-1 w-8 rounded-full"
              style={{ backgroundColor: accent }}
              aria-hidden="true"
            />
            {content.heading}
          </p>
          <h1 className="mt-5 max-w-xl font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
            {content.greeting}
            <span className="mt-2 block text-slate-950">
              {institution.name}
            </span>
          </h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-600 sm:text-lg">
            {content.message}
          </p>
          {institution.establishment ? (
            <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/80 px-4 py-2 text-sm text-slate-600 sm:text-base">
              <span>{content.establishmentLabel}</span>
              <span className="font-extrabold text-slate-950">
                {institution.establishment}
              </span>
            </p>
          ) : null}
        </div>
      </motion.article>
    </div>
  );
}
