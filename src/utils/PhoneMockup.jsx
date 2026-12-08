import { useEffect, useLayoutEffect, useRef, useState } from "react";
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
  frameClassName,
  screenClassName,
  accentColor = "#FF8800",
  children,
}) {
  const animationsEnabled = useStageAnimationsEnabled();
  const screenRef = useRef(null);
  const [scale, setScale] = useState(0);
  const [retryCount, setRetryCount] = useState(0);
  const hasDesktopBridge =
    typeof window !== "undefined" &&
    typeof window.ilhativaDesktop?.checkLinkedApp === "function";
  const [linkedAppAvailability, setLinkedAppAvailability] = useState(
    hasDesktopBridge ? "checking" : "available",
  );
  const initial = enterFrom ? { y: enterFrom, opacity: 0, rotate: -2 } : false;
  const visible = { y: 0, opacity: 1, rotate: 0 };
  const bezelColor = `color-mix(in srgb, ${accentColor} 42%, #0C2127)`;

  useEffect(() => {
    if (!src || !hasDesktopBridge) {
      setLinkedAppAvailability("available");
      return undefined;
    }

    let active = true;
    setLinkedAppAvailability("checking");
    window.ilhativaDesktop
      .checkLinkedApp(src)
      .then((result) => {
        if (!result || typeof result.available !== "boolean") {
          throw new Error("A verificação do app vinculado retornou um estado inválido.");
        }
        if (active) {
          setLinkedAppAvailability(result.available ? "available" : "offline");
        }
      })
      .catch((error) => {
        console.error(`Não foi possível verificar o app vinculado: ${error.message}`);
        if (active) setLinkedAppAvailability("offline");
      });

    return () => {
      active = false;
    };
  }, [hasDesktopBridge, retryCount, src]);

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
        className={cn(
          "relative rounded-[2.7rem] border-[3px] border-[#0C2127] bg-surface-base p-2.5 shadow-card",
          frameClassName,
        )}
        style={{ borderColor: bezelColor, backgroundColor: bezelColor }}
      >
        <div
          ref={screenRef}
          className={cn(
            "relative overflow-hidden rounded-[2.1rem] bg-surface-base",
            screenClassName,
          )}
          style={{ aspectRatio: "9 / 16" }}
        >
          {src ? (
            linkedAppAvailability === "available" || !hasDesktopBridge ? (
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
                  key={retryCount}
                  src={src}
                  title="Protótipo IlhAtiva"
                  loading="lazy"
                  width={VIEWPORT_WIDTH}
                  height={VIEWPORT_HEIGHT}
                  className="block border-0"
                />
              </div>
            ) : (
              <div
                className="absolute inset-0 flex flex-col items-center justify-center gap-5 bg-white px-8 text-center text-[#163A43]"
                role="status"
                aria-live="polite"
              >
                {linkedAppAvailability === "checking" ? (
                  <p className="text-xl font-semibold">Conectando ao app IlhAtiva...</p>
                ) : (
                  <>
                    <p className="text-2xl font-bold">
                      App vinculado indisponível
                    </p>
                    <p className="text-lg">
                      A apresentação continua disponível. Verifique a conexão e tente
                      carregar o app novamente.
                    </p>
                    <button
                      type="button"
                      onClick={() => setRetryCount((count) => count + 1)}
                      className="rounded-full bg-[#163A43] px-6 py-3 text-lg font-bold text-white transition-colors hover:bg-[#245865] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163A43]"
                    >
                      Tentar novamente
                    </button>
                  </>
                )}
              </div>
            )
          ) : (
            children
          )}
        </div>
      </div>
    </motion.div>
  );
}