const listeners = new Set();
const resources = new Map();
const screens = new Map([
  ["application", { id: "application", label: "Aplicativo", status: "loading" }],
  ["home", { id: "home", label: "Início", status: "pending" }],
  ["controller", { id: "controller", label: "Controle", status: "pending" }],
  ["stage", { id: "stage", label: "Telão · respiro", status: "pending" }],
  ["prototype", { id: "prototype", label: "Protótipo", status: "pending" }],
]);
let nextResourceId = 0;
let snapshot;
const seenResourceEntries = new Set();

function publish() {
  snapshot = {
    resources: [...resources.values()].sort((a, b) => b.startedAt - a.startedAt),
    screens: [...screens.values()],
  };
  listeners.forEach((listener) => listener());
  renderStartupShell();
}

function setScreen(id, label, status, details = "") {
  const previous = screens.get(id);
  screens.set(id, {
    id,
    label: label ?? previous?.label ?? id,
    status,
    details,
    startedAt: status === "loading" ? performance.now() : previous?.startedAt,
  });
  publish();
}

function addResource({ id, label, url, status = "loading", progress = null, details = "" }) {
  const resourceId = id ?? `resource-${++nextResourceId}`;
  const previous = resources.get(resourceId);
  resources.set(resourceId, {
    id: resourceId,
    label: label ?? previous?.label ?? url ?? "Recurso",
    url: url ?? previous?.url ?? "",
    status,
    progress,
    details,
    startedAt: previous?.startedAt ?? performance.now(),
    updatedAt: performance.now(),
  });
  publish();
  return resourceId;
}

function displayUrl(value) {
  try {
    const url = new URL(value, window.location.href);
    return url.origin === window.location.origin
      ? `${url.pathname}${url.search}`
      : `${url.host}${url.pathname}`;
  } catch {
    return String(value);
  }
}

function itemLabel(value, initiatorType) {
  const name = displayUrl(value);
  if (initiatorType === "iframe") return `Iframe · ${name}`;
  if (initiatorType === "img") return `Imagem · ${name}`;
  if (initiatorType === "script") return `Script · ${name}`;
  if (initiatorType === "css" || initiatorType === "link") return `Estilo · ${name}`;
  if (initiatorType === "font") return `Fonte · ${name}`;
  return name;
}

function renderStartupShell() {
  if (typeof document === "undefined") return;
  const active = document.getElementById("startup-active");
  const feed = document.getElementById("startup-feed");
  const progress = document.getElementById("startup-progress");
  const summary = document.getElementById("startup-summary");
  if (!active || !feed || !progress || !summary) return;

  const allItems = [...screens.values(), ...resources.values()];
  const inFlight = allItems.filter((item) => item.status === "loading");
  const current = inFlight.sort((a, b) => b.startedAt - a.startedAt)[0];
  active.textContent = current
    ? `Carregando agora · ${current.label}`
    : "Preparando o ambiente da apresentação";

  const observed = [...resources.values()];
  const completed = observed.filter(
    (item) => item.status === "loaded" || item.status === "failed",
  ).length;
  progress.max = Math.max(observed.length, 1);
  progress.value = completed;
  summary.textContent = observed.length
    ? `${completed} de ${observed.length} recursos observados`
    : "Aguardando os primeiros recursos";

  feed.replaceChildren();
  const rows = [...allItems]
    .sort((a, b) => b.startedAt - a.startedAt)
    .slice(0, 12);
  rows.forEach((item) => {
    const row = document.createElement("li");
    row.className = "startup-row";
    const label = document.createElement("span");
    label.textContent = item.label;
    const status = document.createElement("strong");
    status.textContent = statusLabel(item.status);
    row.append(label, status);
    feed.append(row);
  });
}

function statusLabel(status) {
  return {
    pending: "aguardando",
    loading: "carregando",
    loaded: "pronto",
    failed: "falhou",
    opaque: "opaco",
  }[status] ?? status;
}

function resourceError(url, message) {
  const failed = [...resources.values()].find(
    (item) => item.url === url && item.status === "loading",
  );
  addResource({
    id: failed?.id,
    url,
    label: failed?.label ?? `Recurso · ${displayUrl(url)}`,
    status: "failed",
    details: message || "O navegador não conseguiu carregar este recurso.",
  });
}

function observeResource(entry) {
  if (entry.initiatorType === "fetch" || entry.initiatorType === "xmlhttprequest") {
    return;
  }
  const entryId = `${entry.name}|${entry.startTime}|${entry.initiatorType}`;
  if (seenResourceEntries.has(entryId)) return;
  seenResourceEntries.add(entryId);

  const isOpaqueFrame = entry.initiatorType === "iframe";
  addResource({
    id: entryId,
    url: entry.name,
    label: itemLabel(entry.name, entry.initiatorType),
    status: isOpaqueFrame ? "opaque" : "loaded",
    details: isOpaqueFrame
      ? "O documento do iframe foi observado; chamadas internas de outra origem não são expostas."
      : `${Math.round(entry.duration)} ms${entry.transferSize ? ` · ${entry.transferSize} bytes` : ""}`,
  });
}

