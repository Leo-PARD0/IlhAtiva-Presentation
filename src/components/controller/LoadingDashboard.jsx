import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { EPICS } from "@/utils/presentationData";
import { OPENFREEMAP_TILEJSON_URL } from "@/lib/openFreeMap";
import {
  getLoadingSnapshot,
  registerScreen,
  subscribeLoading,
  updateScreen,
} from "@/lib/loadingMonitor";
import { preloadEssentialScreens } from "@/lib/preloadEssentialScreens";
import IlhaMap from "@/components/shared/IlhaMap";

const STATUS_LABELS = {
  pending: "Aguardando",
  loading: "Carregando",
  loaded: "Pronto",
  failed: "Falhou",
  opaque: "Opaco",
};

function ProgressBar({ status, progress }) {
  const isMeasurable = Number.isFinite(progress);
  return (
    <div className="h-2 overflow-hidden rounded-full bg-slate-200">
      {isMeasurable ? (
        <div
          className="h-full rounded-full bg-[#19B9A8] transition-[width] duration-300"
          style={{ width: `${Math.max(0, Math.min(1, progress)) * 100}%` }}
        />
      ) : status === "loading" ? (
        <div className="h-full w-1/3 animate-pulse rounded-full bg-[#FF8800]" />
      ) : (
        <div
          className={`h-full rounded-full ${
            status === "loaded" ? "w-full bg-[#19B9A8]" : "w-0"
          }`}
        />
      )}
    </div>
  );
}

function StatusCard({ item, kind }) {
  const statusColor =
    item.status === "loaded"
      ? "text-emerald-800"
      : item.status === "failed"
        ? "text-red-700"
        : item.status === "loading"
          ? "text-amber-800"
          : item.status === "opaque"
            ? "text-slate-600"
            : "text-slate-500";

  return (
    <article className="rounded-xl border border-slate-200 bg-white/90 p-3 shadow-sm">
      <div className="mb-2 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="break-words text-sm font-bold text-slate-900">{item.label}</p>
          {item.url ? (
            <p className="mt-1 break-all font-mono text-[10px] text-slate-500">
              {item.url}
            </p>
          ) : null}
        </div>
        <span className={`shrink-0 text-[10px] font-bold uppercase ${statusColor}`}>
          {STATUS_LABELS[item.status] ?? item.status}
        </span>
      </div>
      <ProgressBar status={item.status} progress={item.progress} />
      {item.details ? (
        <p className="mt-2 break-words text-xs leading-relaxed text-slate-600">
          {item.details}
        </p>
      ) : null}
      {kind ? (
        <span className="mt-2 inline-block rounded-full bg-[#E4F7F4] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-[#176E67]">
          {kind}
        </span>
      ) : null}
    </article>
  );
}

