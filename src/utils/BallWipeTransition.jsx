import { useEffect, useState } from "react";
import { AnimatePresence, motion, useAnimationControls } from "framer-motion";

export default function BallWipeTransition({ trigger, onCover, onExit }) {
  const [activeTrigger, setActiveTrigger] = useState(null);
  const controls = useAnimationControls();
  const initialBallState = {
    y: -1050,
    rotate: -250,
    scaleX: 0.85,
    scaleY: 1.1,
  };
  const coverScale =
    typeof window === "undefined"
      ? 30
      : Math.max(30, (window.innerWidth / 170) * 1.02, (window.innerHeight / 85) * 1.02);

  useEffect(() => {
    if (!trigger) return undefined;
    setActiveTrigger(trigger);
    return undefined;
  }, [trigger]);

  useEffect(() => {
    if (activeTrigger === null) return undefined;

    let cancelled = false;
    controls.set(initialBallState);

    const animateBall = async () => {
      await controls.start({
        y: [-1050, 0, 0, -170, 0],
        rotate: [-250, 0, 28, 180, 420],
        scaleX: [0.85, 1, 1.15, 0.96, coverScale],
        scaleY: [1.1, 1, 0.85, 1.05, coverScale],
        transition: {
          duration: 1.14,
          times: [0, 0.32 / 0.76, 0.38 / 0.76, 0.53 / 0.76, 1],
          ease: ["easeIn", "linear", "easeOut", "easeIn"],
        },
      });

      if (cancelled) return;
      onCover?.(activeTrigger);

      await controls.start({
        rotate: 540,
        scaleX: 0,
        scaleY: 0,
        transition: { duration: 0.36, ease: "easeOut" },
      });

      if (!cancelled) {
        onExit?.(activeTrigger);
        setActiveTrigger((current) => (current === activeTrigger ? null : current));
      }
    };

    animateBall();
    return () => {
      cancelled = true;
      controls.stop();
    };
  }, [activeTrigger, controls, coverScale, onCover, onExit]);

  return (
    <AnimatePresence>
      {activeTrigger !== null ? (
        <motion.div
          key={`basketball-wipe-${activeTrigger}`}
          className="pointer-events-none absolute inset-0 z-[60] overflow-hidden"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <div className="absolute inset-x-0 bottom-[-90px] flex justify-center">
            <motion.div
              aria-hidden="true"
              className="h-[180px] w-[180px]"
              initial={initialBallState}
              animate={controls}
            >
              <svg viewBox="0 0 180 180" className="h-full w-full">
                <defs>
                  <clipPath id="basketball-shape">
                    <circle cx="90" cy="90" r="85" />
                  </clipPath>
                </defs>
                <circle
                  cx="90"
                  cy="90"
                  r="85"
                  fill="#FF8800"
                  stroke="#0C2127"
                  strokeWidth="5"
                />
                <g
                  clipPath="url(#basketball-shape)"
                  fill="none"
                  stroke="#0C2127"
                  strokeWidth="5"
                  strokeLinecap="round"
                >
                  <path d="M90 4c-29 26-40 54-40 86s11 60 40 86" />
                  <path d="M90 4c29 26 40 54 40 86s-11 60-40 86" />
                  <path d="M5 64c25 15 53 23 85 23s60-8 85-23" />
                  <path d="M5 116c25-15 53-23 85-23s60 8 85 23" />
                </g>
              </svg>
            </motion.div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
