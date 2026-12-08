import {
  mergeConfig,
  readYamlConfig,
  resolvePresentationAsset,
} from "@/utils/presentationConfig";
import { resolvePrototypeBaseUrl } from "@/utils/prototypeUrl";

const mock = readYamlConfig("presentation-mock.yaml");
const athleteConfig = readYamlConfig("presentation-athletes.yaml");
const presentation = [
  "presentation-scenes.yaml",
  "presentation-presenters.yaml",
  "presentation-acknowledgments.yaml",
  "presentation-opening.yaml",
  "presentation-ux.yaml",
  "presentation-research.yaml",
  "presentation-visuals.yaml",
  "presentation-wireframes.yaml",
  "presentation-athletes.yaml",
  "presentation-audience.yaml",
  "presentation-stories.yaml",
  "presentation-prototype.yaml",
  "presentation-act4.yaml",
  "presentation-ending.yaml",
].reduce(
  (config, fileName) =>
    mergeConfig(
      config,
      fileName === "presentation-athletes.yaml"
        ? athleteConfig
        : readYamlConfig(fileName),
    ),
  mock,
);
const athletesConfig = Array.isArray(athleteConfig.athletes)
  ? athleteConfig.athletes
  : presentation.athletes;
const storiesConfig = presentation.stories;
const prototypeConfig = presentation.prototype;
const audienceQuestions = mergeConfig(
  mock.audience?.topics,
  presentation.topics,
);
const audienceTestSets = mergeConfig(
  mock.audienceTestSets?.sets,
  readYamlConfig("presentation-audience-test-sets.yaml").sets,
);
const archetypes = mergeConfig(
  mock.arquetipos,
  readYamlConfig("arquetipos.yaml").arquetipos,
);
const configuredActs = mergeConfig(
  mock.acts,
  readYamlConfig("acts.yaml").acts,
);

if (!Array.isArray(audienceQuestions)) {
  throw new Error('Expected "topics" to be a list in presentation-audience.yaml.');
}

audienceQuestions.forEach((topic) => {
  if (
    !topic ||
    typeof topic.id !== "string" ||
    !topic.id.trim() ||
    typeof topic.title !== "string" ||
    !topic.title.trim() ||
    !Array.isArray(topic.questions) ||
    topic.questions.length === 0
  ) {
    throw new Error(
      'Each audience topic in presentation-audience.yaml needs an id, title, and questions.',
    );
  }

  topic.questions.forEach((question) => {
    if (
      !question ||
      typeof question.id !== "string" ||
      !question.id.trim() ||
      typeof question.variable !== "string" ||
      !question.variable.trim() ||
      typeof question.text !== "string" ||
      !question.text.trim()
    ) {
      throw new Error(
        `Each question in audience topic "${topic.id}" needs an id, variable, and text.`,
      );
    }
  });
});

const audienceResponseVariables = audienceQuestions.flatMap((topic) =>
  topic.questions.map((question) => question.variable),
);
if (new Set(audienceResponseVariables).size !== audienceResponseVariables.length) {
  throw new Error("Audience response variables must be unique.");
}

if (!Array.isArray(audienceTestSets) || audienceTestSets.length === 0) {
  throw new Error(
    'Expected "sets" to contain at least one group in presentation-audience-test-sets.yaml.',
  );
}

const audienceTestSetIds = new Set();
audienceTestSets.forEach((testSet) => {
  if (
    !testSet ||
    typeof testSet.id !== "string" ||
    !testSet.id.trim() ||
    audienceTestSetIds.has(testSet.id) ||
    typeof testSet.nome !== "string" ||
    !testSet.nome.trim() ||
    typeof testSet.descricao !== "string" ||
    !testSet.descricao.trim() ||
    !Number.isInteger(testSet.total_pessoas) ||
    testSet.total_pessoas <= 0 ||
    !testSet.respostas ||
    typeof testSet.respostas !== "object" ||
    Array.isArray(testSet.respostas)
  ) {
    throw new Error(
      `Invalid audience test set configuration: ${testSet?.id ?? "unknown"}.`,
    );
  }

  audienceTestSetIds.add(testSet.id);
  const responseVariables = Object.keys(testSet.respostas);
  if (
    responseVariables.length !== audienceResponseVariables.length ||
    audienceResponseVariables.some(
      (variable) => !Object.prototype.hasOwnProperty.call(testSet.respostas, variable),
    )
  ) {
    throw new Error(
      `Audience test set "${testSet.id}" must define every response variable exactly once.`,
    );
  }

  responseVariables.forEach((variable) => {
    const count = testSet.respostas[variable];
    if (
      !audienceResponseVariables.includes(variable) ||
      !Number.isInteger(count) ||
      count < 0 ||
      count > testSet.total_pessoas
    ) {
      throw new Error(
        `Invalid response count for "${variable}" in audience test set "${testSet.id}".`,
      );
    }
  });
});

