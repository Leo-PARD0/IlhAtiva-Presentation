import { cn } from "@/lib/utils";
import { actions } from "@/lib/presentationStore";
import { STORIES } from "@/utils/presentationData";

export default function StoryPicker({ active, polo }) {
  return (
    <div className="space-y-2">
      {STORIES.map((story, index) => {
        const isActive = active === index;
        return (
          <button
            key={story.id}
            onClick={() => actions.setStory(index)}
            className={cn(
              "flex w-full items-start gap-3 rounded-card border p-3.5 text-left transition",
              isActive
                ? "border-transparent"
                : "border-border-subtle bg-surface-base hover:border-border-default",
            )}
            style={
              isActive
                ? { background: polo.soft, boxShadow: `inset 0 0 0 1px ${polo.color}` }
                : undefined
            }
          >
            <span
              className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold"
              style={
                isActive
                  ? { background: polo.color, color: "#0F172A" }
                  : { border: "1px solid #CBD5E1", color: "#475569" }
              }
            >
              {index + 1}
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold leading-tight">
                {story.feature}
              </span>
              <span className="mt-1 block text-sm leading-snug text-slate-800">
                “{story.response}”
              </span>
              {story.protoRoute ? (
                <span className="mt-1.5 block break-all font-mono text-sm font-semibold text-slate-700">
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