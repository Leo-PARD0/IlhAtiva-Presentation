import {
  AUDIENCE_DASHBOARD_SCENE,
  AUDIENCE_PERSONAS_SCENE,
  AUDIENCE_TOPICS,
  AUDIENCE_TOTAL_SCENE,
} from "@/utils/presentationData";

export const SCENE_COMPONENTS = {
  opening: {
    label: "Componente · abertura",
    sceneIds: ["1.1"],
    load: () => import("@/components/stage/scenes/OpeningScene"),
  },
  audienceTotal: {
    label: "Componente · total da plateia",
    sceneIds: [AUDIENCE_TOTAL_SCENE.id],
    load: () => import("@/components/stage/scenes/AudienceTotalScene"),
  },
  audiencePersonas: {
    label: "Componente · personas da plateia",
    sceneIds: [AUDIENCE_PERSONAS_SCENE.id],
    load: () => import("@/components/stage/scenes/AudiencePersonasScene"),
  },
  presenters: {
    label: "Componente · apresentadores",
    sceneIds: ["0.1", "0.2"],
    load: () => import("@/components/stage/scenes/PresenterScene"),
  },
  acknowledgments: {
    label: "Componente · agradecimentos",
    sceneIds: ["0.3", "0.4", "0.5"],
    load: () => import("@/components/stage/scenes/AcknowledgmentScene"),
  },
  uxQuestion: {
    label: "Componente · pergunta de UX",
    sceneIds: ["1.2"],
    load: () => import("@/components/stage/scenes/UXQuestionScene"),
  },
  uxExamples: {
    label: "Componente · exemplos de UX",
    sceneIds: ["1.3"],
    load: () => import("@/components/stage/scenes/UXExamplesScene"),
  },
  vitoriaExperience: {
    label: "Componente · experiência da Vitória",
    sceneIds: ["1.4"],
    load: () => import("@/components/stage/scenes/VitoriaExperienceScene"),
  },
  hypothesis: {
    label: "Componente · hipótese",
    sceneIds: ["1.5"],
    load: () => import("@/components/stage/scenes/HypothesisScene"),
  },
  dataReality: {
    label: "Componente · realidade dos dados",
    sceneIds: ["1.6"],
    load: () => import("@/components/stage/scenes/DataRealityScene"),
  },
  synthesis: {
    label: "Componente · síntese",
    sceneIds: ["2.1"],
    load: () => import("@/components/stage/scenes/SynthesisScene"),
  },
  athleteProfiles: {
    label: "Componente · atletas",
    sceneIds: ["2.2"],
    load: () => import("@/components/stage/scenes/AthleteProfilesScene"),
  },
  audienceAnswers: {
    label: "Componente · respostas da plateia",
    sceneIds: AUDIENCE_TOPICS.map((topic) => topic.sceneId),
    load: () => import("@/components/stage/scenes/AudienceAnswersScene"),
  },
  audienceDashboard: {
    label: "Componente · painel da plateia",
    sceneIds: [AUDIENCE_DASHBOARD_SCENE.id],
    load: () => import("@/components/stage/scenes/AudienceDashboardScene"),
  },
  voiceBridge: {
    label: "Componente · histórias",
    sceneIds: ["3.1", "3.2", "3.3"],
    load: () => import("@/components/stage/scenes/VoiceBridgeScene"),
  },
  sketchbook: {
    label: "Componente · caderno visual",
    sceneIds: ["4.1"],
    load: () => import("@/components/stage/scenes/SketchbookScene"),
  },
  beforeAfter: {
    label: "Componente · antes e depois",
    sceneIds: ["4.2"],
    load: () => import("@/components/stage/scenes/BeforeAfterScene"),
  },
  prototype: {
    label: "Componente · protótipo",
    sceneIds: ["4.3"],
    load: () => import("@/components/stage/scenes/PrototypeScene"),
  },
};

const COMPONENT_BY_SCENE_ID = Object.fromEntries(
  Object.entries(SCENE_COMPONENTS).flatMap(([componentId, component]) =>
    component.sceneIds.map((sceneId) => [sceneId, componentId]),
  ),
);

export function getSceneComponentKey(sceneId) {
  return COMPONENT_BY_SCENE_ID[sceneId] ?? "opening";
}