if (!Array.isArray(archetypes) || archetypes.length !== 6) {
  throw new Error('Expected "arquetipos" to contain six personas in arquetipos.yaml.');
}

const validArchetypeVariables = new Set([
  ...audienceResponseVariables,
  "dor_q_8_b",
]);
archetypes.forEach((archetype) => {
  if (
    !archetype ||
    typeof archetype.id !== "string" ||
    !archetype.id.trim() ||
    typeof archetype.nome !== "string" ||
    !archetype.nome.trim() ||
    typeof archetype.subtitulo !== "string" ||
    !archetype.subtitulo.trim() ||
    !["coletivo", "outdoor_infra"].includes(archetype.eixo) ||
    !archetype.pesos ||
    typeof archetype.pesos !== "object" ||
    Array.isArray(archetype.pesos) ||
    !Array.isArray(archetype.dores_associadas)
  ) {
    throw new Error(`Invalid archetype configuration: ${archetype?.id ?? "unknown"}.`);
  }

  Object.entries(archetype.pesos).forEach(([variable, weight]) => {
    if (!validArchetypeVariables.has(variable) || !Number.isFinite(weight) || weight < 0) {
      throw new Error(`Invalid weight variable "${variable}" in archetype "${archetype.id}".`);
    }
  });

  archetype.dores_associadas.forEach((pain) => {
    if (
      !pain ||
      !validArchetypeVariables.has(pain.variavel) ||
      typeof pain.texto !== "string" ||
      !pain.texto.trim()
    ) {
      throw new Error(`Invalid associated pain in archetype "${archetype.id}".`);
    }
  });
});

export const POLOS = presentation.polos;
export const PRESENTERS = presentation.presenters.map((presenter) => ({
  ...presenter,
  photo: resolvePresentationAsset(presenter.photo, { allowMissing: true }),
}));
export const ACKNOWLEDGMENTS = presentation.acknowledgments.map(
  (institution) => ({
    ...institution,
    logos: (institution.logos ?? []).map((logo) => ({
      ...logo,
      src: resolvePresentationAsset(logo.image),
    })),
  }),
);
export const SCENE_CONTENT = {
  ...presentation.sceneContent,
  "1.4": {
    ...presentation.sceneContent["1.4"],
    memeImage: resolvePresentationAsset(presentation.sceneContent["1.4"].memeImage),
    difficulties: presentation.sceneContent["1.4"].difficulties.map((item) => ({
      ...item,
      image: resolvePresentationAsset(item.image),
    })),
  },
  "1.5": {
    ...presentation.sceneContent["1.5"],
    image: resolvePresentationAsset(presentation.sceneContent["1.5"].image),
  },
  "4.2": {
    ...presentation.sceneContent["4.2"],
    sketchImage: resolvePresentationAsset(
      presentation.sceneContent["4.2"].sketchImage,
    ),
  },
  "5.1": {
    ...presentation.sceneContent["5.1"],
    qrImage: resolvePresentationAsset(presentation.sceneContent["5.1"].qrImage),
  },
};
export const METRICS = presentation.metrics;
export const RAW_SIGNALS = presentation.rawSignals;
export const PATTERNS = presentation.patterns;
export const ATHLETES = athletesConfig.map((athlete) => ({
  ...athlete,
  photo: resolvePresentationAsset(athlete.photo),
}));
export const SKETCHES = presentation.sketches.map((sketch) => ({
  ...sketch,
  src: resolvePresentationAsset(sketch.image),
}));
export const UX_TAGS = presentation.uxTags;
export const PERSONA_FIELDS = presentation.personaFields;
export const DEBUG_PERSONA_SETS = presentation.debugPersonaSets;
export const PROTOTYPE_DATA = prototypeConfig;
export const ARCHETYPES = archetypes;
export const AUDIENCE_RESPONSE_VARIABLES = audienceResponseVariables;
export const AUDIENCE_TEST_SETS = audienceTestSets;
export const AUDIENCE_TOTAL_SCENE = {
  id: "2.3",
  code: "2.3",
  title: "Pessoas na sala",
  hint: "Total de participantes para calcular os gráficos",
};
export const AUDIENCE_DASHBOARD_SCENE = {
  id: "2.12",
  code: "2.12",
  title: "Dados brutos da sala",
  hint: "Respostas da plateia em gráficos",
};
export const AUDIENCE_PERSONAS_SCENE = {
  id: "2.13",
  code: "2.13",
  title: "Personas da sala",
  hint: "Dois arquétipos calculados a partir das respostas",
};
export const AUDIENCE_TOPICS = audienceQuestions.map((topic, index) => {
  const sceneId = `2.${index + 4}`;
  const questionCountLabel =
    topic.questions.length === 1 ? "pergunta" : "perguntas";
  return {
    ...topic,
    sceneId,
    code: sceneId,
    hint: `${topic.questions.length} ${questionCountLabel} da plateia`,
  };
});
export const EPICS = presentation.epics.map((epic) => {
  if (String(epic.id) !== "2") return epic;

  const audienceScenes = AUDIENCE_TOPICS.map((topic) => ({
    id: topic.sceneId,
    code: topic.code,
    title: topic.title,
    hint: topic.hint,
  }));

  return {
    ...epic,
    scenes: [
      ...epic.scenes.filter((scene) => scene.id !== "2.3"),
      AUDIENCE_TOTAL_SCENE,
      ...audienceScenes,
      AUDIENCE_DASHBOARD_SCENE,
      AUDIENCE_PERSONAS_SCENE,
    ],
  };
});
if (!Array.isArray(configuredActs)) {
  throw new Error('Expected "acts" to be a list in acts.yaml.');
}

