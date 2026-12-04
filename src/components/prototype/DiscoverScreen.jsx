import { useState } from "react";
import { MapPin, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import PrototypeShell from "@/components/prototype/PrototypeShell";
import { PROTOTYPE_DATA } from "@/utils/presentationData";

export default function DiscoverScreen() {
  const content = PROTOTYPE_DATA.discover;
  const [joined, setJoined] = useState([]);

  const toggle = (id) =>
    setJoined((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );

  return (
    <PrototypeShell subtitle={content.subtitle} title={content.title} activeTab="groups">
      <div className="flex flex-wrap gap-1.5">
        {content.filters.map((filter) => (
          <span
            key={filter}
            className="rounded-full bg-[#FFB200] px-2.5 py-1.5 text-sm font-bold text-slate-900"
          >
            {filter}
          </span>
        ))}
        <span className="rounded-full border border-slate-300 bg-surface-base px-2.5 py-1.5 text-sm font-bold text-slate-800">
          {content.extraFilterLabel}
        </span>
      </div>

      <p className="mt-4 text-sm font-bold uppercase tracking-[0.1em] text-slate-800">
        {content.groups.length} {content.groupsCountSuffix}
      </p>

      <div className="mt-2 space-y-2.5">
        {content.groups.map((group) => {
          const isJoined = joined.includes(group.id);
          return (
            <div
              key={group.id}
              className="rounded-2xl border border-[#0C2127]/10 bg-surface-base p-3.5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-bold leading-tight text-slate-900">{group.name}</p>
                <span
                  className="shrink-0 rounded-full px-2 py-1 text-sm font-bold text-slate-900"
                  style={{ background: group.color }}
                >
                  {group.spots}
                </span>
              </div>

              <div className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-800">
                <MapPin className="h-3 w-3" />
                {group.spot}
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-sm text-slate-800">
                <Users className="h-3 w-3" />
                {group.level} · {group.time}
              </div>

              <button
                onClick={() => toggle(group.id)}
                className={cn(
                  "mt-2.5 w-full rounded-control py-2 text-sm font-bold shadow-button transition",
                  isJoined
                    ? "bg-[#0C2127]/5 text-text-secondary"
                    : "bg-victoria text-slate-900",
                )}
              >
                {isJoined ? content.joinedLabel : content.joinLabel}
              </button>
            </div>
          );
        })}
      </div>

      <p className="mt-4 text-center text-sm text-slate-800">
        {content.footer}
      </p>
    </PrototypeShell>
  );
}