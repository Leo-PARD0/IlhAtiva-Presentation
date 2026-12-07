import { createTopographicRaster } from "@/utils/topographicRelief";

const CONTOURS_URL = `${import.meta.env.BASE_URL}data/ilhabela-contours.geojson`;
let rasterPromise;

function createWorkerRaster(contours, islandBoundary, onProgress) {
  let worker;
  try {
    worker = new Worker(
      new URL("../workers/topographicRelief.worker.js", import.meta.url),
      { type: "module" },
    );
  } catch (error) {
    onProgress(
      `Worker indisponível; gerando o relevo nesta thread. ${
        error instanceof Error ? error.message : ""
      }`.trim(),
    );
    return Promise.resolve(createTopographicRaster(contours, islandBoundary));
  }

  onProgress("Gerando a grade de relevo em uma thread de trabalho.");
  return new Promise((resolve, reject) => {
    worker.addEventListener(
      "message",
      ({ data }) => {
        worker.terminate();
        if (data.error) {
          reject(new Error(data.error));
          return;
        }
        resolve(data.raster);
      },
      { once: true },
    );
    worker.addEventListener(
      "error",
      (event) => {
        worker.terminate();
        reject(
          new Error(event.message || "A thread de geração do relevo falhou."),
        );
      },
      { once: true },
    );
    try {
      worker.postMessage({ contours, islandBoundary });
    } catch (error) {
      worker.terminate();
      reject(error);
    }
  });
}

export function loadTopographicRaster(islandBoundary, onProgress = () => {}) {
  if (!rasterPromise) {
    rasterPromise = (async () => {
      onProgress("Carregando as curvas de nível locais.");
      const response = await fetch(CONTOURS_URL);
      if (!response.ok) {
        throw new Error(
          `Falha ao carregar as curvas de nível (${response.status}).`,
        );
      }

      const contours = await response.json();
      if (typeof Worker === "undefined") {
        onProgress("Worker indisponível; gerando o relevo nesta thread.");
        return createTopographicRaster(contours, islandBoundary);
      }

      return createWorkerRaster(contours, islandBoundary, onProgress).catch(
        (error) => {
          onProgress(
            `Worker falhou; gerando o relevo nesta thread. ${
              error instanceof Error ? error.message : ""
            }`.trim(),
          );
          return createTopographicRaster(contours, islandBoundary);
        },
      );
    })().catch((error) => {
      rasterPromise = undefined;
      throw error;
    });
  }

  return rasterPromise;
}
