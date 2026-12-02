import { useLayoutEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { spring } from "@/utils/motion";
import { useStageAnimationsEnabled } from "@/components/stage/StageAnimationContext";

const VIEWPORT_WIDTH = 1080;
const VIEWPORT_HEIGHT = 1920;

export default function PhoneMockup({
  src,
  width = 340,
  layoutId,
  enterFrom,
  className,
  children,
}) {
  const animationsEnabled = useStageAnimationsEnabled();
  const screenRef = useRef(null);
  const [scale, setScale] = useState(0);
  const initial = enterFrom ? { y: enterFrom, opacity: 0, rotate: -2 } : false;
  const visible = { y: 0, opacity: 1, rotate: 0 };

  useLayoutEffect(() => {
    const screen = screenRef.current;
    if (!screen) return undefined;

    const updateScale = () => {
      const screenWidth = screen.clientWidth;
      const screenHeight = screen.clientHeight;
      setScale(Math.min(screenWidth / VIEWPORT_WIDTH, screenHeight / VIEWPORT_HEIGHT));
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(screen);

    return () => observer.disconnect();
  }, []);

  return (
    <motion.div
      layoutId={animationsEnabled ? layoutId : undefined}
      initial={initial}
      animate={animationsEnabled ? visible : initial || visible}
      transition={{ ...spring, layout: { ...spring, delay: 0.42 } }}
      style={{ width }}
      className={cn("relative shrink-0", className)}
    >
      <div
        className="relative rounded-[2.7rem] border-[3px] border-[#0C2127] bg-surface-base p-2.5 shadow-card"
      >
        <div
          ref={screenRef}
          className="relative overflow-hidden rounded-[2.1rem] bg-surface-base"
          style={{ aspectRatio: "9 / 16" }}
        >
          {src ? (
            <div
              className="absolute left-1/2 top-1/2 max-w-none"
              style={{
                width: VIEWPORT_WIDTH,
                height: VIEWPORT_HEIGHT,
                marginLeft: -VIEWPORT_WIDTH / 2,
                marginTop: -VIEWPORT_HEIGHT / 2,
                transform: `scale(${scale})`,
                transformOrigin: "center",
              }}
            >
              <iframe
                src={src}
                title="Protótipo IlhAtiva"
                loading="lazy"
                width={VIEWPORT_WIDTH}
                height={VIEWPORT_HEIGHT}
                className="block border-0"
              />
            </div>
          ) : (
            children
          )}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-2 h-[18px] w-24 -translate-x-1/2 rounded-full bg-[#0C2127]"
          />
        </div>
      </div>
    </motion.div>
  );
}