import { useCallback, useEffect, useRef, useState } from "react";
import "maplibre-gl/dist/maplibre-gl.css";
import maplibreWorkerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?url";
<<<<<<< HEAD
=======
import useOpenFreeMapStatus from "@/hooks/useOpenFreeMapStatus";
import { OPENFREEMAP_TILEJSON_URL } from "@/lib/openFreeMap";
import { updateScreen } from "@/lib/loadingMonitor";
>>>>>>> main
import { cn } from "@/lib/utils";
import { createTopographicCanvasFromRaster } from "@/utils/topographicRelief";
import { loadTopographicRaster } from "@/lib/topographicMapLoader";
import { IMAGES } from "@/utils/presentationData";

export const THEME_CONFIG = {
  islandFill: "#F2D665",
  coastline: "#E86A24",
  coastlineWidth: 1.8,
  coastlineBlur: 0.4,
  coastlineOpacity: 0.9,
  seaGlow: "#8CCEEA",
  seaWaves: [
    { width: 7, blur: 2, opacity: 0.22 },
    { width: 12, blur: 4, opacity: 0.13 },
    { width: 18, blur: 6, opacity: 0.07 },
  ],
};

const MAP_CENTER = [-45.355, -23.825];
const MAP_BOUNDS = [
  [-45.805, -24.4],
  [-44.905, -23.25],
];

// Simplified coastline from OSM relation 2021025.
const ISLAND_BOUNDARY = {
  type: "Feature",
  properties: {},
  geometry: {
    type: "Polygon",
    coordinates: [
      [
        [-45.462051, -23.888361],
        [-45.459363, -23.898463],
        [-45.460629, -23.90899],
        [-45.455815, -23.919977],
        [-45.445274, -23.931527],
        [-45.427901, -23.939303],
        [-45.404661, -23.934765],
        [-45.380911, -23.929894],
        [-45.357432, -23.927917],
        [-45.345141, -23.923493],
        [-45.339098, -23.92413],
        [-45.325846, -23.911827],
        [-45.309556, -23.912418],
        [-45.301644, -23.912829],
        [-45.289917, -23.916164],
        [-45.280009, -23.930129],
        [-45.283016, -23.945169],
        [-45.27321, -23.959842],
        [-45.264034, -23.966367],
        [-45.235055, -23.949954],
        [-45.235418, -23.944285],
        [-45.234819, -23.931985],
        [-45.237925, -23.922728],
        [-45.238211, -23.908857],
        [-45.226593, -23.90218],
        [-45.240728, -23.893872],
        [-45.249706, -23.90217],
        [-45.261534, -23.892273],
        [-45.277619, -23.885092],
        [-45.270096, -23.880383],
        [-45.276297, -23.872719],
        [-45.290521, -23.86939],
        [-45.285527, -23.863185],
        [-45.281737, -23.849585],
        [-45.265327, -23.83857],
        [-45.247058, -23.83831],
        [-45.226792, -23.837076],
        [-45.243832, -23.837029],
        [-45.240559, -23.830142],
        [-45.242643, -23.82191],
        [-45.236887, -23.810517],
        [-45.237361, -23.801104],
        [-45.230793, -23.778413],
        [-45.238566, -23.767431],
        [-45.257503, -23.762085],
        [-45.267156, -23.743326],
        [-45.27686, -23.734902],
        [-45.293377, -23.733115],
        [-45.314666, -23.726149],
        [-45.341518, -23.727885],
        [-45.347968, -23.748529],
        [-45.352271, -23.768045],
        [-45.358401, -23.784934],
        [-45.370267, -23.814576],
        [-45.394159, -23.832981],
        [-45.41364, -23.847789],
        [-45.423789, -23.859925],
        [-45.432386, -23.867352],
        [-45.443173, -23.87525],
        [-45.451765, -23.884854],
        [-45.462051, -23.888361],
      ],
    ],
  },
};

