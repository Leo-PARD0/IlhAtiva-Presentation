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
import { startPresentationTimer, transitionAct } from "@/lib/presentationTimer";
import {
  drawUniqueWinners,
  getAvailableRaffleCandidates,
  getRaffleCandidates,
  MAX_RAFFLE_DIMENSION,
  RAFFLE_MODES,
} from "@/lib/raffle";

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

function emptyRaffleState() {
  return {
    mode: null,
    rows: null,
    columns: null,
    participants: [],
    usedCandidateIds: [],
    winnerCount: 1,
    winners: [],
    lastDrawWinners: [],
    lastDrawAt: null,
  };
}

function normalizeRaffleState(savedRaffle) {
  const saved =
    savedRaffle && typeof savedRaffle === "object" && !Array.isArray(savedRaffle)
      ? savedRaffle
      : {};
  const mode = Object.values(RAFFLE_MODES).includes(saved.mode)
    ? saved.mode
    : null;
  const rows =
    Number.isInteger(saved.rows) &&
    saved.rows >= 1 &&
    saved.rows <= MAX_RAFFLE_DIMENSION
      ? saved.rows
      : null;
  const columns =
    Number.isInteger(saved.columns) &&
    saved.columns >= 1 &&
    saved.columns <= MAX_RAFFLE_DIMENSION
      ? saved.columns
      : null;
  const participants = (Array.isArray(saved.participants) ? saved.participants : [])
    .filter(
      (participant) =>
        participant &&
        typeof participant.id === "string" &&
        typeof participant.name === "string" &&
        participant.name.trim(),
    )
    .map((participant) => ({
      id: participant.id,
      name: participant.name.trim(),
      surname:
        typeof participant.surname === "string" ? participant.surname.trim() : "",
      phoneSuffix:
        typeof participant.phoneSuffix === "string"
          ? participant.phoneSuffix
          : "",
    }));
  const normalized = {
    ...emptyRaffleState(),
    mode,
    rows,
    columns,
    participants,
  };
  const candidates = getRaffleCandidates(normalized);
  const candidatesById = new Map(
    candidates.map((candidate) => [candidate.id, candidate]),
  );
  const winners = Array.isArray(saved.winners)
    ? saved.winners
        .map((winner) => candidatesById.get(winner?.id))
        .filter(Boolean)
    : [];
  const winnersById = new Map(winners.map((winner) => [winner.id, winner]));
  const lastDrawWinners = Array.isArray(saved.lastDrawWinners)
    ? saved.lastDrawWinners
        .map((winner) => winnersById.get(winner?.id))
        .filter(Boolean)
    : winners.slice(-1);
  const savedUsedCandidateIds = Array.isArray(saved.usedCandidateIds)
    ? saved.usedCandidateIds.filter((id) => candidatesById.has(id))
    : winners.map((winner) => winner.id);
  const usedCandidateIds = [
    ...new Set([...savedUsedCandidateIds, ...winners.map((winner) => winner.id)]),
  ];
  const availableCount = getAvailableRaffleCandidates({
    ...normalized,
    usedCandidateIds,
  }).length;
  const savedWinnerCount =
    Number.isInteger(saved.winnerCount) && saved.winnerCount >= 1
      ? saved.winnerCount
      : 1;
  const winnerCount =
    availableCount > 0
      ? Math.max(1, Math.min(savedWinnerCount || 1, availableCount))
      : savedWinnerCount;

  return {
    ...normalized,
    usedCandidateIds,
    winnerCount,
    winners,
    lastDrawWinners,
    lastDrawAt: Number.isFinite(saved.lastDrawAt) ? saved.lastDrawAt : null,
  };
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
  memeVisible: false,
  raffle: emptyRaffleState(),
  epicTick: 0,
  pendingTransition: null,
  sceneAnimationsEnabled: true,
  story: 0,
  personas: [emptyPersona(), emptyPersona()],
  audienceResponses: {},
};

