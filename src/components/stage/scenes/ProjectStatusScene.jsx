import { motion } from "framer-motion";
import { Check, Handshake, Hammer } from "lucide-react";
import { POLOS, SCENE_CONTENT } from "@/utils/presentationData";
import { cardVariants, staggerContainer } from "@/utils/motion";
import { useStageAnimationsEnabled } from "@/components/stage/StageAnimationContext";

const icons = { complete: Check, active: Hammer, next: Handshake };
const colors = { complete: "#0F766E", active: "#D97706", next: "#0F172A" };

export default function ProjectStatusScene({ polo }) {
  const animationsEnabled = useStageAnimationsEnabled();
  const accent = POLOS[polo]?.color ?? POLOS.leo.color;
  const content = SCENE_CONTENT["4.4"];
  const timeline = content.timeline ?? [];

  return (
    <div className="flex h-full flex-col px-20 pb-6">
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
        className="relative mt-16 flex flex-1 items-start"
      >
        <motion.div
          variants={cardVariants}
          className="absolute left-[7%] right-[7%] top-[34px] h-[3px] rounded-full"
          style={{ background: `linear-gradient(90deg, ${colors.complete}, ${colors.complete} 65%, ${colors.active} 65%, ${colors.next})` }}
        />

        {timeline.map((item, index) => {
          const Icon = icons[item.tone] ?? Check;
          const color = colors[item.tone] ?? accent;
          return (
            <motion.article
              key={item.label}
              variants={cardVariants}
              className="relative z-10 flex min-w-0 flex-1 flex-col items-center px-4 text-center"
            >
              <div className="flex h-[68px] w-[68px] items-center justify-center rounded-full border-[8px] border-surface-light shadow-md" style={{ background: color, color: "#fff" }}>
                <Icon className="h-6 w-6" />
              </div>
              <p className="mt-5 text-xs font-bold uppercase tracking-[0.12em]" style={{ color }}>
                {item.status}
              </p>
              <h3 className="mt-2 font-display text-xl font-bold leading-tight text-slate-900">{item.label}</h3>
              <p className="mt-3 max-w-[180px] text-sm leading-relaxed text-slate-700">{item.copy}</p>
            </motion.article>
          );
        })}
      </motion.div>

      <motion.p
        variants={cardVariants}
        initial="hidden"
        animate={animationsEnabled ? "show" : "hidden"}
        className="mx-auto max-w-4xl text-center font-display text-xl font-semibold text-slate-900"
      >
        {content.closing}
      </motion.p>
    </div>
  );
}
