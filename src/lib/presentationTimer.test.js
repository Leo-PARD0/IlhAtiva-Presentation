import assert from "node:assert/strict";
import { test } from "node:test";
import {
  elapsedSecondsForAct,
  elapsedSecondsSince,
  startPresentationTimer,
  transitionAct,
} from "./presentationTimer.js";

test("scene changes before start select an act without starting its timer", () => {
  const patch = transitionAct(
    {
      presentationStartedAt: null,
      actTimers: {},
      timerActId: null,
      scheduleBalanceSeconds: 0,
    },
    2,
    900,
    5000,
  );

  assert.deepEqual(patch, {
    timerActId: 2,
    scheduleBalanceSeconds: 0,
  });
  assert.equal(patch.actTimers, undefined);
});

test("explicit start creates the total and act start timestamps once", () => {
  const current = {
    presentationStartedAt: null,
    actTimers: {},
    timerActId: 2,
    scheduleBalanceSeconds: 12,
  };
  const patch = startPresentationTimer(current, 2, 900, 5000);

  assert.equal(patch.presentationStartedAt, 5000);
  assert.deepEqual(patch.actTimers[2], {
    startedAt: 5000,
    plannedSeconds: 900,
    elapsedSeconds: 0,
    finishedAt: null,
  });
  assert.equal(patch.scheduleBalanceSeconds, 0);
  assert.equal(startPresentationTimer({ ...current, ...patch }, 2, 900, 9000), null);
});

test("a persisted start timestamp resumes elapsed time after reload", () => {
  assert.equal(elapsedSecondsSince(5000, 9000), 4);
  assert.equal(elapsedSecondsSince(null, 9000), 0);
});

test("switching acts after start closes the previous act and starts the next", () => {
  const patch = transitionAct(
    {
      presentationStartedAt: 5000,
      timerActId: 1,
      scheduleBalanceSeconds: 0,
      actTimers: {
        1: {
          startedAt: 5000,
          plannedSeconds: 900,
          elapsedSeconds: null,
          finishedAt: null,
        },
      },
    },
    2,
    1200,
    7000,
  );

  assert.equal(patch.actTimers[1].elapsedSeconds, 2);
  assert.equal(patch.actTimers[1].finishedAt, 7000);
  assert.equal(patch.actTimers[2].startedAt, 7000);
  assert.equal(patch.actTimers[2].plannedSeconds, 1200);
  assert.equal(patch.actTimers[2].elapsedSeconds, 0);
});

test("returning to a paused act resumes its counter without losing total seconds", () => {
  const presentationStartedAt = 1000;
  let state = {
    presentationStartedAt,
    timerActId: 1,
    scheduleBalanceSeconds: 0,
    actTimers: {
      1: {
        startedAt: presentationStartedAt,
        plannedSeconds: 10,
        elapsedSeconds: 0,
        finishedAt: null,
      },
    },
  };

  state = {
    ...state,
    ...transitionAct(state, 2, 20, 4500),
  };
  assert.equal(state.actTimers[1].elapsedSeconds, 3);
  assert.equal(state.actTimers[1].finishedAt, 4500);

  state = {
    ...state,
    ...transitionAct(state, 1, 10, 7000),
  };
  assert.equal(state.actTimers[2].elapsedSeconds, 3);
  assert.equal(state.actTimers[1].elapsedSeconds, 3);
  assert.equal(state.actTimers[1].finishedAt, null);

  const now = 9000;
  const activeActSeconds = elapsedSecondsForAct(
    state.actTimers[1],
    state.actTimers,
    presentationStartedAt,
    now,
  );
  const pausedActSeconds = state.actTimers[2].elapsedSeconds;
  const totalSeconds = elapsedSecondsSince(presentationStartedAt, now);

  assert.equal(activeActSeconds, 5);
  assert.equal(pausedActSeconds, 3);
  assert.equal(activeActSeconds + pausedActSeconds, totalSeconds);
});
