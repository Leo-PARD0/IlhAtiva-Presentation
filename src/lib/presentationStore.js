import { useEffect, useSyncExternalStore } from "react";
import {
  AUDIENCE_TOPICS,
  AUDIENCE_PERSONAS_SCENE,
  ACT_DURATIONS,
  EPICS,
  epicOfScene,
  findScene,
} from "@/utils/presentationData";
import { DEFAULT_SPEAKER, getConfiguredSpeaker } from "@/utils/presentationSpeakers";

export const STORAGE_KEY = "ilhativa-stage-v1";
const CHANNEL_NAME = "ilhativa-stage";
const LAN_STATE_EVENT = "ilhativa:state";

const emptyPersona = () => ({
  name: "",
  sport: "",
  frequency: "",
  barreira: "",
  frustration: 0,
  tick: 0,
});

const audienceQuestions = AUDIENCE_TOPICS.flatMap((topic) => topic.questions);

function createEmptyAudienceVariables() {
  return Object.fromEntries([
    ["total_pessoas", null],
    ...audienceQuestions.map((question) => [question.variable, 0]),
  ]);
}

function normalizeAudienceTotal(value) {
  const numericValue = Number(value);
  if (value == null || value === "" || !Number.isFinite(numericValue) || numericValue < 0) {
    return null;
  }
  return Math.floor(numericValue);
}

function normalizeAudienceCount(value, total) {
  const numericValue = Number(value);
  const count = Number.isFinite(numericValue)
    ? Math.max(0, Math.floor(numericValue))
    : 0;
  return total == null ? count : Math.min(count, total);
}

function hydrateAudienceVariables(savedState) {
  const savedVariables = savedState?.audienceVariables ?? {};
  const total = normalizeAudienceTotal(
    savedVariables.total_pessoas ?? savedState?.audienceTotal,
  );
  const variables = createEmptyAudienceVariables();
  variables.total_pessoas = total;

  AUDIENCE_TOPICS.forEach((topic) => {
    topic.questions.forEach((question) => {
      const hasSavedVariable = Object.prototype.hasOwnProperty.call(
        savedVariables,
        question.variable,
      );
      const savedCount = hasSavedVariable
        ? savedVariables[question.variable]
        : savedState?.audienceResponses?.[topic.id]?.[question.id];
      variables[question.variable] = normalizeAudienceCount(savedCount, total);
    });
  });

  return variables;
}

export const defaultState = {
  epic: 0,
  scene: "1.1",
  polo: DEFAULT_SPEAKER,
  presentationStartedAt: null,
  actTimers: {},
  timerActId: null,
  scheduleBalanceSeconds: 0,
  audienceVariables: createEmptyAudienceVariables(),
  reveal: 0,
  breath: false,
  epicTick: 0,
  pendingTransition: null,
  sceneAnimationsEnabled: true,
  story: 0,
  personas: [emptyPersona(), emptyPersona()],
  audienceResponses: {},
};

const hotData = import.meta.hot?.data;
let state = hotData?.state ?? defaultState;
let hydrated = hotData?.hydrated ?? false;
let channel = null;
let storageBound = false;
let storageListener = null;
const listeners = hotData?.listeners ?? new Set();

const isBrowser = () => typeof window !== "undefined";

function emit() {
  listeners.forEach((listener) => listener());
}

function receiveLanState(nextState) {
  if (!nextState || typeof nextState !== "object" || Array.isArray(nextState)) return;
  state = { ...state, ...nextState };
  persist(state);
  emit();
}

if (import.meta.hot) {
  import.meta.hot.on(LAN_STATE_EVENT, receiveLanState);
  import.meta.hot.dispose((data) => {
    data.state = state;
    data.hydrated = hydrated;
    data.listeners = listeners;
    import.meta.hot.off(LAN_STATE_EVENT, receiveLanState);
    if (channel) channel.close();
    channel = null;
    if (storageListener && isBrowser()) {
      window.removeEventListener("storage", storageListener);
    }
    storageListener = null;
    storageBound = false;
  });
}

function persist(next) {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable */
  }
}

function connect() {
  if (!isBrowser()) return;
  if (!channel && typeof BroadcastChannel !== "undefined") {
    channel = new BroadcastChannel(CHANNEL_NAME);
    channel.onmessage = (event) => {
      if (!event.data || event.data.type !== "state") return;
      state = { ...state, ...event.data.state };
      emit();
    };
  }
  if (!storageBound) {
    storageBound = true;
    storageListener = (event) => {
      if (event.key !== STORAGE_KEY || !event.newValue) return;
      try {
        state = { ...state, ...JSON.parse(event.newValue) };
        emit();
      } catch {
        /* ignore malformed payload */
      }
    };
    window.addEventListener("storage", storageListener);
  }
}

export function getState() {
  return state;
}

export function getServerState() {
  return defaultState;
}

export function subscribe(listener) {
  listeners.add(listener);
  connect();
  return () => listeners.delete(listener);
}

