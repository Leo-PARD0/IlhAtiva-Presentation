import { useEffect, useState } from "react";
import { Plus, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { actions } from "@/lib/presentationStore";
import { MAX_RAFFLE_DIMENSION, RAFFLE_MODES } from "@/lib/raffle";

function RaffleNameDialog({ raffle, open, onOpenChange }) {
  const [view, setView] = useState("registration");
  const [name, setName] = useState("");
  const [surname, setSurname] = useState("");
  const [phoneSuffix, setPhoneSuffix] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setView("registration");
      setError("");
    }
  }, [open]);

  const finish = () => {
    setView("registration");
    setError("");
    onOpenChange(false);
  };

  const addParticipant = (event) => {
    event.preventDefault();
    if (!name.trim()) {
      setError("O nome é obrigatório.");
      return;
    }
    if (phoneSuffix && !/^\d{1,15}$/.test(phoneSuffix.trim())) {
      setError("Use somente números no final do telefone.");
      return;
    }

    actions.addRaffleParticipant({ name, surname, phoneSuffix });
    setName("");
    setSurname("");
    setPhoneSuffix("");
    setError("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {view === "registration"
              ? "Cadastrar participantes"
              : "Lista de participantes"}
          </DialogTitle>
          <DialogDescription>
            {view === "registration"
              ? "O nome é obrigatório. Sobrenome e final do telefone são opcionais."
              : `${raffle.participants.length} nomes cadastrados para o sorteio.`}
          </DialogDescription>
        </DialogHeader>

        {view === "registration" ? (
          <form onSubmit={addParticipant} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="space-y-1 text-sm font-semibold text-slate-800">
                Nome *
                <input
                  required
                  maxLength={80}
                  value={name}
                  onChange={(event) => setName(event.currentTarget.value)}
                  aria-label="Nome obrigatório"
                  className="h-10 w-full rounded-md border border-border-default bg-white px-3 text-petrol"
                />
              </label>
              <label className="space-y-1 text-sm font-semibold text-slate-800">
                Sobrenome
                <input
                  maxLength={80}
                  value={surname}
                  onChange={(event) => setSurname(event.currentTarget.value)}
                  aria-label="Sobrenome opcional"
                  className="h-10 w-full rounded-md border border-border-default bg-white px-3 text-petrol"
                />
              </label>
              <label className="space-y-1 text-sm font-semibold text-slate-800">
                Final do número
                <input
                  type="tel"
                  inputMode="numeric"
                  pattern="[0-9]{0,15}"
                  maxLength={15}
                  value={phoneSuffix}
                  onChange={(event) => setPhoneSuffix(event.currentTarget.value)}
                  aria-label="Final do número opcional, somente dígitos"
                  className="h-10 w-full rounded-md border border-border-default bg-white px-3 text-petrol"
                />
              </label>
            </div>
            {error ? (
              <p role="alert" className="text-sm font-semibold text-rose-700">
                {error}
              </p>
            ) : null}
            <div className="flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => setView("list")}
                className="h-10 rounded-md border border-border-default px-4 text-sm font-bold text-petrol hover:bg-slate-100"
              >
                Visualizar lista ({raffle.participants.length})
              </button>
              <button
                type="button"
                onClick={finish}
                className="h-10 rounded-md border border-border-default px-4 text-sm font-bold text-petrol hover:bg-slate-100"
              >
                Finalizar
              </button>
              <button
                type="submit"
                className="flex h-10 items-center gap-1.5 rounded-md bg-petrol px-4 text-sm font-bold text-white hover:bg-[#173941]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Cadastrar +1
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-slate-700">
                {raffle.participants.length} nomes cadastrados
              </p>
              {raffle.participants.length > 0 ? (
                <button
                  type="button"
                  onClick={actions.clearRaffleParticipants}
                  className="text-sm font-bold text-rose-700 hover:text-rose-900"
                >
                  Limpar todos os nomes
                </button>
              ) : null}
            </div>
            <ul className="max-h-[50dvh] divide-y divide-border-subtle overflow-y-auto rounded-md border border-border-subtle">
              {raffle.participants.map((participant) => {
                const fullName = [participant.name, participant.surname]
                  .filter(Boolean)
                  .join(" ");
                return (
                  <li
                    key={participant.id}
                    className="flex items-center justify-between gap-3 px-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="break-words text-sm font-semibold text-petrol">
                        {fullName}
                      </p>
                      {participant.phoneSuffix ? (
                        <p className="mt-0.5 font-mono text-xs text-slate-600">
                          Final do número: ··{participant.phoneSuffix}
                        </p>
                      ) : null}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        actions.removeRaffleParticipant(participant.id)
                      }
                      aria-label={`Apagar ${fullName}`}
                      className="flex h-9 shrink-0 items-center gap-1 rounded-md px-2 text-sm font-semibold text-rose-700 hover:bg-rose-50"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                      Apagar
                    </button>
                  </li>
                );
              })}
              {raffle.participants.length === 0 ? (
                <li className="px-3 py-6 text-center text-sm text-slate-600">
                  Ainda não há nomes cadastrados.
                </li>
              ) : null}
            </ul>
            <div className="flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => setView("registration")}
                className="h-10 rounded-md border border-border-default px-4 text-sm font-bold text-petrol hover:bg-slate-100"
              >
                Voltar ao cadastro
              </button>
              <button
                type="button"
                onClick={finish}
                className="h-10 rounded-md bg-petrol px-4 text-sm font-bold text-white hover:bg-[#173941]"
              >
                Finalizar
              </button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default function RaffleSetupControl({ raffle }) {
  const [gridDialogOpen, setGridDialogOpen] = useState(false);
  const [rowsDraft, setRowsDraft] = useState("1");
  const [columnsDraft, setColumnsDraft] = useState("1");
  const [gridError, setGridError] = useState("");
  const [nameDialogOpen, setNameDialogOpen] = useState(false);

  const openNameDialog = () => {
    if (raffle.mode !== RAFFLE_MODES.NAMES) {
      actions.setRaffleMode(RAFFLE_MODES.NAMES);
    }
    setNameDialogOpen(true);
  };

  const openGridDialog = () => {
    setRowsDraft(String(raffle.rows ?? 1));
    setColumnsDraft(String(raffle.columns ?? 1));
    setGridError("");
    setGridDialogOpen(true);
  };

  const saveGrid = (event) => {
    event.preventDefault();
    const rows = Number(rowsDraft);
    const columns = Number(columnsDraft);
    if (
      !Number.isInteger(rows) ||
      rows < 1 ||
      rows > MAX_RAFFLE_DIMENSION ||
      !Number.isInteger(columns) ||
      columns < 1 ||
      columns > MAX_RAFFLE_DIMENSION
    ) {
      setGridError(`Informe números inteiros de 1 a ${MAX_RAFFLE_DIMENSION}.`);
      return;
    }

    actions.setRaffleGrid(rows, columns);
    setGridDialogOpen(false);
  };

  return (
    <>
      <div className="flex h-full shrink-0 items-stretch gap-2">
        <section className="flex h-full w-[272px] shrink-0 flex-col justify-between rounded-card border border-border-subtle bg-surface-base px-3 py-2">
          <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-slate-700">
            Tipo do sorteio
          </span>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={openGridDialog}
              aria-pressed={raffle.mode === RAFFLE_MODES.COORDINATES}
              className={`h-8 flex-1 rounded-control border px-2 text-[10px] font-bold uppercase leading-tight ${
                raffle.mode === RAFFLE_MODES.COORDINATES
                  ? "border-petrol bg-petrol text-white"
                  : "border-border-default bg-surface-light text-petrol hover:bg-slate-100"
              }`}
            >
              Fileira / coluna
            </button>
            <button
              type="button"
              onClick={openNameDialog}
              aria-pressed={raffle.mode === RAFFLE_MODES.NAMES}
              className={`h-8 flex-1 rounded-control border px-2 text-[10px] font-bold uppercase leading-tight ${
                raffle.mode === RAFFLE_MODES.NAMES
                  ? "border-petrol bg-petrol text-white"
                  : "border-border-default bg-surface-light text-petrol hover:bg-slate-100"
              }`}
            >
              Por nome
            </button>
          </div>
        </section>

        {raffle.mode === RAFFLE_MODES.COORDINATES ? (
          <div className="flex h-full w-[200px] shrink-0 flex-col justify-between rounded-card border border-border-subtle bg-surface-base px-3 py-2">
            <span className="text-[10px] font-bold uppercase text-slate-700">
              Grade configurada
            </span>
            <span className="font-display text-sm font-bold text-petrol">
              {raffle.rows} fileiras × {raffle.columns} colunas
            </span>
            <button
              type="button"
              onClick={openGridDialog}
              className="self-start text-[10px] font-bold uppercase text-teal-800 underline underline-offset-2"
            >
              Alterar grade
            </button>
          </div>
        ) : null}

        {raffle.mode === RAFFLE_MODES.NAMES ? (
          <section className="flex h-full w-[240px] shrink-0 flex-col justify-between rounded-card border border-border-subtle bg-surface-base px-3 py-2">
            <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-slate-700">
              Cadastro por nome
            </span>
            <span className="font-display text-sm font-bold text-petrol">
              {raffle.participants.length} participantes
            </span>
            <button
              type="button"
              onClick={() => setNameDialogOpen(true)}
              className="self-start text-[10px] font-bold uppercase text-teal-800 underline underline-offset-2"
            >
              Gerenciar nomes
            </button>
          </section>
        ) : null}
      </div>

      <RaffleNameDialog
        raffle={raffle}
        open={nameDialogOpen}
        onOpenChange={setNameDialogOpen}
      />

      <Dialog open={gridDialogOpen} onOpenChange={setGridDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Configurar fileiras e colunas</DialogTitle>
            <DialogDescription>
              Cada combinação de fileira e coluna será um participante do sorteio.
              Informe números de 1 a {MAX_RAFFLE_DIMENSION}.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={saveGrid} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1 text-sm font-semibold text-slate-800">
                Fileiras
                <input
                  required
                  type="number"
                  min="1"
                  max={MAX_RAFFLE_DIMENSION}
                  step="1"
                  value={rowsDraft}
                  onChange={(event) => setRowsDraft(event.currentTarget.value)}
                  className="h-10 w-full rounded-md border border-border-default bg-white px-3 text-petrol"
                />
              </label>
              <label className="space-y-1 text-sm font-semibold text-slate-800">
                Colunas
                <input
                  required
                  type="number"
                  min="1"
                  max={MAX_RAFFLE_DIMENSION}
                  step="1"
                  value={columnsDraft}
                  onChange={(event) =>
                    setColumnsDraft(event.currentTarget.value)
                  }
                  className="h-10 w-full rounded-md border border-border-default bg-white px-3 text-petrol"
                />
              </label>
            </div>
            {gridError ? (
              <p role="alert" className="text-sm font-semibold text-rose-700">
                {gridError}
              </p>
            ) : null}
            <button
              type="submit"
              className="h-10 w-full rounded-md bg-petrol px-4 text-sm font-bold text-white hover:bg-[#173941]"
            >
              Salvar grade
            </button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