export default function LoadingDashboard({ onStart, mapStatus }) {
  const snapshot = useSyncExternalStore(
    subscribeLoading,
    getLoadingSnapshot,
    getLoadingSnapshot,
  );
  const [essentialReady, setEssentialReady] = useState(false);
  const [mapState, setMapState] = useState("pending");
  const [mapDetails, setMapDetails] = useState(
    "Aguardando a verificação de OpenFreeMap.",
  );
  const mapReady = mapState === "loaded" || mapState === "failed";
  const canStart = Boolean(onStart) && essentialReady && mapReady;

  const handleMapStateChange = (status, details) => {
    setMapState(status);
    setMapDetails(details);
  };

  useEffect(() => {
    updateScreen("application", "Aplicativo", "loaded", "Interface principal iniciada.");
    updateScreen("controller", "Controle", "loaded", "Painel de preparação disponível.");
    updateScreen("stage", "Telão · respiro", "pending", "Abra o Telão para ver a tela de espera.");
    EPICS.flatMap((epic) => epic.scenes).forEach((scene) => {
      registerScreen(
        `scene-${scene.id}`,
        `${scene.id} · ${scene.title}`,
        "pending",
        "Aguardando esta cena ser aberta no Telão.",
      );
    });

    updateScreen("fonts", "Fontes locais", "loading", "Aguardando fontes da identidade visual.");
    Promise.allSettled([
      preloadEssentialScreens({ includeController: true }),
      document.fonts?.ready ?? Promise.resolve(),
    ]).then(([, fontsResult]) => {
      updateScreen(
        "fonts",
        "Fontes locais",
        fontsResult.status === "fulfilled" ? "loaded" : "failed",
        fontsResult.status === "fulfilled"
          ? "Fontes carregadas ou fallback aplicado."
          : "Falha ao aguardar as fontes; o navegador usará o fallback.",
      );
      setEssentialReady(true);
    });
  }, []);

  const resources = snapshot.resources;
  const screens = snapshot.screens;
  const sceneDefinitions = useMemo(
    () => EPICS.flatMap((epic) => epic.scenes),
    [],
  );
  const sceneIds = useMemo(
    () => new Set(sceneDefinitions.map((scene) => `scene-${scene.id}`)),
    [sceneDefinitions],
  );
  const screensById = new Map(screens.map((item) => [item.id, item]));
  const scenes = sceneDefinitions.map(
    (scene) =>
      screensById.get(`scene-${scene.id}`) ?? {
        id: `scene-${scene.id}`,
        label: `${scene.id} · ${scene.title}`,
        status: "pending",
        details: "Aguardando esta cena ser aberta no Telão.",
      },
  );
  const active = useMemo(
    () =>
      [...resources, ...screens]
        .filter((item) => item.status === "loading")
        .sort((a, b) => b.startedAt - a.startedAt)[0],
    [resources, screens],
  );
  const failedCount =
    resources.filter((item) => item.status === "failed").length +
    screens.filter((item) => item.status === "failed").length;
  const loadedCount =
    resources.filter((item) => item.status === "loaded").length +
    screens.filter(
      (item) => !sceneIds.has(item.id) && item.status === "loaded",
    ).length;
  const waitingCount = scenes.filter((item) => item.status === "pending").length;
  const componentItems = [
    ...screens
      .filter(
        (item) =>
          !sceneIds.has(item.id) && item.id !== "controller-map",
      )
      .map((item) => ({ ...item, kind: "Componente" })),
    ...resources.map((item) => ({ ...item, kind: "Rede" })),
  ];
  if (!resources.some((item) => item.id.startsWith("api-openfreemap"))) {
    componentItems.push({
      id: "api-openfreemap",
      label: "API · OpenFreeMap",
      url: OPENFREEMAP_TILEJSON_URL,
      status:
        mapStatus.state === "connected"
          ? "loaded"
          : mapStatus.state === "checking"
            ? "loading"
            : mapStatus.state === "timeout" || mapStatus.state === "unavailable"
              ? "failed"
              : "pending",
      details: mapStatus.detail || "Verificação opcional de conectividade do mapa.",
      progress: null,
      kind: "Rede",
    });
  }
  const visibleComponents = componentItems.filter(
    (item) => item.id !== active?.id,
  );
  const visibleScenes = scenes.filter((item) => item.id !== active?.id);

  return (
    <main className="relative z-10 flex h-dvh min-h-0 flex-1 flex-col overflow-hidden bg-[#E8EEE9] text-slate-900">
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-7">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4">
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#176E67]">
              IlhAtiva · preparação
            </p>
            <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              Status do sistema
            </h1>
            <p className="mt-1 text-xs text-slate-600">
              Recursos externos são opcionais; falhas aparecem como aviso e não bloqueiam o início.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-[10px] font-bold uppercase tracking-wide">
            <span className="rounded-full bg-white px-3 py-1.5 text-[#176E67]">
              {loadedCount} componentes e recursos prontos
            </span>
            <span className="rounded-full bg-white px-3 py-1.5 text-amber-800">
              {waitingCount} cenas aguardando uso
            </span>
            {failedCount ? (
              <span className="rounded-full bg-red-100 px-3 py-1.5 text-red-800">
                {failedCount} avisos
              </span>
            ) : null}
          </div>
        </header>

        {active ? (
          <section
            aria-live="polite"
            className="mx-auto w-full max-w-2xl rounded-2xl border border-[#19B9A8]/40 bg-[#1C424A] p-5 text-white shadow-lg sm:p-7"
          >
            <p className="text-center text-[10px] font-bold uppercase tracking-[0.18em] text-[#83E6DB]">
              Processo ativo agora
            </p>
            <h2 className="mt-2 break-words text-center font-display text-xl font-bold sm:text-2xl">
              {active.label}
            </h2>
            <div className="mt-5">
              <ProgressBar status={active.status} progress={active.progress} />
            </div>
            {active.details ? (
              <p className="mt-3 text-center text-xs text-white/75">{active.details}</p>
            ) : null}
          </section>
        ) : (
          <section className="mx-auto w-full max-w-2xl rounded-2xl border border-[#19B9A8]/40 bg-[#1C424A] p-5 text-center text-white shadow-lg sm:p-7">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#83E6DB]">
              Preparação essencial concluída
            </p>
            <h2 className="mt-2 font-display text-xl font-bold sm:text-2xl">
              Pronto para iniciar
            </h2>
          </section>
        )}

        {failedCount ? (
          <p role="status" className="rounded-xl border border-orange-300 bg-orange-50 p-3 text-sm text-orange-950">
            Há recursos indisponíveis. O modo offline continua disponível; confira os detalhes abaixo.
          </p>
        ) : null}

        <div className="grid gap-5 md:grid-cols-2">
          <section className="min-w-0">
            <div className="mb-2 flex items-center justify-between gap-3">
              <h2 className="text-xs font-black uppercase tracking-[0.14em] text-slate-700">
                Componentes e recursos
              </h2>
              <span className="text-[10px] text-slate-500">
                OpenFreeMap: {mapStatus.state === "connected" ? "online" : mapStatus.state}
              </span>
            </div>
            <div className="grid gap-3">
              <article className="overflow-hidden rounded-xl border border-slate-200 bg-white/90 shadow-sm">
                <div className="flex items-center justify-between gap-3 px-3 pt-3">
                  <p className="text-sm font-bold text-slate-900">
                    Prévia do mapa real · Ilhabela e relevo
                  </p>
                  <span
                    className={`shrink-0 text-[10px] font-bold uppercase ${
                      mapState === "loaded"
                        ? "text-emerald-800"
                        : mapState === "failed"
                          ? "text-red-700"
                          : "text-amber-800"
                    }`}
                  >
                    {STATUS_LABELS[mapState] ?? mapState}
                  </span>
                </div>
                <div className="mt-2 h-56 bg-[#E8EEE9]">
                  <IlhaMap
                    className="h-full w-full"
                    mapStatus={mapStatus}
                    mapStatusId="controller-map"
                    onMapStateChange={handleMapStateChange}
                  />
                </div>
                <p className="px-3 py-2 text-xs leading-relaxed text-slate-600">
                  {mapDetails}
                </p>
              </article>
              {visibleComponents.map((item) => (
                <StatusCard key={item.id} item={item} kind={item.kind} />
              ))}
            </div>
          </section>

          <section className="min-w-0">
            <h2 className="mb-2 text-xs font-black uppercase tracking-[0.14em] text-slate-700">
              Cenas da apresentação
            </h2>
            <div className="grid gap-3">
              {visibleScenes.map((item) => (
                <StatusCard key={item.id} item={item} kind="Cena" />
              ))}
            </div>
          </section>
        </div>

        </div>
      </div>
      <footer className="z-20 shrink-0 border-t border-slate-300 bg-[#E8EEE9]/95 px-4 py-3 backdrop-blur sm:px-7">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-semibold text-slate-600">
            {!onStart
              ? "Abrindo o controle da apresentação…"
              : essentialReady
                ? mapReady
                  ? "Cenas e mapa preparados. A apresentação começa somente no clique."
                  : "Aguardando o mapa real ou a confirmação de indisponibilidade…"
                : "Aguardando componentes essenciais…"}
          </p>
          <button
            type="button"
            onClick={onStart}
            disabled={!canStart}
            className="rounded-xl bg-[#FF8800] px-6 py-3 text-sm font-black uppercase tracking-[0.1em] text-[#1C424A] shadow-md transition hover:bg-[#FFB200] disabled:cursor-wait disabled:opacity-50"
          >
            Iniciar apresentação
          </button>
        </div>
      </footer>
    </main>
  );
}
