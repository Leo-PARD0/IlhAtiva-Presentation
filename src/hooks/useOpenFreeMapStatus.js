import { useEffect, useState } from "react";

const INITIAL_STATUS = { state: "checking", detail: "" };

export default function useOpenFreeMapStatus() {
  const [status, setStatus] = useState(INITIAL_STATUS);

  useEffect(() => {
    let worker;
    try {
      worker = new Worker(
        new URL("../workers/openFreeMapStatus.worker.js", import.meta.url),
        { type: "module" },
      );
    } catch (error) {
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
      if (event.data?.requestId !== requestId) return;
      lastCheckConnected = event.data.state === "connected";
      setStatus(event.data);
    });
    worker.addEventListener("error", (event) => {
      lastCheckConnected = false;
      setStatus({
        state: "unavailable",
        detail: event.message || "O verificador do mapa parou inesperadamente.",
      });
    });

    const checkConnection = () => {
      requestId += 1;
      if (!lastCheckConnected) setStatus(INITIAL_STATUS);
      worker.postMessage({ requestId });
    };

    checkConnection();
    const interval = window.setInterval(checkConnection, 45_000);

    return () => {
      window.clearInterval(interval);
      worker.terminate();
    };
  }, []);

  return status;
}
