import { cn } from "@/lib/utils";
import { actions } from "@/lib/presentationStore";
import { STORIES } from "@/utils/presentationData";

export default function StoryPicker({ active, polo }) {
  return (
    <div className="flex h-full shrink-0 items-stretch gap-2">
      {STORIES.map((story, index) => {
        const isActive = active === index;
        return (
          <button
            key={story.id}
            onClick={() => actions.setStory(index)}
            aria-pressed={isActive}
            className={cn(
              "flex h-full w-[210px] shrink-0 items-start gap-2 rounded-card border p-2.5 text-left transition",
              isActive
                ? "border-transparent text-petrol shadow-sm"
                : "border-border-subtle bg-surface-base text-slate-800 hover:border-border-default",
            )}
            style={
              isActive
                ? { background: polo.soft, boxShadow: `inset 0 0 0 1px ${polo.color}` }
                : undefined
            }
          >
            <span
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold"
              style={
                isActive
                  ? { background: polo.color, color: "#0F172A" }
                  : { border: "1px solid #CBD5E1", color: "#475569" }
              }
            >
              {index + 1}
            </span>
            <span className="min-w-0">
              <span className="block line-clamp-2 text-xs font-bold leading-tight">
                {story.feature}
              </span>
              <span className="mt-1 block line-clamp-2 text-[11px] leading-snug text-slate-700">
                “{story.response}”
              </span>
              {story.protoRoute ? (
                <span className="mt-1 block truncate font-mono text-[9px] text-slate-600">
                  {story.protoRoute}
                </span>
              ) : null}
            </span>
          </button>
        );
      })}
    </div>
  );
}
