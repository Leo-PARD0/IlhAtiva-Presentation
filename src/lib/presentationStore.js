import { useEffect, useSyncExternalStore } from "react";
import { EPICS, epicOfScene, findScene } from "@/utils/presentationData";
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

export const defaultState = {
  epic: 0,
  scene: "1.1",
  polo: DEFAULT_SPEAKER,
  presentationStartedAt: null,
  reveal: 0,
  breath: false,
  epicTick: 0,
  pendingTransition: null,
  sceneAnimationsEnabled: true,
  story: 0,
  personas: [emptyPersona(), emptyPersona()],
};

let state = defaultState;
let hydrated = false;
let channel = null;
let storageBound = false;
const listeners = new Set();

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
  import.meta.hot.dispose(() => {
    import.meta.hot.off(LAN_STATE_EVENT, receiveLanState);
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
    window.addEventListener("storage", (event) => {
      if (event.key !== STORAGE_KEY || !event.newValue) return;
      try {
        state = { ...state, ...JSON.parse(event.newValue) };
        emit();
      } catch {
        /* ignore malformed payload */
      }
    });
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
  if (!isBrowser() || hydrated) return;
  hydrated = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const savedState = JSON.parse(raw);
      const savedScene = findScene(savedState?.scene);
      state = {
        ...defaultState,
        ...savedState,
        ...(savedScene ? { epic: epicOfScene(savedScene.id).id } : {}),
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
  startTimer() {
    if (state.presentationStartedAt) return;
    setState({ presentationStartedAt: Date.now() });
  },
  setEpic(epicId) {
    const epic = EPICS.find((item) => item.id === epicId) ?? EPICS[0];
    const first = epic.scenes[0];
    setState((current) => ({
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
      const target = {
        epic: epic.id,
        scene: sceneId,
        reveal: 0,
        polo: getConfiguredSpeaker(epic.id, sceneId, current.polo),
      };

      if (current.pendingTransition?.epic === epic.id) {
        return { pendingTransition: target };
      }

      if (current.epic !== epic.id) {
        return {
          epicTick: current.epicTick + 1,
          pendingTransition: target,
        };
      }

      return { ...target, pendingTransition: null };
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
  setStory(index) {
    setState((current) => ({
      story: index,
      reveal: 0,
      polo: getConfiguredSpeaker(current.epic, current.scene, current.polo),
    }));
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
  reset() {
    const presentationStartedAt = Date.now();
    setState((current) => ({
      presentationStartedAt,
      epicTick: current.epicTick + 1,
      pendingTransition: {
        epic: defaultState.epic,
        scene: defaultState.scene,
        polo: defaultState.polo,
        presentationStartedAt,
        reveal: defaultState.reveal,
        breath: defaultState.breath,
        story: defaultState.story,
        personas: [emptyPersona(), emptyPersona()],
      },
    }));
  },
};

export function usePresentation() {
  const snapshot = useSyncExternalStore(subscribe, getState, getServerState);
  useEffect(() => {
    hydrate();
  }, []);
  return snapshot;
}