export function hydrate() {
  if (!isBrowser()) return;
  if (hydrated) {
    connect();
    return;
  }
  hydrated = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const savedState = JSON.parse(raw);
      const savedSceneId =
        savedState?.scene === "2.12"
          ? AUDIENCE_PERSONAS_SCENE.id
          : savedState?.scene;
      const savedScene = findScene(savedSceneId);
      const savedFields =
        savedState && typeof savedState === "object" ? { ...savedState } : {};
      delete savedFields.audienceTotal;
      state = {
        ...defaultState,
        ...savedFields,
        audienceVariables: hydrateAudienceVariables(savedState),
        ...(savedScene
          ? { scene: savedScene.id, epic: epicOfScene(savedScene.id).id }
          : {}),
      };
      emit();
    }
  } catch {
    /* ignore malformed payload */
  }
  connect();
}

export function setState(patch) {
  const next = typeof patch === "function" ? patch(state) : patch;
  state = { ...state, ...next };
  persist(state);
  if (channel) channel.postMessage({ type: "state", state });
  if (import.meta.hot) import.meta.hot.send(LAN_STATE_EVENT, state);
  emit();
}

function transitionAct(current, actId, now = Date.now()) {
  const isSameAct = String(current.timerActId) === String(actId);
  const actTimers = { ...(current.actTimers ?? {}) };
  if (isSameAct && actTimers[actId]) return {};

  let scheduleBalanceSeconds = current.scheduleBalanceSeconds ?? 0;
  const runningTimer = actTimers[current.timerActId];

  if (!isSameAct && runningTimer && runningTimer.finishedAt == null) {
    const elapsedSeconds = Math.floor((now - runningTimer.startedAt) / 1000);
    actTimers[current.timerActId] = {
      ...runningTimer,
      elapsedSeconds,
      finishedAt: now,
    };
    scheduleBalanceSeconds += elapsedSeconds - runningTimer.plannedSeconds;
  }

  if (!actTimers[actId]) {
    actTimers[actId] = {
      startedAt: now,
      plannedSeconds: ACT_DURATIONS[actId],
      elapsedSeconds: null,
      finishedAt: null,
    };
  }

  return { actTimers, timerActId: actId, scheduleBalanceSeconds };
}

