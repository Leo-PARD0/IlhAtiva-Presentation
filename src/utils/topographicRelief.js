const COASTLINE_ZERO_DISTANCE = 1.5;
const COLOR_LOW = [242, 214, 101];
const COLOR_MID = [168, 204, 102];
const COLOR_HIGH = [59, 122, 87];
const ELEVATION_BAND_SIZE = 100;
const BAND_START_LIGHTENING = 0.16;

function mercatorY(latitude) {
  const clampedLatitude = Math.max(-85.051129, Math.min(85.051129, latitude));
  const radians = (clampedLatitude * Math.PI) / 180;
  return (1 - Math.asinh(Math.tan(radians)) / Math.PI) / 2;
}

function pointInRing(point, ring) {
  let inside = false;
  for (
    let current = 0, previous = ring.length - 1;
    current < ring.length;
    previous = current, current += 1
  ) {
    const [currentX, currentY] = ring[current];
    const [previousX, previousY] = ring[previous];
    const crossesLatitude = (currentY > point[1]) !== (previousY > point[1]);
    if (
      crossesLatitude &&
      point[0] <
        ((previousX - currentX) * (point[1] - currentY)) /
          (previousY - currentY) +
          currentX
    ) {
      inside = !inside;
    }
  }
  return inside;
}

function distanceToSegmentSquared(point, segment) {
  const deltaX = segment.end[0] - segment.start[0];
  const deltaY = segment.end[1] - segment.start[1];
  const lengthSquared = deltaX * deltaX + deltaY * deltaY;
  if (lengthSquared === 0) {
    const offsetX = point[0] - segment.start[0];
    const offsetY = point[1] - segment.start[1];
    return offsetX * offsetX + offsetY * offsetY;
  }

  const fraction = Math.max(
    0,
    Math.min(
      1,
      ((point[0] - segment.start[0]) * deltaX +
        (point[1] - segment.start[1]) * deltaY) /
        lengthSquared,
    ),
  );
  const offsetX = point[0] - (segment.start[0] + fraction * deltaX);
  const offsetY = point[1] - (segment.start[1] + fraction * deltaY);
  return offsetX * offsetX + offsetY * offsetY;
}

function createGridProjection(islandBoundary, width, height) {
  const coordinates = islandBoundary?.geometry?.coordinates?.[0];
  if (!Array.isArray(coordinates) || coordinates.length < 4) {
    throw new Error("O limite da ilha precisa ser um anel Polygon válido.");
  }

  const ringCoordinates = coordinates.map((coordinate) => [...coordinate]);
  const first = ringCoordinates[0];
  const last = ringCoordinates[ringCoordinates.length - 1];
  if (first[0] !== last[0] || first[1] !== last[1]) {
    ringCoordinates.push([...first]);
  }

  const longitudes = ringCoordinates.map(([longitude]) => longitude);
  const latitudes = ringCoordinates.map(([, latitude]) => latitude);
  const west = Math.min(...longitudes);
  const east = Math.max(...longitudes);
  const north = Math.max(...latitudes);
  const south = Math.min(...latitudes);
  const northY = mercatorY(north);
  const southY = mercatorY(south);

  if (east === west || southY === northY) {
    throw new Error("O limite da ilha não cobre uma área válida.");
  }

  const project = ([longitude, latitude]) => [
    ((longitude - west) / (east - west)) * (width - 1),
    ((mercatorY(latitude) - northY) / (southY - northY)) * (height - 1),
  ];
  const ring = ringCoordinates.map(project);
  const segments = ring.slice(0, -1).map((start, index) => ({
    start,
    end: ring[index + 1],
  }));

  return {
    ring,
    segments,
    project,
  };
}

function validateContours(contours) {
  if (
    contours?.type !== "FeatureCollection" ||
    !Array.isArray(contours.features) ||
    contours.features.length === 0
  ) {
    throw new Error("O arquivo de curvas de nível não contém features.");
  }

  const elevations = contours.features.map((feature) => {
    const elevation = feature?.properties?.elevation_m;
    if (
      feature?.geometry?.type !== "LineString" ||
      !Array.isArray(feature.geometry.coordinates) ||
      feature.geometry.coordinates.length < 2 ||
      !Number.isFinite(elevation)
    ) {
      throw new Error(
        "Cada curva precisa ser uma LineString com elevation_m numérico.",
      );
    }
    return elevation;
  });
  const maxEle = Math.max(...elevations);
  if (maxEle <= 0) {
    throw new Error("As curvas de nível precisam conter uma elevação positiva.");
  }
  return maxEle;
}

