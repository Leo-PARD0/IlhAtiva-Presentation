import { useState } from "react";
import { Clock, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import PrototypeShell from "@/components/prototype/PrototypeShell";
import { PROTOTYPE_DATA } from "@/utils/presentationData";

const TONES = {
  green: "bg-container-secondary text-surface-menu",
  amber: "bg-amber-50 text-amber-700",
  rose: "bg-rose-50 text-rose-700",
};

export default function SpaceStatusScreen() {
  const content = PROTOTYPE_DATA.spaces;
  const [booked, setBooked] = useState([]);

  const toggle = (id) =>
    setBooked((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );

  return (
    <PrototypeShell
      subtitle={content.subtitle}
      title={content.title}
      activeTab="spaces"
    >
      <div className="flex items-center gap-2 rounded-xl bg-surface-base px-3 py-2 text-sm font-semibold text-slate-800 shadow-sm">
        <MapPin className="h-3.5 w-3.5 text-[#FF8800]" />
        {content.nearbyLabel} · {content.nearbyDetail}
      </div>

      <div className="mt-3 space-y-2.5">
        {content.spaces.map((space) => {
          const isBooked = booked.includes(space.id);
          return (
            <div
              key={space.id}
              className="rounded-2xl border border-[#0C2127]/10 bg-surface-base p-3.5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-bold leading-tight text-slate-900">{space.name}</p>
                <span
                  className={cn(
                    "shrink-0 rounded-full px-2 py-1 text-sm font-bold",
                    TONES[space.tone],
                  )}
                >
                  {space.status}
                </span>
              </div>

              <div className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-800">
                <Clock className="h-3 w-3" />
                {space.detail}
                <span>·</span>
                {space.distance}
              </div>

              <div className="mt-2.5 flex items-center justify-between">
                <div className="flex gap-1.5">
                  {space.sports.map((sport) => (
                    <span
                      key={sport}
                      className="rounded-full bg-slate-100 px-2 py-1 text-sm font-semibold text-slate-800"
                    >
                      {sport}
                    </span>
                  ))}
                </div>
                <button
                  onClick={() => toggle(space.id)}
                  className={cn(
                    "rounded-control px-3 py-1.5 text-sm font-bold shadow-button transition",
                    isBooked
                      ? "bg-surface-menu text-text-inverse"
                      : "bg-victoria text-slate-900",
                  )}
                >
                  {isBooked ? content.bookedLabel : content.reserveLabel}
                </button>
              </div>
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