export const actions = {
  startTimer() {
    const now = Date.now();
    const patch = state.presentationStartedAt ? {} : { presentationStartedAt: now };
    const actId = state.timerActId ?? state.epic;
    const timing = transitionAct(state, actId, now);
    if (Object.keys(patch).length || Object.keys(timing).length) {
      setState({ ...patch, ...timing });
    }
  },
  setEpic(epicId) {
    const epic = EPICS.find((item) => item.id === epicId) ?? EPICS[0];
    const first = epic.scenes[0];
    setState((current) => ({
      ...transitionAct(current, epic.id),
      epicTick: current.epicTick + 1,
      pendingTransition: {
        epic: epic.id,
        scene: first.id,
        reveal: 0,
        polo: getConfiguredSpeaker(epic.id, first.id, current.polo),
      },
    }));
  },
  completeTransition(trigger) {
    if (!state.pendingTransition || state.epicTick !== trigger) return;
    setState({
      ...state.pendingTransition,
      pendingTransition: null,
      sceneAnimationsEnabled: false,
    });
  },
  completeSceneTransition() {
    setState({ sceneAnimationsEnabled: true });
  },
  setScene(sceneId) {
    const epic = epicOfScene(sceneId);
    setState((current) => {
      const timing = transitionAct(current, epic.id);
      const storyIndex = epic.scenes.findIndex((item) => item.id === sceneId);
      const target = {
        epic: epic.id,
        scene: sceneId,
        reveal: 0,
        polo: getConfiguredSpeaker(epic.id, sceneId, current.polo),
        ...(String(epic.id) === "3"
          ? { story: storyIndex, breath: false }
          : {}),
      };

      if (current.pendingTransition?.epic === epic.id) {
        return { ...timing, pendingTransition: target };
      }

      if (current.epic !== epic.id) {
        return {
          ...timing,
          epicTick: current.epicTick + 1,
          pendingTransition: target,
        };
      }

      return { ...timing, ...target, pendingTransition: null };
    });
  },
  setPolo(polo) {
    setState({ polo });
  },
  revealNext(limit = 99, polo) {
    setState((current) => ({
      reveal: Math.min(current.reveal + 1, limit),
      ...(polo ? { polo } : {}),
    }));
  },
  resetReveal() {
    setState({ reveal: 0 });
  },
  toggleBreath() {
    setState((current) => ({ breath: !current.breath }));
  },
  updatePersona(index, persona) {
    setState((current) => ({
      personas: current.personas.map((item, i) =>
        i === index ? { ...item, ...persona, tick: Date.now() } : item,
      ),
    }));
  },
  setPersonas(personas) {
    setState({
      personas: personas.map((persona) => ({
        ...emptyPersona(),
        ...persona,
        tick: Date.now(),
      })),
    });
  },
  clearPersonas() {
    setState({ personas: [emptyPersona(), emptyPersona()] });
  },
  setAudienceResponse(topicId, questionId, variable, value) {
    const numericValue = Number(value);
    const rawCount = Number.isFinite(numericValue) ? numericValue : 0;

    setState((current) => {
      const count = normalizeAudienceCount(
        rawCount,
        current.audienceVariables?.total_pessoas,
      );

      return {
        audienceVariables: {
          ...current.audienceVariables,
          [variable]: count,
        },
        audienceResponses: {
          ...current.audienceResponses,
          [topicId]: {
            ...(current.audienceResponses?.[topicId] ?? {}),
            [questionId]: count,
          },
        },
      };
    });
  },
  setAudienceTotal(value) {
    const total = normalizeAudienceTotal(value);

    setState((current) => {
      const audienceVariables = {
        ...current.audienceVariables,
        total_pessoas: total,
      };
      const audienceResponses = Object.fromEntries(
        Object.entries(current.audienceResponses ?? {}).map(([topicId, responses]) => [
          topicId,
          Object.fromEntries(
            Object.entries(responses ?? {}).map(([questionId, count]) => [
              questionId,
              normalizeAudienceCount(count, total),
            ]),
          ),
        ]),
      );

      if (total != null) {
        AUDIENCE_TOPICS.forEach((topic) => {
          topic.questions.forEach((question) => {
            const count = normalizeAudienceCount(
              audienceVariables[question.variable] ??
                audienceResponses[topic.id]?.[question.id],
              total,
            );
            audienceVariables[question.variable] = count;
            if (audienceResponses[topic.id]) {
              audienceResponses[topic.id][question.id] = count;
            }
          });
        });
      }

      return { audienceVariables, audienceResponses };
    });
  },
  applyAudienceTestSet(testSet) {
    if (
      !testSet ||
      !Number.isInteger(testSet.total_pessoas) ||
      testSet.total_pessoas <= 0 ||
      !testSet.respostas ||
      typeof testSet.respostas !== "object" ||
      Array.isArray(testSet.respostas)
    ) {
      throw new Error("Cannot apply an invalid audience test set.");
    }

    const total = normalizeAudienceTotal(testSet.total_pessoas);
    const audienceVariables = createEmptyAudienceVariables();
    const audienceResponses = {};
    audienceVariables.total_pessoas = total;

    AUDIENCE_TOPICS.forEach((topic) => {
      audienceResponses[topic.id] = {};
      topic.questions.forEach((question) => {
        if (
          !Object.prototype.hasOwnProperty.call(
            testSet.respostas,
            question.variable,
          )
        ) {
          throw new Error(
            `Audience test set is missing response variable "${question.variable}".`,
          );
        }

        const rawCount = testSet.respostas[question.variable];
        if (!Number.isInteger(rawCount) || rawCount < 0 || rawCount > total) {
          throw new Error(
            `Audience test set has an invalid count for "${question.variable}".`,
          );
        }

        const count = normalizeAudienceCount(rawCount, total);
        audienceVariables[question.variable] = count;
        audienceResponses[topic.id][question.id] = count;
      });
    });

    setState({ audienceVariables, audienceResponses });
  },
  clearAudienceResponses(topicId) {
    const topic = AUDIENCE_TOPICS.find((item) => item.id === topicId);
    setState((current) => ({
      audienceVariables: {
        ...current.audienceVariables,
        ...Object.fromEntries(
          (topic?.questions ?? []).map((question) => [question.variable, 0]),
        ),
      },
      audienceResponses: {
        ...current.audienceResponses,
        [topicId]: {},
      },
    }));
  },
  reset() {
    const presentationStartedAt = Date.now();
    const initialActId = defaultState.epic;
    setState((current) => ({
      presentationStartedAt,
      actTimers: {
        [initialActId]: {
          startedAt: presentationStartedAt,
          plannedSeconds: ACT_DURATIONS[initialActId],
          elapsedSeconds: null,
          finishedAt: null,
        },
      },
      timerActId: initialActId,
      scheduleBalanceSeconds: 0,
      epicTick: current.epicTick + 1,
      pendingTransition: {
        epic: defaultState.epic,
        scene: defaultState.scene,
        polo: defaultState.polo,
        presentationStartedAt,
        audienceVariables: createEmptyAudienceVariables(),
        reveal: defaultState.reveal,
        breath: defaultState.breath,
        story: defaultState.story,
        personas: [emptyPersona(), emptyPersona()],
        audienceResponses: {},
      },
    }));
  },
};

if (isBrowser()) hydrate();

export function usePresentation() {
  const snapshot = useSyncExternalStore(subscribe, getState, getServerState);
  useEffect(() => {
    hydrate();
  }, []);
  return snapshot;
}