function createMapStyle(relief, coastlineColor) {
  return {
    version: 8,
    sources: {
      "ilha-boundary": {
        type: "geojson",
        data: ISLAND_BOUNDARY,
        attribution: "© OpenStreetMap contributors",
      },
      "relief-canvas": {
        type: "canvas",
        canvas: relief.canvas,
        coordinates: relief.coordinates,
        animate: false,
      },
    },
    layers: [
      {
        id: "ilhabela-fill",
        type: "fill",
        source: "ilha-boundary",
        paint: {
          "fill-color": THEME_CONFIG.islandFill,
          "fill-opacity": 1,
        },
      },
      ...THEME_CONFIG.seaWaves.map((wave, index) => ({
        id: `ilhabela-sea-wave-${index + 1}`,
        type: "line",
        source: "ilha-boundary",
        paint: {
          "line-color": THEME_CONFIG.seaGlow,
          "line-width": wave.width,
          "line-blur": wave.blur,
          "line-opacity": wave.opacity,
        },
      })),
      {
        id: "ilhabela-relief-raster",
        type: "raster",
        source: "relief-canvas",
        paint: {
          "raster-opacity": 1,
          "raster-fade-duration": 0,
        },
      },
      {
        id: "ilhabela-coastline",
        type: "line",
        source: "ilha-boundary",
        paint: {
          "line-color": coastlineColor,
          "line-color-transition": { duration: 900 },
          "line-width": THEME_CONFIG.coastlineWidth,
          "line-blur": THEME_CONFIG.coastlineBlur,
          "line-opacity": THEME_CONFIG.coastlineOpacity,
        },
      },
    ],
  };
}

