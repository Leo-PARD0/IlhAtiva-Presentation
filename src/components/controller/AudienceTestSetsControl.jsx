import { useState } from "react";
import { actions } from "@/lib/presentationStore";
import { AUDIENCE_TEST_SETS } from "@/utils/presentationData";

export default function AudienceTestSetsControl() {
  const [selectedId, setSelectedId] = useState(AUDIENCE_TEST_SETS[0]?.id ?? "");
  const selectedSet = AUDIENCE_TEST_SETS.find((set) => set.id === selectedId);

  return (
    <div className="flex h-full w-[300px] shrink-0 flex-col justify-between rounded-card border border-amber-300 bg-amber-50 px-2.5 py-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-amber-900">
          Teste · respostas mock
        </span>
        <span className="text-[10px] font-bold text-amber-800">
          {AUDIENCE_TEST_SETS.length} grupos
        </span>
      </div>
      <div className="flex min-w-0 items-center gap-2">
        <select
          aria-label="Grupo de respostas de teste"
          value={selectedId}
          title={selectedSet?.descricao}
          onChange={(event) => setSelectedId(event.currentTarget.value)}
          className="h-8 min-w-0 flex-1 rounded-control border border-amber-300 bg-white px-2 text-xs font-semibold text-slate-800 focus:border-amber-600 focus:outline-none"
        >
          {AUDIENCE_TEST_SETS.map((set) => (
            <option key={set.id} value={set.id}>
              {set.nome} · {set.total_pessoas} pessoas
            </option>
          ))}
        </select>
        <button
          type="button"
          disabled={!selectedSet}
          onClick={() => selectedSet && actions.applyAudienceTestSet(selectedSet)}
          className="h-8 shrink-0 rounded-control bg-amber-700 px-3 text-[10px] font-extrabold uppercase tracking-[0.04em] text-white transition hover:bg-amber-800 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          Aplicar teste
        </button>
      </div>
      <p className="truncate text-[10px] font-medium text-amber-900">
        Substitui total e respostas atuais; use só para testar.
      </p>
    </div>
  );
}
