import assert from "node:assert/strict";
import { test } from "node:test";
import {
  createElevationGrid,
  getElevationColor,
  normalizeElevation,
} from "./topographicRelief.js";

const islandBoundary = {
  type: "Feature",
  properties: {},
  geometry: {
    type: "Polygon",
    coordinates: [
      [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
        [-1, -1],
      ],
    ],
  },
};

const contours = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: { elevation_m: 100 },
      geometry: {
        type: "LineString",
        coordinates: [
          [-1, 0],
          [1, 0],
        ],
      },
    },
  ],
};

test("interpolates a continuous elevation grid with a zero-height coastline", () => {
  const grid = createElevationGrid(contours, islandBoundary, 21, 21);
  const valuesOnCoast = [
    grid.values[10],
    grid.values[10 * grid.width],
    grid.values[20 * grid.width + 10],
    grid.values[10 * grid.width + 20],
  ];
  const columnValues = Array.from(
    { length: 11 },
    (_, row) => grid.values[row * grid.width + 10],
  );

  assert.ok(valuesOnCoast.every((value) => value === 0));
  assert.equal(columnValues[10], 100);
  assert.ok(columnValues.some((value) => value > 0 && value < 100));
  assert.ok(new Set(columnValues).size > 2);
});

test("maps the continuous elevation range to the requested color curve", () => {
  assert.equal(normalizeElevation(0, 1000), 0);
  assert.equal(normalizeElevation(1000, 1000), 1);
  assert.equal(normalizeElevation(250, 1000), Math.pow(0.25, 0.65));
  assert.equal(normalizeElevation(-100, 1000), 0);
  assert.equal(normalizeElevation(1200, 1000), 1);
  assert.deepEqual(getElevationColor(0, 1000), [242, 214, 101]);
  assert.deepEqual(getElevationColor(100, 1000), [168, 204, 102]);
  assert.ok(
    getElevationColor(100.01, 1000).every(
      (channel, index) =>
        channel > getElevationColor(100, 1000)[index],
    ),
  );
  assert.notDeepEqual(
    getElevationColor(150, 1000),
    getElevationColor(100, 1000),
  );
  assert.ok(
    getElevationColor(200.01, 1000).every(
      (channel, index) =>
        channel > getElevationColor(200, 1000)[index],
    ),
  );
  assert.deepEqual(getElevationColor(1000, 1000), [59, 122, 87]);
});
