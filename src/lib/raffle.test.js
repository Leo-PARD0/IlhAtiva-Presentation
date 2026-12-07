import assert from "node:assert/strict";
import { test } from "node:test";
import {
  drawUniqueWinners,
  getAvailableRaffleCandidates,
  getLastRaffleDrawWinners,
  getRaffleCandidates,
  RAFFLE_MODES,
} from "./raffle.js";

test("creates a unique coordinate for each row and column", () => {
  const candidates = getRaffleCandidates({
    mode: RAFFLE_MODES.COORDINATES,
    rows: 2,
    columns: 3,
  });

  assert.deepEqual(
    candidates.map(({ row, column }) => [row, column]),
    [
      [1, 1],
      [1, 2],
      [1, 3],
      [2, 1],
      [2, 2],
      [2, 3],
    ],
  );
  assert.equal(new Set(candidates.map(({ id }) => id)).size, 6);
});

test("returns only valid named participants as candidates", () => {
  const candidates = getRaffleCandidates({
    mode: RAFFLE_MODES.NAMES,
    participants: [
      { id: "p1", name: " Ana ", surname: " Souza ", phoneSuffix: "1234" },
      { id: "p2", name: " " },
      null,
    ],
  });

  assert.deepEqual(candidates, [
    {
      id: "p1",
      kind: "person",
      name: "Ana",
      surname: "Souza",
      phoneSuffix: "1234",
    },
  ]);
});

test("draws the requested number of different winners without mutating candidates", () => {
  const candidates = [{ id: "a" }, { id: "b" }, { id: "c" }, { id: "d" }];
  const randomValues = [0.6, 0.1];

  const winners = drawUniqueWinners(candidates, 2, () => randomValues.shift());

  assert.deepEqual(winners, [{ id: "c" }, { id: "b" }]);
  assert.deepEqual(candidates, [{ id: "a" }, { id: "b" }, { id: "c" }, { id: "d" }]);
});

test("rejects a draw larger than the candidate pool", () => {
  assert.throws(
    () => drawUniqueWinners([{ id: "a" }], 2),
    /cannot exceed the number of participants/,
  );
});

test("removes drawn possibilities until the pool is reset", () => {
  const raffle = {
    mode: RAFFLE_MODES.COORDINATES,
    rows: 2,
    columns: 2,
    usedCandidateIds: [],
  };
  const firstPool = getAvailableRaffleCandidates(raffle);
  const firstDraw = drawUniqueWinners(firstPool, 2, () => 0);
  const secondPool = getAvailableRaffleCandidates({
    ...raffle,
    usedCandidateIds: firstDraw.map(({ id }) => id),
  });
  const secondDraw = drawUniqueWinners(secondPool, 2, () => 0);
  const exhaustedPool = getAvailableRaffleCandidates({
    ...raffle,
    usedCandidateIds: [...firstDraw, ...secondDraw].map(({ id }) => id),
  });
  const resetPool = getAvailableRaffleCandidates(raffle);

  assert.equal(secondPool.length, 2);
  assert.equal(exhaustedPool.length, 0);
  assert.equal(resetPool.length, 4);
  assert.equal(
    new Set([...firstDraw, ...secondDraw].map(({ id }) => id)).size,
    4,
  );
});

test("returns only the latest draw batch for the stage", () => {
  const raffle = {
    winners: [{ id: "a" }, { id: "b" }, { id: "c" }, { id: "d" }],
    lastDrawWinners: [{ id: "c" }, { id: "d" }],
  };

  assert.deepEqual(getLastRaffleDrawWinners(raffle), [
    { id: "c" },
    { id: "d" },
  ]);
});

test("shows only the last winner for saved results without draw batches", () => {
  const raffle = {
    winners: [{ id: "a" }, { id: "b" }, { id: "c" }],
  };

  assert.deepEqual(getLastRaffleDrawWinners(raffle), [{ id: "c" }]);
});
