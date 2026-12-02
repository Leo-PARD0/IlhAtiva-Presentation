import { parse } from "yaml";
import storiesYaml from "@/config/presentation-stories.yaml?raw";

export const POLOS = {
  vitoria: {
    id: "vitoria",
    name: "Vitória",
    role: "Experiência da Comunidade",
    color: "#FF8800",
    to: "#FFB200",
    gradient: "linear-gradient(135deg, #FF8800, #FFB200)",
    soft: "rgba(255, 136, 0, 0.14)",
    foreground: "#EDF5F7",
  },
  leo: {
    id: "leo",
    name: "Leo",
    role: "Solução Tecnológica & UX",
    color: "#19E6CE",
    to: "#1C424A",
    gradient: "linear-gradient(135deg, #19E6CE, #1C424A)",
    soft: "rgba(25, 230, 206, 0.14)",
    foreground: "#0C2127",
  },
};

export const PRESENTERS = [
  {
    sceneId: "0.1",
    name: "Leonardo",
    polo: "leo",
    photo: null,
    age: null,
    role: null,
    education: null,
  },
  {
    sceneId: "0.2",
    name: "Vitória",
    polo: "vitoria",
    photo: null,
    age: null,
    role: null,
    education: null,
  },
];

export const ACKNOWLEDGMENTS = [
  { sceneId: "0.3", name: "SESC" },
  { sceneId: "0.4", name: "Instituto Joga Junto" },
  {
    sceneId: "0.5",
    name: "Prefeitura de Ilhabela",
    establishment: "IETEC",
  },
];

const publicAsset = (path) => `${import.meta.env.BASE_URL}${path}`;

export const IMAGES = {
  hero: publicAsset("images/hero-court.svg"),
  sketchPhones: publicAsset("images/sketch-phones.svg"),
  sketchMap: publicAsset("images/sketch-map.svg"),
  sketchFlow: publicAsset("images/sketch-flow.svg"),
};

export const METRICS = [
  {
    value: "78%",
    label: "já perderam viagem até a quadra",
    foot: "espaço ocupado ao chegar",
  },
  {
    value: "64%",
    label: "têm dificuldade para fechar time",
    foot: "grupos incompletos",
  },
  {
    value: "82%",
    label: "não sabem a agenda oficial dos espaços",
    foot: "informação só no WhatsApp",
  },
];

export const RAW_SIGNALS = [
  "312 respostas",
  "84 falas na qualitativa",
  "9 espaços mapeados",
  "5 modalidades",
  "27 grupos de WhatsApp",
];

export const PATTERNS = [
  {
    title: "Informação fragmentada",
    copy: "Cada grupo guarda um pedaço da verdade sobre a quadra.",
  },
  {
    title: "Ocupação invisível",
    copy: "Quem chega não sabe quem está lá, nem até quando.",
  },
  {
    title: "Grupos fechados",
    copy: "Quem é de fora não encontra com quem jogar.",
  },
];

export const PROFILES = [
  {
    role: "A organizadora",
    name: "Camila",
    detail: "vôlei de areia · Praia Grande",
  },
  {
    role: "O capitão da pelada",
    name: "Diego",
    detail: "futebol society · Perequê",
  },
  {
    role: "A iniciante",
    name: "Rafa",
    detail: "basquete · Itaquanduba",
  },
];

const ILHA_ATIVA_BASE_URL = (
  import.meta.env.VITE_ILHA_ATIVA_BASE_URL ?? "http://127.0.0.1:5174/ilha-ativa"
).replace(/\/+$/, "");

const buildPrototypeUrl = (route) => {
  if (!route) return undefined;
  const separator = route.includes("?") ? "&" : "?";
  return `${ILHA_ATIVA_BASE_URL}${route}${separator}embed=presentation`;
};

export const STORIES = parse(storiesYaml).stories.map((story) => ({
  ...story,
  story: story.userStory,
  response: story.answer,
  quote: story.answer,
  proto: buildPrototypeUrl(story.route),
  protoRoute: story.route ?? null,
}));

export const UX_TAGS = [
  {
    label: "Status antes da viagem",
    note: "a quadra livre aparece antes de sair de casa",
  },
  {
    label: "Time completo em 2 toques",
    note: "convidar quem joga no mesmo horário",
  },
  {
    label: "Confiança de quem é de fora",
    note: "nível e convites abertos, sem panelinha",
  },
];

