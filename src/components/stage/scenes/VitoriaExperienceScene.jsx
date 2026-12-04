import { motion } from "framer-motion";
import { Image } from "@/components/ui/image";
import { cn } from "@/lib/utils";
import { POLOS, SCENE_CONTENT } from "@/utils/presentationData";
import { cardVariants, staggerContainer } from "@/utils/motion";
import { useStageAnimationsEnabled } from "@/components/stage/StageAnimationContext";

export default function VitoriaExperienceScene() {
  const coral = POLOS.vitoria.color;
  const content = SCENE_CONTENT["1.4"];
  const animationsEnabled = useStageAnimationsEnabled();

  return (
    <div className="flex h-full flex-col px-20 pb-2">
      <div className="shrink-0">
        <p className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[0.12em] text-slate-700">
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: coral }} />
          {content.eyebrow}
        </p>
        <h2 className="mt-2 font-display text-[3.2rem] font-extrabold leading-none tracking-[-0.03em]">
          {content.title}
        </h2>
      </div>

      <motion.div
        variants={staggerContainer(0.08)}
        initial="hidden"
        animate={animationsEnabled ? "show" : "hidden"}
        className="mt-5 flex min-h-0 flex-1 flex-col gap-3"
      >
        {content.difficulties.map((item, index) => (
          <motion.article
            key={item.title}
            variants={cardVariants}
            className={cn(
              "flex min-h-0 flex-1 overflow-hidden rounded-2xl border border-slate-200/90 border-l-4 bg-surface-base/90 shadow-[0_8px_24px_-6px_rgba(15,23,42,0.08)] backdrop-blur-md",
              item.reverse ? "flex-row-reverse" : "flex-row",
            )}
            style={{ borderLeftColor: coral }}
          >
            <Image
              src={item.image}
              alt={item.imageAlt}
              className="w-[30%] min-w-[220px] object-cover"
            />
            <div className="flex flex-1 flex-col justify-center px-7 py-4">
              <p className="text-sm font-bold uppercase tracking-[0.12em] text-slate-600">
                {item.context}
              </p>
              <h3 className="mt-2 font-display text-2xl font-bold text-slate-950">
                {item.title}
              </h3>
              <p className="mt-2 max-w-4xl text-lg leading-relaxed text-slate-700">
                {item.copy}
              </p>
            </div>
          </motion.article>
        ))}
      </motion.div>
    </div>
  );
}