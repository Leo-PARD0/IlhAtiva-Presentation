import { actions } from "@/lib/presentationStore";

export default function AudienceResponsesControl({ topic, responses = {}, total }) {
  return (
    <div className="flex h-full shrink-0 items-stretch gap-2">
      {topic.questions.map((question, index) => (
        <label
          key={question.id}
          className="flex h-full w-[270px] shrink-0 flex-col justify-between rounded-card border border-border-subtle bg-surface-base px-3 py-2"
        >
          <span className="line-clamp-3 text-[10px] font-semibold leading-tight text-slate-700">
            {index + 1}. {question.text}
          </span>
          <span className="flex items-center gap-2">
            <input
              type="number"
              min="0"
              max={total ?? undefined}
              step="1"
              inputMode="numeric"
              aria-label={`Quantidade de respostas: ${question.text}`}
              value={responses[question.id] ?? 0}
              onChange={(event) =>
                actions.setAudienceResponse(
                  topic.id,
                  question.id,
                  question.variable,
                  event.currentTarget.value,
                )
              }
              className="h-8 w-24 rounded-control border border-border-default bg-surface-light px-2 text-center font-display text-lg font-bold tabular-nums text-petrol focus:border-brand-secondary focus:outline-none"
            />
            <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-slate-600">
              pessoas
            </span>
          </span>
        </label>
      ))}
      <button
        type="button"
        onClick={() => actions.clearAudienceResponses(topic.id)}
        data-keyboard-ignore
        className="h-full w-[112px] shrink-0 rounded-card border border-border-subtle bg-surface-base px-3 text-[10px] font-bold uppercase tracking-[0.06em] text-slate-700 transition hover:border-border-default"
      >
        Zerar tópico
      </button>
    </div>
  );
}
