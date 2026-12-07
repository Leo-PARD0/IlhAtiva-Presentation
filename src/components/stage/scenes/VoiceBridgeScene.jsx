import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import KineticCard from "@/utils/KineticCard";
import PhoneMockup from "@/utils/PhoneMockup";
import { POLOS, SCENE_CONTENT, STORIES } from "@/utils/presentationData";
import { spring } from "@/utils/motion";
import { useStageAnimationsEnabled } from "@/components/stage/StageAnimationContext";

const CARD_INITIAL = { opacity: 0, y: 28, scale: 0.97 };
const CARD_VISIBLE = { opacity: 1, y: 0, scale: 1 };
const CARD_EXIT = { opacity: 0, y: -18, scale: 0.98 };

function Card({ children, accent, animationsEnabled }) {
  return (
    <KineticCard
      layout
      initial={animationsEnabled ? CARD_INITIAL : false}
      animate={CARD_VISIBLE}
      exit={CARD_EXIT}
      transition={animationsEnabled ? spring : { duration: 0 }}
      accent={accent}
      className="p-6"
    >
      {children}
    </KineticCard>
  );
}

export default function VoiceBridgeScene({ story = 0, reveal = 0, polo }) {
  const animationsEnabled = useStageAnimationsEnabled();
  const current = STORIES[story] ?? STORIES[0];
  const content = SCENE_CONTENT["3.1"];
  const coral = POLOS.vitoria.color;
  const cyan = POLOS.leo.color;
  const accentColor = POLOS[polo]?.color ?? coral;
  const [phoneVisible, setPhoneVisible] = useState(false);

  useEffect(() => {
    setPhoneVisible(false);
    if (reveal < 4 || !current.proto) return undefined;

    const timer = window.setTimeout(() => setPhoneVisible(true), 550);
    return () => window.clearTimeout(timer);
  }, [current.id, current.proto, reveal]);

  return (
    <div className="relative h-full w-full overflow-hidden">
      <div className="absolute left-[800px] top-1/2 -translate-y-1/2">
        <motion.div
          className="flex w-[760px] flex-col gap-4"
          animate={{
            x: reveal >= 4 ? -700 : -380,
            width: reveal >= 4 ? 700 : 760,
          }}
          transition={animationsEnabled ? spring : { duration: 0 }}
        >
          <AnimatePresence initial={false} mode="popLayout">
            {reveal >= 1 ? (
              <Card key="question" accent={coral} animationsEnabled={animationsEnabled}>
                <p className="text-sm font-bold uppercase tracking-[0.12em] text-orange-800">
                  {content.questionLabel}
                </p>
                <p className="mt-3 font-display text-[1.6rem] font-semibold leading-snug">
                  “{current.question}”
                </p>
              </Card>
            ) : null}

            {reveal >= 2 ? (
              <Card key="response" accent={coral} animationsEnabled={animationsEnabled}>
                <p className="text-sm font-bold uppercase tracking-[0.12em] text-orange-800">
                  {content.responseLabel}
                </p>
                <p className="mt-3 font-display text-[1.6rem] font-semibold leading-snug">
                  “{current.response}”
                </p>
                <p className="mt-3 text-sm font-bold uppercase tracking-[0.12em] text-slate-800">
                  {current.person}
                </p>
              </Card>
            ) : null}

            {reveal >= 3 ? (
              <Card key="story" accent={cyan} animationsEnabled={animationsEnabled}>
                <p className="text-sm font-bold uppercase tracking-[0.12em] text-teal-700">
                  {content.storyLabel}
                </p>
                <p className="mt-2.5 text-lg leading-snug text-slate-700">
                  {current.story}
                </p>
              </Card>
            ) : null}

            {reveal >= 4 ? (
              <Card key="feature" accent={cyan} animationsEnabled={animationsEnabled}>
                <p className="text-sm font-bold uppercase tracking-[0.12em] text-teal-700">
                  {content.featureLabel}
                </p>
                <p className="mt-2.5 font-display text-xl font-semibold text-teal-700">
                  {current.feature}
                </p>
              </Card>
            ) : null}
          </AnimatePresence>
        </motion.div>
      </div>

      <div className="absolute right-[100px] top-1/2 -translate-y-1/2">
        <AnimatePresence>
          {phoneVisible ? (
            <motion.div
              key={current.id}
              initial={animationsEnabled ? { opacity: 0, x: 48 } : false}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 32 }}
              transition={animationsEnabled ? spring : { duration: 0 }}
            >
              <PhoneMockup
                layoutId="stage-phone"
                src={current.proto}
                width={390}
                accentColor={accentColor}
              />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}
