export function transitionAct(current, actId, plannedSeconds, now = Date.now()) {
  if (!current.presentationStartedAt) {
    return {
      timerActId: actId,
      scheduleBalanceSeconds: current.scheduleBalanceSeconds ?? 0,
    };
  }

  const isSameAct = String(current.timerActId) === String(actId);
  const actTimers = { ...(current.actTimers ?? {}) };
  const runningTimer = actTimers[current.timerActId];
  if (isSameAct && runningTimer && runningTimer.finishedAt == null) return {};

  const totalElapsedSeconds = elapsedSecondsSince(
    current.presentationStartedAt,
    now,
  );
  const recordedElapsedSeconds = Object.values(actTimers).reduce(
    (total, timer) => total + (timer.elapsedSeconds ?? 0),
    0,
  );
  const unallocatedElapsedSeconds = Math.max(
    0,
    totalElapsedSeconds - recordedElapsedSeconds,
  );

  if (runningTimer && runningTimer.finishedAt == null) {
    actTimers[current.timerActId] = {
      ...runningTimer,
      elapsedSeconds:
        (runningTimer.elapsedSeconds ?? 0) + unallocatedElapsedSeconds,
      finishedAt: now,
    };
  }

  const targetTimer = actTimers[actId];
  if (!targetTimer) {
    actTimers[actId] = {
      startedAt: now,
      plannedSeconds,
      elapsedSeconds: 0,
      finishedAt: null,
    };
  } else if (targetTimer.finishedAt != null) {
    actTimers[actId] = {
      ...targetTimer,
      startedAt: now,
      finishedAt: null,
    };
  }

  const scheduleBalanceSeconds = Object.values(actTimers).reduce(
    (balance, timer) =>
      timer.finishedAt == null
        ? balance
        : balance + (timer.elapsedSeconds ?? 0) - timer.plannedSeconds,
    0,
  );

  return { actTimers, timerActId: actId, scheduleBalanceSeconds };
}

export function startPresentationTimer(current, actId, plannedSeconds, now = Date.now()) {
  if (current.presentationStartedAt) return null;

  const startedState = {
    ...current,
    presentationStartedAt: now,
    actTimers: {},
    timerActId: null,
    scheduleBalanceSeconds: 0,
  };
  return {
    presentationStartedAt: now,
    ...transitionAct(startedState, actId, plannedSeconds, now),
  };
}

export function elapsedSecondsSince(startedAt, now = Date.now()) {
  return startedAt ? Math.max(0, Math.floor((now - startedAt) / 1000)) : 0;
}

export function elapsedSecondsForAct(
  actTimer,
  actTimers,
  presentationStartedAt,
  now = Date.now(),
) {
  if (!actTimer) return 0;

  const recordedElapsedSeconds = Object.values(actTimers ?? {}).reduce(
    (total, timer) => total + (timer.elapsedSeconds ?? 0),
    0,
  );
  const pendingElapsedSeconds = Math.max(
    0,
    elapsedSecondsSince(presentationStartedAt, now) - recordedElapsedSeconds,
  );

  return (
    (actTimer.elapsedSeconds ?? 0) +
    (actTimer.finishedAt == null ? pendingElapsedSeconds : 0)
  );
}
