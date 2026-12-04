import { motion } from "framer-motion";
import { Camera, UserRound } from "lucide-react";
import { POLOS, PRESENTERS, SCENE_CONTENT } from "@/utils/presentationData";
import { useStageAnimationsEnabled } from "@/components/stage/StageAnimationContext";

function ProfileField({ label, value, emptyLabel }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-surface-base/80 px-5 py-4">
      <dt className="text-sm font-bold uppercase tracking-[0.12em] text-slate-600">
        {label}
      </dt>
      <dd className="mt-1.5 text-xl font-semibold text-slate-900">
        {value || emptyLabel}
      </dd>
    </div>
  );
}

export default function PresenterScene({ scene }) {
  const presenter = PRESENTERS.find((item) => item.sceneId === scene);
  if (!presenter) {
    throw new Error(`No presenter configured for scene "${scene}"`);
  }

  const accent = POLOS[presenter.polo].color;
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
        className="grid w-full max-w-[1120px] grid-cols-[330px_1fr] gap-12 rounded-[2rem] border border-white/90 bg-surface-base/75 p-10 shadow-[0_20px_60px_-24px_rgba(15,23,42,0.28)] backdrop-blur-md"
        style={{ borderTop: `6px solid ${accent}` }}
      >
        <div
          className="relative flex min-h-[410px] flex-col items-center justify-center overflow-hidden rounded-[1.5rem] border-2 border-dashed bg-surface-light/90"
          style={{ borderColor: `${accent}88` }}
          aria-label={content.photoAreaLabel.replace("{name}", presenter.name)}
        >
          {presenter.photo ? (
            <img
              src={presenter.photo}
              alt={`${content.photoAltPrefix} ${presenter.name}`}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <>
              <UserRound
                className="h-28 w-28"
                strokeWidth={1.2}
                style={{ color: accent }}
                aria-hidden="true"
              />
              <div className="mt-5 flex items-center gap-2 text-sm font-bold uppercase tracking-[0.1em] text-slate-600">
                <Camera className="h-4 w-4" aria-hidden="true" />
                {content.photoPlaceholder}
              </div>
            </>
          )}
        </div>

        <div className="flex flex-col justify-center">
          <p
            className="inline-flex w-fit items-center gap-2 rounded-full border border-slate-200/80 bg-surface-base/90 px-4 py-2 text-sm font-bold uppercase tracking-[0.12em] text-slate-700"
          >
            <span className="h-2 w-2 rounded-full" style={{ background: accent }} />
            {content.presentationLabel}
          </p>
          <h1 className="mt-5 font-display text-6xl font-extrabold leading-none tracking-tight text-slate-950">
            {presenter.name}
          </h1>

          <dl className="mt-8 grid gap-3">
            <ProfileField
              label={content.fieldLabels.age}
              value={presenter.age}
              emptyLabel={content.fieldLabels.empty}
            />
            <ProfileField
              label={content.fieldLabels.role}
              value={presenter.role}
              emptyLabel={content.fieldLabels.empty}
            />
            <ProfileField
              label={content.fieldLabels.education}
              value={presenter.education}
              emptyLabel={content.fieldLabels.empty}
            />
          </dl>
        </div>
      </motion.article>
    </div>
  );
}
