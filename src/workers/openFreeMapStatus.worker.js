import { OPENFREEMAP_TILEJSON_URL } from "../lib/openFreeMap";

self.addEventListener("message", async ({ data }) => {
  const requestId = data?.requestId;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(OPENFREEMAP_TILEJSON_URL, {
      signal: controller.signal,
      cache: "no-store",
    });
    if (!response.ok) {
      self.postMessage({
        requestId,
        state: "unavailable",
        detail: `OpenFreeMap respondeu com HTTP ${response.status}.`,
      });
      return;
    }

    const tileJson = await response.json();
    const hasTiles = Array.isArray(tileJson.tiles) && tileJson.tiles.length > 0;
    const hasLandcover = tileJson.vector_layers?.some(
      (layer) => layer.id === "landcover",
    );
    if (!hasTiles || !hasLandcover) {
      self.postMessage({
        requestId,
        state: "unavailable",
        detail: "OpenFreeMap não disponibilizou tiles de cobertura terrestre.",
      });
      return;
    }

    self.postMessage({
      requestId,
      state: "connected",
      detail: "Conexão disponível. OpenFreeMap não exige chave de API.",
    });
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "AbortError";
    self.postMessage({
      requestId,
      state: timedOut ? "timeout" : "unavailable",
      detail: timedOut
        ? "A verificação do mapa excedeu 8 segundos."
        : "Não foi possível alcançar o OpenFreeMap.",
    });
  } finally {
    clearTimeout(timeout);
  }
});
