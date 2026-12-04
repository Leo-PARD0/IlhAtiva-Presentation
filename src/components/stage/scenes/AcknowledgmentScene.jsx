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
    <div className="flex h-full items-center justify-center px-20 pb-5">
      <motion.article
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={
          animationsEnabled
            ? { opacity: 1, y: 0, scale: 1 }
            : { opacity: 0, y: 24, scale: 0.98 }
        }
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="flex min-h-[470px] w-full max-w-[1120px] flex-col items-center justify-center rounded-[2rem] border border-white/90 bg-surface-base/75 px-16 py-12 text-center shadow-[0_20px_60px_-24px_rgba(15,23,42,0.28)] backdrop-blur-md"
        style={{ borderTop: `6px solid ${accent}` }}
      >
        <div
          className="flex h-36 w-36 items-center justify-center rounded-full border"
          style={{
            color: accent,
            borderColor: `${accent}55`,
            backgroundColor: `${accent}12`,
          }}
        >
          <Landmark className="h-16 w-16" strokeWidth={1.4} aria-hidden="true" />
        </div>
        <p className="mt-8 text-sm font-bold uppercase tracking-[0.16em] text-slate-600">
          {content.heading}
        </p>
        <h1 className="mt-4 max-w-4xl font-display text-6xl font-extrabold leading-tight tracking-tight text-slate-950">
          {institution.name}
        </h1>
        {institution.establishment ? (
          <p className="mt-5 rounded-full border border-slate-200/80 bg-surface-base/90 px-5 py-2.5 text-lg font-semibold text-slate-700">
            {content.establishmentLabel}{" "}
            <span className="font-extrabold text-slate-950">
              {institution.establishment}
            </span>
          </p>
        ) : null}
      </motion.article>
    </div>
  );
}
