const AGE_GROUPS = [
  { variable: "q_1_1", label: "Menos de 18 anos" },
  { variable: "q_1_2", label: "18 a 25 anos" },
  { variable: "q_1_3", label: "26 a 35 anos" },
  { variable: "q_1_4", label: "36 a 50 anos" },
  { variable: "q_1_5", label: "Mais de 50 anos" },
];

const FREQUENCIES = [
  { variable: "q_2_1", label: "1 vez por semana ou menos" },
  { variable: "q_2_2", label: "2 a 3 vezes por semana" },
  { variable: "q_2_3", label: "4 vezes por semana ou mais" },
];

function responseCount(value) {
  const count = Number(value);
  return Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0;
}

function calculatePercentages(total, variables, responseVariables) {
  const taxa = Object.fromEntries(responseVariables.map((variable) => [variable, 0]));
  const pct = Object.fromEntries(responseVariables.map((variable) => [variable, 0]));
  const totalCount = Number(total);

  if (!Number.isFinite(totalCount) || totalCount <= 0) {
    return { taxa: { ...taxa, dor_q_8_b: 0 }, pct: { ...pct, dor_q_8_b: 0 } };
  }

  responseVariables.forEach((variable) => {
    taxa[variable] = Math.min(1, responseCount(variables?.[variable]) / totalCount);
    pct[variable] = Math.round(taxa[variable] * 100);
  });
  taxa.dor_q_8_b = 1 - (taxa.q_8_b ?? 0);
  pct.dor_q_8_b = 100 - (pct.q_8_b ?? 0);

  return { taxa, pct };
}

function mostSelected(options, getCount) {
  const ranked = options
    .map((option, index) => ({ ...option, index, count: getCount(option.variable) }))
    .sort((first, second) => second.count - first.count || first.index - second.index);
  return ranked[0]?.count > 0 ? ranked[0].label : "Sem dados";
}

export function calculateAudiencePersonas(
  archetypes,
  audienceVariables,
  responseVariables,
) {
  const total = Number(audienceVariables?.total_pessoas);
  const totalPeople = Number.isFinite(total) && total > 0 ? Math.floor(total) : 0;
  const { taxa, pct } = calculatePercentages(
    totalPeople,
    audienceVariables,
    responseVariables,
  );
  const getCount = (variable) =>
    totalPeople > 0 ? responseCount(audienceVariables?.[variable]) : 0;
  const ageRanking = AGE_GROUPS.map((group, index) => ({
    ...group,
    index,
    count: getCount(group.variable),
  })).sort((first, second) => second.count - first.count || first.index - second.index);
  const firstAge =
    ageRanking[0]?.count > 0 ? ageRanking[0].label : "Sem dados";
  const secondAge =
    ageRanking[1]?.count > 0
      ? ageRanking[1].label
      : firstAge;
  const frequency = mostSelected(FREQUENCIES, getCount);

  const rankedArchetypes = archetypes
    .map((archetype, index) => {
      const weights = Object.entries(archetype.pesos);
      const totalWeight = weights.reduce((sum, [, weight]) => sum + weight, 0);
      const score = weights.reduce(
        (sum, [variable, weight]) => sum + (taxa[variable] ?? 0) * weight,
        0,
      );

      return {
        archetype,
        index,
        score,
        adherence: totalWeight > 0 ? Math.round((score / totalWeight) * 100) : 0,
      };
    })
    .sort((first, second) => second.score - first.score || first.index - second.index);

  const first = rankedArchetypes[0];
  if (!first) return { totalPeople, taxa, pct, cards: [] };

  const second =
    rankedArchetypes.find(
      (candidate) => candidate.archetype.eixo !== first.archetype.eixo && candidate.score > 0,
    ) ??
    rankedArchetypes[1] ??
    first;

  const buildCard = (rankedArchetype, age) => ({
    ...rankedArchetype.archetype,
    score: rankedArchetype.score,
    aderencia: rankedArchetype.adherence,
    faixaEtaria: age,
    frequencia: frequency,
    dores: rankedArchetype.archetype.dores_associadas
      .map((pain, index) => ({
        ...pain,
        index,
        porcentagem: pct[pain.variavel] ?? 0,
      }))
      .sort(
        (firstPain, secondPain) =>
          secondPain.porcentagem - firstPain.porcentagem ||
          firstPain.index - secondPain.index,
      )
      .slice(0, 2),
  });

  return {
    totalPeople,
    taxa,
    pct,
    cards: [buildCard(first, firstAge), buildCard(second, secondAge)],
  };
}
