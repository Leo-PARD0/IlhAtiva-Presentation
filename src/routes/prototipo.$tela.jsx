import { lazy, Suspense, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { registerScreen, trackScreenImport, updateScreen } from "@/lib/loadingMonitor";

function lazyPrototype(id, label, load) {
  registerScreen(`prototype-${id}`, label, "pending", "Aguardando abertura desta tela.");
  return lazy(() => trackScreenImport(`prototype-${id}`, label, load));
}

const SCREENS = {
  "tela-1": lazyPrototype(
    "tela-1",
    "Protótipo · espaços públicos",
    () => import("@/components/prototype/SpaceStatusScreen"),
  ),
  "tela-2": lazyPrototype(
    "tela-2",
    "Protótipo · grupo",
    () => import("@/components/prototype/GroupScreen"),
  ),
  "tela-3": lazyPrototype(
    "tela-3",
    "Protótipo · descoberta",
    () => import("@/components/prototype/DiscoverScreen"),
  ),
};

export const Route = createFileRoute("/prototipo/$tela")({
  component: PrototypeRoute,
  head: () => ({ meta: [{ title: "IlhAtiva · Protótipo" }] }),
});

function PrototypeRoute() {
  const { tela } = Route.useParams();
  const Screen = SCREENS[tela] ?? SCREENS["tela-1"];

  useEffect(() => {
    updateScreen("prototype", "Protótipo", "loading", `Abrindo ${tela}.`);
  }, [tela]);

  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-surface-light font-display text-lg font-bold text-petrol">
          Preparando o protótipo…
        </main>
      }
    >
      <PrototypeReady tela={tela} Screen={Screen} />
    </Suspense>
  );
}

function PrototypeReady({ tela, Screen }) {
  useEffect(() => {
    updateScreen("prototype", "Protótipo", "loaded", `${tela} pronto.`);
  }, [tela]);

  return <Screen />;
}