export const SKETCHES = [
  {
    src: IMAGES.sketchMap,
    caption: "Mapa de espaços",
    note: "Onde a informação vive hoje",
    rotate: -1.6,
  },
  {
    src: IMAGES.sketchFlow,
    caption: "Fluxo de reserva",
    note: "Do desejo ao check-in em 3 toques",
    rotate: 1.2,
  },
  {
    src: IMAGES.sketchPhones,
    caption: "Telas em papel",
    note: "Testadas com 4 esportistas",
    rotate: -0.9,
  },
];

export const PERSONA_FIELDS = [
  { key: "name", label: "Nome" },
  { key: "sport", label: "Esporte" },
  { key: "frequency", label: "Frequência" },
  { key: "barreira", label: "Principal barreira" },
];

export const EPICS = [
  {
    id: 0,
    label: "Ato 0",
    title: "Apresentações e agradecimentos",
    subtitle: "Abertura & reconhecimento",
    scenes: [
      {
        id: "1.1",
        code: "1.1",
        title: "Tela de Abertura",
        hint: "Standby · mapa de Ilhabela",
      },
      {
        id: "0.1",
        code: "0.1",
        title: "Leonardo",
        hint: "Apresentação",
      },
      {
        id: "0.2",
        code: "0.2",
        title: "Vitória",
        hint: "Apresentação",
      },
      {
        id: "0.3",
        code: "0.3",
        title: "SESC",
        hint: "Agradecimento",
      },
      {
        id: "0.4",
        code: "0.4",
        title: "Instituto Joga Junto",
        hint: "Agradecimento",
      },
      {
        id: "0.5",
        code: "0.5",
        title: "Prefeitura de Ilhabela",
        hint: "Estabelecimento IETEC · agradecimento",
      },
    ],
  },
  {
    id: 1,
    label: "Ato 1",
    title: "O que é UX?",
    subtitle: "Experiência & problema",
    scenes: [
      {
        id: "1.2",
        code: "1.2",
        title: "O que é UX?",
        hint: "Pergunta de abertura · explicação da palestrante",
      },
      {
        id: "1.3",
        code: "1.3",
        title: "UX além das telas",
        hint: "Quatro exemplos do cotidiano",
        steps: 4,
        revealLabels: ["o carro", "esta apresentação", "a praça", "o café"],
      },
      {
        id: "1.4",
        code: "1.4",
        title: "Dificuldades vividas",
        hint: "Experiências da Vitória como esportista na ilha",
      },
      {
        id: "1.5",
        code: "1.5",
        title: "A Hipótese",
        hint: "Foto + fala da Vitória",
      },
      {
        id: "1.6",
        code: "1.6",
        title: "A Realidade em Dados",
        hint: "Big numbers sob comando",
        steps: METRICS.length,
      },
    ],
  },
  {
    id: 2,
    label: "Ato 2",
    title: "Quem Entra em Quadra?",
    subtitle: "Síntese & Personas ao Vivo",
    scenes: [
      {
        id: "2.1",
        code: "2.1",
        title: "Síntese de Dados",
        hint: "Bruto → padrão → oportunidade",
      },
      {
        id: "2.2",
        code: "2.2",
        title: "Placar de Personas",
        hint: "Dinâmica com a plateia",
      },
    ],
  },
  {
    id: 3,
    label: "Ato 3",
    title: "Da Arquibancada ao App",
    subtitle: "Histórias de Usuário & Telas",
    scenes: [
      {
        id: "3.1",
        code: "3.1",
        title: "Ponte Voz → Funcionalidade",
        hint: "Pergunta → resposta → história → funcionalidade",
        steps: 4,
        revealLabels: ["pergunta", "resposta", "história de usuário", "funcionalidade"],
      },
    ],
  },
  {
    id: 4,
    label: "Ato 4",
    title: "Mão na Massa",
    subtitle: "Wireframe & Protótipo",
    scenes: [
      {
        id: "4.1",
        code: "4.1",
        title: "Papel e Caneta",
        hint: "Mesa de rascunhos",
      },
      {
        id: "4.2",
        code: "4.2",
        title: "Antes e Depois",
        hint: "Papel × tela final",
      },
      {
        id: "4.3",
        code: "4.3",
        title: "Protótipo em Palco",
        hint: "Celular em destaque",
      },
    ],
  },
];

export const findEpic = (id) => EPICS.find((epic) => epic.id === id) ?? EPICS[0];

export const findScene = (id) =>
  EPICS.flatMap((epic) => epic.scenes).find((scene) => scene.id === id);

export const epicOfScene = (id) =>
  EPICS.find((epic) => epic.scenes.some((scene) => scene.id === id)) ?? EPICS[0];