export function createElevationGrid(
  contours,
  islandBoundary,
  width,
  height,
) {
  if (
    !Number.isInteger(width) ||
    !Number.isInteger(height) ||
    width < 3 ||
    height < 3
  ) {
    throw new Error("A grade de elevação precisa ter ao menos 3 × 3 células.");
  }

  const maxEle = validateContours(contours);
  const projection = createGridProjection(islandBoundary, width, height);
  const size = width * height;
  const landMask = new Uint8Array(size);
  const coastMask = new Uint8Array(size);
  const fixedMask = new Uint8Array(size);
  const elevationSums = new Float32Array(size);
  const elevationCounts = new Uint16Array(size);
  const values = new Float32Array(size);

  for (let row = 0; row < height; row += 1) {
    for (let column = 0; column < width; column += 1) {
      const index = row * width + column;
      const point = [column, row];
      const nearCoast = projection.segments.some(
        (segment) =>
          distanceToSegmentSquared(point, segment) <=
          COASTLINE_ZERO_DISTANCE * COASTLINE_ZERO_DISTANCE,
      );
      if (!nearCoast && !pointInRing(point, projection.ring)) continue;

      landMask[index] = 1;
      if (nearCoast) coastMask[index] = 1;
    }
  }

  for (const feature of contours.features) {
    const { coordinates } = feature.geometry;
    const elevation = feature.properties.elevation_m;
    for (let index = 0; index < coordinates.length - 1; index += 1) {
      const start = projection.project(coordinates[index]);
      const end = projection.project(coordinates[index + 1]);
      const distance = Math.max(
        Math.abs(end[0] - start[0]),
        Math.abs(end[1] - start[1]),
      );
      const steps = Math.max(1, Math.ceil(distance * 2));

      for (let step = 0; step <= steps; step += 1) {
        const fraction = step / steps;
        const column = Math.round(start[0] + (end[0] - start[0]) * fraction);
        const row = Math.round(start[1] + (end[1] - start[1]) * fraction);
        if (column < 0 || column >= width || row < 0 || row >= height) continue;

        const cell = row * width + column;
        if (!landMask[cell]) continue;
        elevationSums[cell] += elevation;
        elevationCounts[cell] += 1;
      }
    }
  }

  for (let index = 0; index < size; index += 1) {
    if (elevationCounts[index] > 0) {
      values[index] = elevationSums[index] / elevationCounts[index];
      fixedMask[index] = 1;
    }
  }

  const peakRings = contours.features
    .filter((feature) => {
      if (feature.properties.elevation_m !== maxEle) return false;
      const line = feature.geometry.coordinates;
      const firstPoint = line[0];
      const lastPoint = line[line.length - 1];
      return (
        firstPoint[0] === lastPoint[0] && firstPoint[1] === lastPoint[1]
      );
    })
    .map((feature) => feature.geometry.coordinates.map(projection.project));

  for (const peakRing of peakRings) {
    for (let row = 0; row < height; row += 1) {
      for (let column = 0; column < width; column += 1) {
        const index = row * width + column;
        if (landMask[index] && pointInRing([column, row], peakRing)) {
          values[index] = maxEle;
          fixedMask[index] = 1;
        }
      }
    }
  }

  for (let index = 0; index < size; index += 1) {
    if (coastMask[index]) {
      values[index] = 0;
      fixedMask[index] = 1;
    }
  }

  let current = values;
  let next = new Float32Array(size);
  const iterations = Math.max(100, Math.round(Math.max(width, height) * 0.25));

  // Relax the raster between fixed coastline and contour elevation constraints.
  for (let iteration = 0; iteration < iterations; iteration += 1) {
    next.set(current);
    for (let row = 1; row < height - 1; row += 1) {
      for (let column = 1; column < width - 1; column += 1) {
        const index = row * width + column;
        if (!landMask[index] || fixedMask[index]) continue;
        next[index] =
          (current[index - width] +
            current[index + width] +
            current[index - 1] +
            current[index + 1]) /
          4;
      }
    }
    [current, next] = [next, current];
  }

  return {
    width,
    height,
    maxEle,
    values: current,
    landMask,
    boundaryRing: projection.ring,
  };
}

export function normalizeElevation(elevation, maxEle) {
  const normalized = Math.max(0, Math.min(elevation / maxEle, 1));
  return Math.pow(normalized, 0.65);
}

function naturalColorChannel(elevation, maxEle, channel) {
  if (maxEle <= ELEVATION_BAND_SIZE) {
    const progress = normalizeElevation(elevation, maxEle);
    return (
      COLOR_LOW[channel] +
      (COLOR_HIGH[channel] - COLOR_LOW[channel]) * progress
    );
  }

  if (elevation <= ELEVATION_BAND_SIZE) {
    const progress = normalizeElevation(elevation, ELEVATION_BAND_SIZE);
    return (
      COLOR_LOW[channel] +
      (COLOR_MID[channel] - COLOR_LOW[channel]) * progress
    );
  }

  const progress = normalizeElevation(
    elevation - ELEVATION_BAND_SIZE,
    maxEle - ELEVATION_BAND_SIZE,
  );
  return (
    COLOR_MID[channel] +
    (COLOR_HIGH[channel] - COLOR_MID[channel]) * progress
  );
}

