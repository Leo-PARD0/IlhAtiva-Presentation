import { motion } from "framer-motion";
import { Image } from "@/components/ui/image";
import { SCENE_CONTENT, SKETCHES } from "@/utils/presentationData";
import { cardVariants, staggerContainer } from "@/utils/motion";
import { useStageAnimationsEnabled } from "@/components/stage/StageAnimationContext";

export default function SketchbookScene() {
  const content = SCENE_CONTENT["4.1"];
  const animationsEnabled = useStageAnimationsEnabled();

  return (
    <div className="flex h-full flex-col px-20 pb-2">
      <div className="flex shrink-0 items-end justify-between">
        <div>
          <p className="inline-flex items-center gap-2 rounded bg-[#F5F4F0]/90 px-2 py-0.5 text-sm font-bold uppercase tracking-[0.12em] text-slate-900 backdrop-blur-sm [text-shadow:0_1px_2px_rgba(255,255,255,1)]">
            <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
            {content.eyebrow}
          </p>
          <h2 className="mt-3 font-display text-[3.4rem] font-extrabold leading-none tracking-[-0.03em] drop-shadow-[0_1px_8px_rgba(255,255,255,0.95)]">
            {content.title}
          </h2>
        </div>
        <p className="max-w-xs text-right text-sm leading-relaxed text-slate-700 [text-shadow:0_1px_10px_rgba(255,255,255,0.95)]">
          {content.summary}
        </p>
      </div>

      <motion.div
        variants={staggerContainer(0.08)}
        initial="hidden"
        animate={animationsEnabled ? "show" : "hidden"}
        className="mt-8 grid flex-1 grid-cols-3 gap-6"
      >
        {SKETCHES.map((sketch) => (
          <motion.figure
            key={sketch.caption}
            variants={cardVariants}
            className="relative flex flex-col"
            style={{ rotate: sketch.rotate }}
          >
            <span className="absolute -top-2 left-8 z-10 h-5 w-16 -rotate-3 rounded-sm bg-[#0C2127]/25 backdrop-blur-sm" />
            <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-surface-base/85 p-2 shadow-[0_8px_24px_-6px_rgba(15,23,42,0.08)] backdrop-blur-md">
              <Image
                src={sketch.src}
                alt={sketch.caption}
                fittingType="fill"
                className="h-[300px] w-full rounded-xl object-cover"
              />
            </div>
            <figcaption className="mt-4">
              <p className="font-display text-lg font-semibold">{sketch.caption}</p>
              <p className="mt-1 text-sm text-slate-800">{sketch.note}</p>
            </figcaption>
          </motion.figure>
        ))}
      </motion.div>
    </div>
  );
}