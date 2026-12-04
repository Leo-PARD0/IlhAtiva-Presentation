import { BatteryMedium, Home, MapPin, User, Users, Wifi, Signal } from "lucide-react";
import { cn } from "@/lib/utils";
import { PROTOTYPE_DATA } from "@/utils/presentationData";

const NAV_ICONS = { home: Home, spaces: MapPin, groups: Users, profile: User };

export default function PrototypeShell({ subtitle, title, activeTab = "spaces", children }) {
  const { shell } = PROTOTYPE_DATA;

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-surface-light font-body text-petrol">
      <div className="flex shrink-0 items-center justify-between px-5 pb-1 pt-3 text-sm font-semibold text-slate-800">
        <span>{shell.time}</span>
        <span className="flex items-center gap-1">
          <Signal className="h-3 w-3" />
          <Wifi className="h-3 w-3" />
          <BatteryMedium className="h-3.5 w-3.5" />
        </span>
      </div>

      <header className="shrink-0 px-5 pt-1.5">
        <p className="text-sm font-bold uppercase tracking-[0.1em] text-slate-800">
          {subtitle}
        </p>
        <h1 className="mt-1 font-display text-2xl font-extrabold leading-tight tracking-tight">
          {title}
        </h1>
      </header>

      <main className="flex-1 overflow-y-auto px-5 pb-6 pt-3">{children}</main>

      <nav className="shrink-0 rounded-t-control bg-surface-menu px-3 pb-3 pt-2 shadow-menu">
        <div className="flex items-center justify-around">
          {shell.navigation.map((item) => {
            const isActive = item.id === activeTab;
            const Icon = NAV_ICONS[item.id];
            return (
              <span
                key={item.id}
                className={cn("flex flex-col items-center gap-1")}
                style={{ color: isActive ? "#19E6CE" : "#CBD5E1" }}
              >
                <Icon className="h-4 w-4" />
                <span className="text-sm font-semibold">{item.label}</span>
              </span>
            );
          })}
        </div>
      </nav>
    </div>
  );
}