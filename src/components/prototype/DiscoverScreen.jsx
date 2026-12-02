import { useState } from "react";
import { MapPin, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import PrototypeShell from "@/components/prototype/PrototypeShell";

const FILTERS = ["Basquete", "Iniciante", "Hoje à noite"];

const GROUPS = [
  {
    id: "g1",
    name: "Basquete da Ilha",
    spot: "Quadra do Itaquanduba",
    level: "Iniciante · aberto",
    time: "Hoje · 19h",
    spots: "3 vagas",
    color: "#1C424A",
  },
  {
    id: "g2",
    name: "Roda de Vôlei",
    spot: "Praia Grande",
    level: "Todos os níveis",
    time: "Amanhã · 7h",
    spots: "6 vagas",
    color: "#FF8800",
  },
];

export default function DiscoverScreen() {
  const [joined, setJoined] = useState([]);

  const toggle = (id) =>
    setJoined((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );

  return (
    <PrototypeShell subtitle="Match por nível" title="Encontrar grupo" activeTab="groups">
      <div className="flex flex-wrap gap-1.5">
        {FILTERS.map((filter) => (
          <span
            key={filter}
            className="rounded-full bg-[#FFB200] px-2.5 py-1.5 text-sm font-bold text-slate-900"
          >
            {filter}
          </span>
        ))}
        <span className="rounded-full border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-bold text-slate-800">
          + filtro
        </span>
      </div>

      <p className="mt-4 text-sm font-bold uppercase tracking-[0.1em] text-slate-800">
        3 grupos no seu horário
      </p>

      <div className="mt-2 space-y-2.5">
        {GROUPS.map((group) => {
          const isJoined = joined.includes(group.id);
          return (
            <div
              key={group.id}
              className="rounded-2xl border border-[#0C2127]/10 bg-white p-3.5 shadow-sm"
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
                {isJoined ? "Solicitação enviada ✓" : "Entrar no grupo"}
              </button>
            </div>
          );
        })}
      </div>

      <p className="mt-4 text-center text-sm text-slate-800">
        Ninguém fica de fora por não conhecer o grupo.
      </p>
    </PrototypeShell>
  );
}