import { motion } from "framer-motion";
import { QrCode } from "lucide-react";
import { useStageAnimationsEnabled } from "@/components/stage/StageAnimationContext";
import PhoneMockup from "@/utils/PhoneMockup";
import {
  ENDING_PREVIEW_URL,
  ENDING_QR_URL,
  POLOS,
  SCENE_CONTENT,
} from "@/utils/presentationData";
import { cardVariants, staggerContainer } from "@/utils/motion";

export default function ClosingQuestionsScene({ polo }) {
  const animationsEnabled = useStageAnimationsEnabled();
  const accentColor = POLOS[polo]?.color ?? POLOS.vitoria.color;
  const content = SCENE_CONTENT["5.1"];

  return (
    <motion.div
      variants={staggerContainer(0.12, 0.12)}
      initial="hidden"
      animate={animationsEnabled ? "show" : "hidden"}
      className="grid h-full w-full grid-cols-[minmax(0,38fr)_minmax(0,62fr)] items-center gap-12 px-16 py-6"
    >
      <motion.div
        variants={cardVariants}
        className="flex min-w-0 items-center justify-center"
      >
        <PhoneMockup
          src={ENDING_PREVIEW_URL}
          width={460}
          frameClassName="shadow-[0_24px_70px_rgba(0,0,0,0.4)]"
          screenClassName="bg-white"
          accentColor={accentColor}
        />
      </motion.div>

      <div className="flex h-[800px] min-w-0 flex-col justify-between">
        <motion.div variants={cardVariants} className="pt-2">
          <h1 className="max-w-[680px] text-left font-display text-[4.75rem] font-black leading-[0.98] tracking-[-0.04em] text-white">
            {content.title}
          </h1>
          <p className="mt-5 max-w-3xl text-left text-xl leading-relaxed text-[#CBD5E1]">
            {content.summary}
          </p>
        </motion.div>

        <motion.aside
          variants={cardVariants}
          className="flex w-full items-center gap-8 rounded-2xl bg-white p-6 text-slate-900 shadow-[0_18px_50px_-20px_rgba(0,0,0,0.45)]"
          aria-label="QR code do protótipo IlhAtiva"
        >
          <div className="flex h-[350px] w-[350px] shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-slate-300 bg-slate-50">
            {content.qrImage ? (
              <img
                src={content.qrImage}
                alt="QR code para abrir o protótipo IlhAtiva"
                className="h-full w-full object-contain"
              />
            ) : (
              <QrCode className="h-20 w-20 text-[#163A43]" aria-hidden="true" />
            )}
          </div>
          <div className="flex min-w-0 flex-col items-start gap-4">
            <span className="rounded-full bg-[#F97316] px-4 py-2 text-sm font-bold text-white">
              {content.qrCta}
            </span>
            {ENDING_QR_URL ? (
              <a
                href={ENDING_QR_URL}
                target="_blank"
                rel="noreferrer"
                className="max-w-full break-all text-sm font-semibold text-slate-700 underline decoration-slate-400 underline-offset-2"
              >
                {ENDING_QR_URL}
              </a>
            ) : null}
          </div>
        </motion.aside>
      </div>
    </motion.div>
  );
}
