import { useEffect, useState } from "react";
import { updateTrackedRequest } from "@/lib/loadingMonitor";

const INITIAL_STATUS = { state: "checking", detail: "" };

export default function useOpenFreeMapStatus({ enabled = true } = {}) {
  const [status, setStatus] = useState(INITIAL_STATUS);

  useEffect(() => {
    if (!enabled) return undefined;

    let worker;
    try {
      worker = new Worker(
        new URL("../workers/openFreeMapStatus.worker.js", import.meta.url),
        { type: "module" },
      );
    } catch (error) {
      updateTrackedRequest(
        "api-openfreemap",
        "API · OpenFreeMap",
        "https://tiles.openfreemap.org/planet/latest",
        "failed",
        error instanceof Error ? error.message : "Não foi possível iniciar o verificador.",
      );
      setStatus({
        state: "unavailable",
        detail:
          error instanceof Error
            ? `Não foi possível iniciar o verificador do mapa: ${error.message}`
            : "Não foi possível iniciar o verificador do mapa.",
      });
      return undefined;
    }

    let requestId = 0;
    let lastCheckConnected = false;

    worker.addEventListener("message", (event) => {
      const responseId = event.data?.requestId;
      if (!responseId) return;
      updateTrackedRequest(
        `api-openfreemap-${responseId}`,
        "API · OpenFreeMap",
        "https://tiles.openfreemap.org/planet/latest",
        event.data.state === "connected" ? "loaded" : "failed",
        event.data.detail,
      );
      if (responseId !== requestId) return;
      lastCheckConnected = event.data.state === "connected";
      setStatus(event.data);
    });
    worker.addEventListener("error", (event) => {
      lastCheckConnected = false;
      updateTrackedRequest(
        `api-openfreemap-${requestId}`,
        "API · OpenFreeMap",
        "https://tiles.openfreemap.org/planet/latest",
        "failed",
        event.message || "O verificador do mapa parou inesperadamente.",
      );
      setStatus({
        state: "unavailable",
        detail: event.message || "O verificador do mapa parou inesperadamente.",
      });
    });

    const checkConnection = () => {
      requestId += 1;
      updateTrackedRequest(
        `api-openfreemap-${requestId}`,
        "API · OpenFreeMap",
        "https://tiles.openfreemap.org/planet/latest",
        "loading",
        "Verificando disponibilidade dos tiles.",
      );
      if (!lastCheckConnected) setStatus(INITIAL_STATUS);
      worker.postMessage({ requestId });
    };

    checkConnection();
    const interval = window.setInterval(checkConnection, 45_000);

    return () => {
      window.clearInterval(interval);
      worker.terminate();
    };
  }, [enabled]);

  return status;
}
