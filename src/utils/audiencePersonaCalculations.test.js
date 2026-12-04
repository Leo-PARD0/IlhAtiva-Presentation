import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { parse } from "yaml";
import { calculateAudiencePersonas } from "./audiencePersonaCalculations.js";

const [archetypeConfig, audienceConfig] = await Promise.all([
  readFile(new URL("../config/arquetipos.yaml", import.meta.url), "utf8"),
  readFile(new URL("../config/presentation-audience.yaml", import.meta.url), "utf8"),
]);
const archetypeData = parse(archetypeConfig).arquetipos;
const audienceTopics = parse(audienceConfig).topics;
const responseVariables = audienceTopics.flatMap((topic) =>
  topic.questions.map((question) => question.variable),
);

const archetypes = [
  {
    id: "coletivo-principal",
    nome: "Coletivo principal",
    eixo: "coletivo",
    pesos: { q_2_1: 1 },
    dores_associadas: [{ variavel: "q_4", texto: "Quadra ocupada" }],
  },
  {
    id: "outdoor",
    nome: "Outdoor",
    eixo: "outdoor_infra",
    pesos: { q_7: 1 },
    dores_associadas: [
      { variavel: "q_8_a", texto: "Manutenção" },
      { variavel: "q_4", texto: "Local lotado" },
    ],
  },
  {
    id: "coletivo-secundario",
    nome: "Coletivo secundário",
    eixo: "coletivo",
    pesos: { q_2_2: 1 },
    dores_associadas: [],
  },
];

test("arquetipos.yaml references only variables mapped to audience questions", () => {
  const validVariables = new Set([...responseVariables, "dor_q_8_b"]);

  assert.equal(archetypeData.length, 6);
  for (const archetype of archetypeData) {
    for (const variable of [
      ...Object.keys(archetype.pesos),
      ...archetype.dores_associadas.map((pain) => pain.variavel),
    ]) {
      assert.ok(validVariables.has(variable), `${archetype.id} references ${variable}`);
    }
  }
});

test("normalizes answer rates and inverts the 8B pain percentage", () => {
  const result = calculateAudiencePersonas(
    archetypes,
    { total_pessoas: 4, q_1_1: 8, q_8_b: 1 },
    responseVariables,
  );

  assert.equal(result.taxa.q_1_1, 1);
  assert.equal(result.pct.q_1_1, 100);
  assert.equal(result.taxa.q_8_b, 0.25);
  assert.equal(result.pct.q_8_b, 25);
  assert.equal(result.taxa.dor_q_8_b, 0.75);
  assert.equal(result.pct.dor_q_8_b, 75);
});

test("chooses the strongest opposite-axis archetype and injects room context", () => {
  const result = calculateAudiencePersonas(
    archetypes,
    {
      total_pessoas: 10,
      q_1_3: 7,
      q_1_5: 3,
      q_2_1: 8,
      q_2_2: 6,
      q_2_3: 5,
      q_4: 6,
      q_7: 4,
      q_8_a: 9,
    },
    responseVariables,
  );

  assert.deepEqual(
    result.cards.map((card) => card.id),
    ["coletivo-principal", "outdoor"],
  );
  assert.deepEqual(
    result.cards.map((card) => card.faixaEtaria),
    ["26 a 35 anos", "Mais de 50 anos"],
  );
  assert.equal(result.cards[0].frequencia, "1 vez por semana ou menos");
  assert.deepEqual(
    result.cards[1].dores.map((pain) => pain.porcentagem),
    [90, 60],
  );
  assert.deepEqual(
    result.cards.map((card) => card.aderencia),
    [80, 40],
  );
  assert.equal(result.totalPeople, 10);
});

test("uses the second overall archetype when the opposite axis has no score", () => {
  const result = calculateAudiencePersonas(
    archetypes,
    { total_pessoas: 10, q_2_1: 8, q_2_2: 6 },
    responseVariables,
  );

  assert.deepEqual(
    result.cards.map((card) => card.id),
    ["coletivo-principal", "coletivo-secundario"],
  );
});

test("returns zero rates and safe demographic placeholders without a room total", () => {
  const result = calculateAudiencePersonas(
    archetypes,
    { total_pessoas: 0, q_1_3: 5, q_2_1: 5 },
    responseVariables,
  );

  assert.equal(result.totalPeople, 0);
  assert.ok(Object.values(result.taxa).every((rate) => rate === 0));
  assert.ok(Object.values(result.pct).every((percentage) => percentage === 0));
  assert.deepEqual(
    result.cards.map((card) => card.faixaEtaria),
    ["Sem dados", "Sem dados"],
  );
  assert.ok(result.cards.every((card) => card.frequencia === "Sem dados"));
});