export default function IlhaMap({
  className,
  coastlineColor = THEME_CONFIG.coastline,
  mapStatus: statusOverride,
  mapStatusId = "topographic-map",
  onMapStateChange,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const coastlineColorRef = useRef(coastlineColor);
<<<<<<< HEAD
=======
  const onMapStateChangeRef = useRef(onMapStateChange);
  const localStatus = useOpenFreeMapStatus({ enabled: !statusOverride });
  const status = statusOverride ?? localStatus;
  const isConnected = status.state === "connected";
>>>>>>> main
  const [mapReady, setMapReady] = useState(false);
  const [mapFailed, setMapFailed] = useState(false);
  const [mapFailure, setMapFailure] = useState("");

  const reportMapState = useCallback(
    (nextStatus, details) => {
      updateScreen(
        mapStatusId,
        "Mapa · OpenFreeMap + relevo",
        nextStatus,
        details,
      );
      onMapStateChangeRef.current?.(nextStatus, details);
    },
    [mapStatusId],
  );

  useEffect(() => {
    onMapStateChangeRef.current = onMapStateChange;
  }, [onMapStateChange]);

  useEffect(() => {
    coastlineColorRef.current = coastlineColor;
    const map = mapRef.current;
    if (map?.isStyleLoaded() && map.getLayer("ilhabela-coastline")) {
      map.setPaintProperty("ilhabela-coastline", "line-color", coastlineColor);
    }
  }, [coastlineColor]);

  useEffect(() => {
<<<<<<< HEAD
    if (!containerRef.current) return undefined;
=======
    if (!isConnected) {
      setMapReady(false);
      setMapFailed(false);
      setMapFailure(status.detail || "");
      reportMapState(
        status.state === "checking" ? "loading" : "failed",
        status.detail ||
          (status.state === "checking"
            ? "Verificando OpenFreeMap antes de preparar o mapa."
            : "OpenFreeMap indisponível; a ilustração local ficará disponível."),
      );
      return undefined;
    }
>>>>>>> main

    if (!containerRef.current) return undefined;

    let active = true;
    let errorHandled = false;
    let map;
    setMapReady(false);
    setMapFailed(false);
    setMapFailure("");
    reportMapState("loading", "Preparando o mapa real e o relevo da ilha.");

    const initializeMap = async () => {
      try {
        const {
          Map: MapLibreMap,
          setWorkerUrl,
        } = await import("maplibre-gl");
        if (!active || !containerRef.current) return;

<<<<<<< HEAD
        const contoursResponse = await fetch(
          `${import.meta.env.BASE_URL}data/ilhabela-contours.geojson`,
        );
        if (!contoursResponse.ok) {
          throw new Error(
            `Falha ao carregar as curvas de nível (${contoursResponse.status}).`,
          );
        }
        const contours = await contoursResponse.json();
        const relief = createTopographicCanvas(contours, ISLAND_BOUNDARY);
=======
        const raster = await loadTopographicRaster(
          ISLAND_BOUNDARY,
          (details) => {
            if (active) reportMapState("loading", details);
          },
        );
        const relief = createTopographicCanvasFromRaster(raster);
>>>>>>> main
        if (!active || !containerRef.current) return;

        setWorkerUrl(maplibreWorkerUrl);

        map = new MapLibreMap({
          container: containerRef.current,
          style: createMapStyle(relief, coastlineColorRef.current),
          center: MAP_CENTER,
          zoom: 9.5,
          minZoom: 8.5,
          maxZoom: 14.5,
          maxBounds: MAP_BOUNDS,
          attributionControl: false,
          interactive: false,
          canvasContextAttributes: { alpha: true, antialias: true },
          dragRotate: false,
          pitchWithRotate: false,
          touchPitch: false,
        });
        mapRef.current = map;

        map.getCanvas().style.backgroundColor = "transparent";
        map.on("load", () => {
          if (!active) return;
          map.setPaintProperty(
            "ilhabela-coastline",
            "line-color",
            coastlineColorRef.current,
          );
          map.resize();
          map.fitBounds(
            [
              [-45.47, -23.972],
              [-45.221, -23.721],
            ],
            { padding: 15, duration: 0 },
          );
          setMapReady(true);
          reportMapState(
            "loaded",
            "Mapa OpenFreeMap e relevo local prontos antes da apresentação.",
          );
        });
        map.on("error", (event) => {
          if (!active || errorHandled) return;
          errorHandled = true;
          setMapReady(false);
          setMapFailed(true);
          const details =
            event.error?.message || "Erro ao carregar o mapa interativo.";
          setMapFailure(details);
          reportMapState("failed", details);
          mapRef.current = null;
          map.remove();
        });
      } catch (error) {
        if (!active) return;
        setMapFailed(true);
        const details =
          error instanceof Error
            ? error.message
            : "Não foi possível iniciar o mapa interativo.";
        setMapFailure(details);
        reportMapState("failed", details);
      }
    };

    void initializeMap();

    return () => {
      active = false;
      if (mapRef.current === map) mapRef.current = null;
      map?.remove();
    };
<<<<<<< HEAD
  }, []);
=======
  }, [isConnected, reportMapState, status.detail, status.state]);
>>>>>>> main

  const showMap = mapReady && !mapFailed;

  return (
    <div
      className={cn(
        "pointer-events-none relative h-full w-full max-w-full overflow-hidden bg-transparent",
        className,
      )}
      role="region"
      aria-label="Mapa topográfico interativo de Ilhabela"
      title={mapFailure ? `Exibindo imagem local: ${mapFailure}` : undefined}
    >
      {!mapFailed ? (
        <div
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            opacity: showMap ? 1 : 0,
          }}
          aria-hidden={!showMap}
        >
          <div
            ref={containerRef}
            className="h-full w-full bg-transparent"
          />
        </div>
      ) : null}
      {!showMap ? (
        <img
          src={IMAGES.topographicFallback}
          alt="Ilustração topográfica de Ilhabela"
          className="absolute inset-0 h-full w-full object-contain"
        />
      ) : null}
      {mapFailure ? (
        <span className="sr-only" role="status" aria-live="polite">
          Mapa interativo indisponível. Exibindo a ilustração local.
        </span>
      ) : null}
    </div>
  );
}