const configuredActDurations = new Map();
configuredActs.forEach((act) => {
  if (
    !act ||
    !Number.isInteger(act.id) ||
    !Number.isInteger(act.plannedSeconds) ||
    act.plannedSeconds <= 0 ||
    configuredActDurations.has(act.id)
  ) {
    throw new Error(`Invalid act duration configuration: ${act?.id ?? "unknown"}.`);
  }
  configuredActDurations.set(act.id, act.plannedSeconds);
});

export const ACT_DURATIONS = Object.fromEntries(
  EPICS.map((epic) => {
    const plannedSeconds = configuredActDurations.get(epic.id);
    if (!plannedSeconds) {
      throw new Error(`Missing planned duration for act "${epic.id}" in acts.yaml.`);
    }
    return [epic.id, plannedSeconds];
  }),
);

export const IMAGES = Object.fromEntries(
  Object.entries(presentation.images).map(([name, path]) => [
    name,
    resolvePresentationAsset(path),
  ]),
);

const ILHA_ATIVA_BASE_URL = resolvePrototypeBaseUrl(
  import.meta.env.VITE_ILHA_ATIVA_BASE_URL ?? "http://127.0.0.1:5174/ilha-ativa",
  import.meta.env.DEV && typeof window !== "undefined"
    ? window.location.hostname
    : undefined,
);

const buildPrototypeUrl = (route) => {
  if (!route) return undefined;
  const separator = route.includes("?") ? "&" : "?";
  return `${ILHA_ATIVA_BASE_URL}${route}${separator}embed=presentation`;
};

const qrUrl = presentation.sceneContent["5.1"].qrUrl?.trim() ?? "";
if (qrUrl) {
  let parsedQrUrl;
  try {
    parsedQrUrl = new URL(qrUrl);
  } catch {
    throw new Error(
      'Invalid QR URL in presentation-ending.yaml: expected an HTTP(S) URL.',
    );
  }
  if (!["http:", "https:"].includes(parsedQrUrl.protocol)) {
    throw new Error(
      'Invalid QR URL in presentation-ending.yaml: expected an HTTP(S) URL.',
    );
  }
}

export const ENDING_QR_URL = qrUrl || null;
export const ENDING_PREVIEW_URL = buildPrototypeUrl(
  presentation.sceneContent["5.1"].prototypeRoute ?? "/",
);

export const STORIES = storiesConfig.map((story) => ({
  ...story,
  story: story.userStory,
  response: story.answer,
  quote: story.answer,
  proto: buildPrototypeUrl(story.route),
  protoRoute: story.route ?? null,
}));
export const ACT4_FEATURES = (presentation.sceneContent["4.3"].features ?? []).slice(0, 6).map(
  (feature) => ({
    ...feature,
    proto: buildPrototypeUrl(feature.route),
  }),
);

export const findEpic = (id) => EPICS.find((epic) => epic.id === id) ?? EPICS[0];

export const findScene = (id) =>
  EPICS.flatMap((epic) => epic.scenes).find((scene) => scene.id === id);

export const epicOfScene = (id) =>
  EPICS.find((epic) => epic.scenes.some((scene) => scene.id === id)) ?? EPICS[0];