function startBrowserMonitoring() {
  if (typeof window === "undefined" || window.__ilhAtivaLoadingMonitor) {
    return () => {};
  }
  window.__ilhAtivaLoadingMonitor = true;

  let observer = null;
  if ("PerformanceObserver" in window) {
    try {
      observer = new PerformanceObserver((list) => {
        list.getEntries().forEach(observeResource);
      });
      observer.observe({ type: "resource", buffered: true });
    } catch {
      performance.getEntriesByType("resource").forEach(observeResource);
    }
  } else {
    performance.getEntriesByType("resource").forEach(observeResource);
  }

  const errorHandler = (event) => {
    const target = event.target;
    const url = target?.src || target?.href;
    if (url) resourceError(url, "Falha de carregamento informada pelo navegador.");
  };
  window.addEventListener("error", errorHandler, true);

  const originalFetch = window.fetch;
  let trackedFetch;
  if (typeof window.fetch === "function") {
    trackedFetch = (input, init) => {
      const url = typeof input === "string" ? input : input?.url ?? String(input);
      const id = addResource({
        label: `API · ${displayUrl(url)}`,
        url,
        details: "Aguardando resposta",
      });
      return originalFetch.call(window, input, init).then(
        (response) => {
          addResource({
            id,
            status: response.ok ? "loaded" : "failed",
            details: `HTTP ${response.status}`,
          });
          return response;
        },
        (error) => {
          addResource({
            id,
            status: "failed",
            details: error instanceof Error ? error.message : "Falha de rede",
          });
          throw error;
        },
      );
    };
    trackedFetch.__ilhAtivaTracked = true;
    window.fetch = trackedFetch;
  }

  const xhrPrototype =
    typeof XMLHttpRequest === "undefined" ? null : XMLHttpRequest.prototype;
  const originalOpen = xhrPrototype?.open;
  const originalSend = xhrPrototype?.send;
  if (typeof XMLHttpRequest !== "undefined") {
    const xhrRequests = new WeakMap();
    xhrPrototype.open = function openTracked(method, url, ...args) {
      xhrRequests.set(this, { method, url: String(url) });
      return originalOpen.call(this, method, url, ...args);
    };
    xhrPrototype.send = function sendTracked(...args) {
      const request = xhrRequests.get(this);
      const id = request
        ? addResource({
            label: `API · ${request.method} ${displayUrl(request.url)}`,
            url: request.url,
          })
        : null;

      if (id) {
        this.addEventListener("progress", (event) => {
          if (!event.lengthComputable) return;
          addResource({
            id,
            status: "loading",
            progress: event.total ? event.loaded / event.total : null,
            details: `${event.loaded} de ${event.total} bytes`,
          });
        });
        this.addEventListener("loadend", () => {
          const successful = this.status >= 200 && this.status < 400;
          addResource({
            id,
            status: successful ? "loaded" : "failed",
            progress: successful ? 1 : null,
            details: `HTTP ${this.status}`,
          });
        });
        this.addEventListener("error", () =>
          addResource({ id, status: "failed", details: "Falha de rede" }),
        );
      }

      return originalSend.apply(this, args);
    };
  }

  publish();
  return () => {
    observer?.disconnect();
    window.removeEventListener("error", errorHandler, true);
    if (trackedFetch && window.fetch === trackedFetch) window.fetch = originalFetch;
    if (xhrPrototype && xhrPrototype.open !== originalOpen) xhrPrototype.open = originalOpen;
    if (xhrPrototype && xhrPrototype.send !== originalSend) xhrPrototype.send = originalSend;
    window.__ilhAtivaLoadingMonitor = false;
    listeners.clear();
  };
}

export function subscribeLoading(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getLoadingSnapshot() {
  return snapshot;
}

export function registerScreen(id, label, status = "pending", details = "") {
  if (!screens.has(id)) setScreen(id, label, status, details);
}

export function updateScreen(id, label, status, details = "") {
  setScreen(id, label, status, details);
}

export function trackScreenImport(id, label, load) {
  if (screens.get(id)?.status !== "loaded") {
    setScreen(id, label, "loading", "Baixando o componente desta tela.");
  }
  return load().then(
    (module) => {
      setScreen(id, label, "loaded", "Componente carregado.");
      return module;
    },
    (error) => {
      setScreen(id, label, "failed", error instanceof Error ? error.message : "Falha ao carregar.");
      throw error;
    },
  );
}

export function updateTrackedRequest(id, label, url, status, details = "") {
  addResource({ id, label, url, status, details });
}

snapshot = { resources: [], screens: [...screens.values()] };
const stopBrowserMonitoring = startBrowserMonitoring();

if (import.meta.hot) {
  import.meta.hot.dispose(() => stopBrowserMonitoring());
}