function writeElevationColor(target, offset, elevation, maxEle) {
  const safeElevation = Math.max(0, Math.min(elevation, maxEle));
  const bandStart =
    Math.floor(safeElevation / ELEVATION_BAND_SIZE) * ELEVATION_BAND_SIZE;
  const bandFraction =
    (safeElevation % ELEVATION_BAND_SIZE) / ELEVATION_BAND_SIZE;
  const atBandBoundary =
    safeElevation === bandStart || safeElevation === maxEle;
  const firstBand = safeElevation < ELEVATION_BAND_SIZE;
  const bandEnd = Math.min(bandStart + ELEVATION_BAND_SIZE, maxEle);
  const bandProgress =
    bandEnd === maxEle && maxEle % ELEVATION_BAND_SIZE !== 0
      ? (safeElevation - bandStart) / (bandEnd - bandStart)
      : bandFraction;

  for (let channel = 0; channel < 3; channel += 1) {
    const naturalColor = naturalColorChannel(
      safeElevation,
      maxEle,
      channel,
    );
    if (firstBand || atBandBoundary) {
      target[offset + channel] = Math.round(naturalColor);
      continue;
    }

    const startColor = naturalColorChannel(bandStart, maxEle, channel);
    const illuminatedStart =
      startColor + (255 - startColor) * BAND_START_LIGHTENING;
    const endColor = naturalColorChannel(bandEnd, maxEle, channel);
    target[offset + channel] = Math.round(
      illuminatedStart + (endColor - illuminatedStart) * bandProgress,
    );
  }
}

export function getElevationColor(elevation, maxEle) {
  const color = new Uint8ClampedArray(3);
  writeElevationColor(color, 0, elevation, maxEle);
  return [...color];
}

export function createTopographicRaster(contours, islandBoundary) {
  const ring = islandBoundary.geometry.coordinates[0];
  const west = Math.min(...ring.map(([longitude]) => longitude));
  const east = Math.max(...ring.map(([longitude]) => longitude));
  const north = Math.max(...ring.map(([, latitude]) => latitude));
  const south = Math.min(...ring.map(([, latitude]) => latitude));
  const mercatorWidth = (east - west) / 360;
  const mercatorHeight = mercatorY(south) - mercatorY(north);
  const maxDimension = 640;
  const width = Math.max(
    3,
    Math.round(
      maxDimension *
        Math.min(1, mercatorWidth / mercatorHeight),
    ),
  );
  const height = Math.max(
    3,
    Math.round(
      maxDimension *
        Math.min(1, mercatorHeight / mercatorWidth),
    ),
  );
  const grid = createElevationGrid(contours, islandBoundary, width, height);
  const pixels = new Uint8ClampedArray(width * height * 4);
  for (let index = 0; index < grid.values.length; index += 1) {
    if (!grid.landMask[index]) continue;

    const pixel = index * 4;
    writeElevationColor(pixels, pixel, grid.values[index], grid.maxEle);
    pixels[pixel + 3] = 255;
  }

  return {
    width,
    height,
    maxEle: grid.maxEle,
    pixels,
    coordinates: [
      [west, north],
      [east, north],
      [east, south],
      [west, south],
    ],
    boundaryRing: grid.boundaryRing,
  };
}

export function createTopographicCanvasFromRaster(raster) {
  const sourceCanvas = document.createElement("canvas");
  sourceCanvas.width = raster.width;
  sourceCanvas.height = raster.height;
  const sourceContext = sourceCanvas.getContext("2d");
  if (!sourceContext) {
    throw new Error("Não foi possível criar o contexto do canvas topográfico.");
  }

  const image = sourceContext.createImageData(raster.width, raster.height);
  image.data.set(raster.pixels);
  sourceContext.putImageData(image, 0, 0);

  const canvas = document.createElement("canvas");
  canvas.width = raster.width;
  canvas.height = raster.height;
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Não foi possível criar a camada raster topográfica.");
  }

  context.save();
  context.beginPath();
  raster.boundaryRing.forEach(([x, y], index) => {
    if (index === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  });
  context.closePath();
  context.clip();
  context.drawImage(sourceCanvas, 0, 0);
  context.restore();

  return {
    canvas,
    maxEle: raster.maxEle,
    coordinates: raster.coordinates,
  };
}

export function createTopographicCanvas(contours, islandBoundary) {
  return createTopographicCanvasFromRaster(
    createTopographicRaster(contours, islandBoundary),
  );
}
