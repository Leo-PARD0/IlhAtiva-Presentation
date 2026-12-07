import { lazy, Suspense } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { registerScreen, trackScreenImport } from "@/lib/loadingMonitor";

registerScreen("home-content", "Página inicial", "pending", "Carrega quando a rota inicial é aberta.");
const LaunchPage = lazy(() =>
  trackScreenImport(
    "home-content",
    "Página inicial",
    () => import("@/components/home/LaunchPage"),
  ),
);

export const Route = createFileRoute("/")({
  component: () => (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-surface-light font-display text-lg font-bold text-petrol">
          Preparando a página inicial…
        </main>
      }
    >
      <LaunchPage />
    </Suspense>
  ),
  head: () => ({
    meta: [
      { title: "IlhAtiva · Palco ao vivo" },
      {
        name: "description",
        content:
          "Apresentação ao vivo do IlhAtiva: UX Design aplicado à experiência do esportista nos espaços públicos de Ilhabela.",
      },
    ],
  }),
});