const hotData = import.meta.hot?.data;
let state = {
  ...defaultState,
  ...(hotData?.state ?? {}),
  raffle: normalizeRaffleState(hotData?.state?.raffle),
};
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
      const savedEpicId = savedScene
        ? epicOfScene(savedScene.id).id
        : undefined;
      const savedSpeaker = savedScene
        ? String(savedEpicId) === "3" && savedFields.polo
          ? savedFields.polo
          : getConfiguredSpeaker(
              savedEpicId,
              savedScene.id,
              savedFields.polo ?? DEFAULT_SPEAKER,
            )
        : undefined;
      state = {
        ...defaultState,
        ...savedFields,
        audienceVariables: hydrateAudienceVariables(savedState),
        raffle: normalizeRaffleState(savedState?.raffle),
        ...(savedScene
          ? { scene: savedScene.id, epic: savedEpicId, polo: savedSpeaker }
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

export const actions = {
  startPresentation() {
    const now = Date.now();
    const actId = state.timerActId ?? state.epic;
    const patch = startPresentationTimer(
      state,
      actId,
      ACT_DURATIONS[actId],
      now,
    );
    if (patch) setState(patch);
  },
  setEpic(epicId) {
    const epic = EPICS.find((item) => item.id === epicId) ?? EPICS[0];
    const first = epic.scenes[0];
    setState((current) => ({
      ...transitionAct(
        current,
        epic.id,
        ACT_DURATIONS[epic.id],
      ),
      epicTick: current.epicTick + 1,
      memeVisible: false,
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
      const timing = transitionAct(
        current,
        epic.id,
        ACT_DURATIONS[epic.id],
      );
      const storyIndex = epic.scenes.findIndex((item) => item.id === sceneId);
      const target = {
        epic: epic.id,
        scene: sceneId,
        reveal: 0,
        memeVisible:
          current.scene === sceneId ? current.memeVisible : false,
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
  toggleMeme() {
    setState((current) => ({ memeVisible: !current.memeVisible }));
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
  setRaffleMode(mode) {
    if (!Object.values(RAFFLE_MODES).includes(mode)) {
      throw new Error("Choose a valid raffle mode.");
    }

    setState((current) => ({
      raffle: {
        ...current.raffle,
        mode,
        usedCandidateIds: [],
        winnerCount: 1,
        winners: [],
        lastDrawWinners: [],
        lastDrawAt: null,
      },
    }));
  },
  setRaffleGrid(rows, columns) {
    if (
      !Number.isInteger(rows) ||
      rows < 1 ||
      rows > MAX_RAFFLE_DIMENSION ||
      !Number.isInteger(columns) ||
      columns < 1 ||
      columns > MAX_RAFFLE_DIMENSION
    ) {
      throw new Error(
        `Raffle rows and columns must be whole numbers from 1 to ${MAX_RAFFLE_DIMENSION}.`,
      );
    }

    setState((current) => ({
      raffle: {
        ...current.raffle,
        mode: RAFFLE_MODES.COORDINATES,
        rows,
        columns,
        usedCandidateIds: [],
        winnerCount: 1,
        winners: [],
        lastDrawWinners: [],
        lastDrawAt: null,
      },
    }));
  },
  addRaffleParticipant(participant) {
    const { name, surname = "", phoneSuffix = "" } =
      participant && typeof participant === "object" ? participant : {};
    const normalizedName = typeof name === "string" ? name.trim() : "";
    const normalizedSurname =
      typeof surname === "string" ? surname.trim() : "";
    const normalizedPhoneSuffix =
      typeof phoneSuffix === "string" ? phoneSuffix.trim() : "";
    if (!normalizedName) {
      throw new Error("A participant name is required.");
    }
    if (
      normalizedPhoneSuffix &&
      !/^\d{1,15}$/.test(normalizedPhoneSuffix)
    ) {
      throw new Error("The phone suffix must contain digits only.");
    }
    if (state.raffle.mode !== RAFFLE_MODES.NAMES) {
      throw new Error("Select the name raffle mode before adding participants.");
    }

    const id =
      globalThis.crypto?.randomUUID?.() ??
      `participant-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    setState((current) => ({
      raffle: {
        ...current.raffle,
        participants: [
          ...current.raffle.participants,
          {
            id,
            name: normalizedName,
            surname: normalizedSurname,
            phoneSuffix: normalizedPhoneSuffix,
          },
        ],
        usedCandidateIds: [],
        winners: [],
        lastDrawWinners: [],
        lastDrawAt: null,
      },
    }));
  },
  removeRaffleParticipant(id) {
    setState((current) => {
      const raffle = {
        ...current.raffle,
        participants: current.raffle.participants.filter(
          (participant) => participant.id !== id,
        ),
        usedCandidateIds: [],
        winners: [],
        lastDrawWinners: [],
        lastDrawAt: null,
      };
      const candidateCount = getRaffleCandidates(raffle).length;

      return {
        raffle: {
          ...raffle,
          winnerCount: Math.max(
            1,
            Math.min(raffle.winnerCount, candidateCount || 1),
          ),
        },
      };
    });
  },
  clearRaffleParticipants() {
    setState((current) => ({
      raffle: {
        ...current.raffle,
        participants: [],
        usedCandidateIds: [],
        winnerCount: 1,
        winners: [],
        lastDrawWinners: [],
        lastDrawAt: null,
      },
    }));
  },
  setRaffleWinnerCount(value) {
    const count = Number(value);
    setState((current) => {
      const candidateCount = getAvailableRaffleCandidates(
        current.raffle,
      ).length;
      if (
        !Number.isInteger(count) ||
        count < 1 ||
        count > candidateCount
      ) {
        throw new Error("Choose a winner count within the participant total.");
      }

      return {
        raffle: {
          ...current.raffle,
          winnerCount: count,
        },
      };
    });
  },
  drawRaffle() {
    setState((current) => {
      const candidates = getAvailableRaffleCandidates(current.raffle);
      const drawnWinners = drawUniqueWinners(
        candidates,
        current.raffle.winnerCount,
      );
      const usedCandidateIds = [
        ...new Set([
          ...(Array.isArray(current.raffle.usedCandidateIds)
            ? current.raffle.usedCandidateIds
            : []),
          ...drawnWinners.map((winner) => winner.id),
        ]),
      ];
      const remainingCount = getAvailableRaffleCandidates({
        ...current.raffle,
        usedCandidateIds,
      }).length;

      return {
        raffle: {
          ...current.raffle,
          usedCandidateIds,
          winnerCount:
            remainingCount > 0
              ? Math.min(current.raffle.winnerCount, remainingCount)
              : current.raffle.winnerCount,
          winners: [...current.raffle.winners, ...drawnWinners],
          lastDrawWinners: drawnWinners,
          lastDrawAt: Date.now(),
        },
      };
    });
  },
  resetRafflePossibilities() {
    setState((current) => {
      const candidateCount = getRaffleCandidates(current.raffle).length;
      const winnerCount =
        candidateCount > 0
          ? Math.max(1, Math.min(current.raffle.winnerCount || 1, candidateCount))
          : 1;

      return {
        raffle: {
          ...current.raffle,
          usedCandidateIds: [],
          winnerCount,
          winners: [],
          lastDrawWinners: [],
          lastDrawAt: null,
        },
      };
    });
  },
  reset() {
    setState({
      ...defaultState,
      presentationStartedAt: null,
      actTimers: {},
      timerActId: null,
      scheduleBalanceSeconds: 0,
      epicTick: 0,
      pendingTransition: null,
    });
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