import { createTopographicRaster } from "@/utils/topographicRelief";

self.addEventListener("message", ({ data }) => {
  try {
    const raster = createTopographicRaster(data.contours, data.islandBoundary);
    self.postMessage({ raster }, [raster.pixels.buffer]);
  } catch (error) {
    self.postMessage({
      error: error instanceof Error ? error.message : "Falha ao gerar o relevo.",
    });
  }
});
