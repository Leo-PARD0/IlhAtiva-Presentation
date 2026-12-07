import { motion } from "framer-motion";
import PhoneMockup from "@/utils/PhoneMockup";
import { ACT4_FEATURES, POLOS, SCENE_CONTENT } from "@/utils/presentationData";
import { cardVariants, staggerContainer } from "@/utils/motion";
import { useStageAnimationsEnabled } from "@/components/stage/StageAnimationContext";

export default function FeaturesSummaryScene({ polo }) {
  const animationsEnabled = useStageAnimationsEnabled();
  const accent = POLOS[polo]?.color ?? POLOS.leo.color;
  const content = SCENE_CONTENT["4.3"];

  return (
    <div className="flex h-full flex-col px-3 pb-4">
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
        variants={staggerContainer(0.07)}
        initial="hidden"
        animate={animationsEnabled ? "show" : "hidden"}
        className="flex min-h-0 flex-1 items-center justify-center gap-2"
      >
        {ACT4_FEATURES.map((feature, index) => (
          <motion.div
            key={feature.route}
            variants={cardVariants}
            className="flex w-[250px] flex-col items-center"
          >
            <PhoneMockup
              src={feature.proto}
              width={250}
              frameClassName="rounded-[1.4rem] p-2"
              screenClassName="rounded-[1.05rem]"
              layoutId={`act4-route-phone-${index}`}
              accentColor={accent}
            />
            <p className="mt-3 text-center font-display text-base font-bold text-slate-900">{feature.label}</p>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
