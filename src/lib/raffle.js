export const RAFFLE_MODES = {
  COORDINATES: "coordinates",
  NAMES: "names",
};

export const MAX_RAFFLE_DIMENSION = 100;

const isValidDimension = (value) =>
  Number.isInteger(value) && value >= 1 && value <= MAX_RAFFLE_DIMENSION;

export function getRaffleCandidates(raffle) {
  if (raffle?.mode === RAFFLE_MODES.COORDINATES) {
    const { rows, columns } = raffle;
    if (!isValidDimension(rows) || !isValidDimension(columns)) return [];

    return Array.from({ length: rows * columns }, (_, index) => {
      const row = Math.floor(index / columns) + 1;
      const column = (index % columns) + 1;
      return {
        id: `coordinate-${row}-${column}`,
        kind: "coordinate",
        row,
        column,
      };
    });
  }

  if (raffle?.mode === RAFFLE_MODES.NAMES) {
    return (Array.isArray(raffle.participants) ? raffle.participants : [])
      .filter(
        (participant) =>
          participant &&
          typeof participant.id === "string" &&
          typeof participant.name === "string" &&
          participant.name.trim(),
      )
      .map((participant) => ({
        id: participant.id,
        kind: "person",
        name: participant.name.trim(),
        surname:
          typeof participant.surname === "string"
            ? participant.surname.trim()
            : "",
        phoneSuffix:
          typeof participant.phoneSuffix === "string"
            ? participant.phoneSuffix
            : "",
      }));
  }

  return [];
}

export function getAvailableRaffleCandidates(raffle) {
  const usedCandidateIds = new Set(
    Array.isArray(raffle?.usedCandidateIds) ? raffle.usedCandidateIds : [],
  );
  return getRaffleCandidates(raffle).filter(
    (candidate) => !usedCandidateIds.has(candidate.id),
  );
}

export function getLastRaffleDrawWinners(raffle) {
  if (
    Array.isArray(raffle?.lastDrawWinners) &&
    raffle.lastDrawWinners.length > 0
  ) {
    return raffle.lastDrawWinners;
  }

  return Array.isArray(raffle?.winners) ? raffle.winners.slice(-1) : [];
}

export function drawUniqueWinners(candidates, count, random = Math.random) {
  if (!Array.isArray(candidates) || !Number.isInteger(count) || count < 1) {
    throw new Error("A raffle draw needs a candidate list and a positive winner count.");
  }
  if (count > candidates.length) {
    throw new Error("The number of winners cannot exceed the number of participants.");
  }
  if (typeof random !== "function") {
    throw new Error("The raffle random source must be a function.");
  }

  const shuffled = [...candidates];
  for (let index = 0; index < count; index += 1) {
    const randomValue = random();
    if (!Number.isFinite(randomValue) || randomValue < 0 || randomValue >= 1) {
      throw new Error("The raffle random source must return a value from 0 to less than 1.");
    }

    const swapIndex =
      index + Math.floor(randomValue * (shuffled.length - index));
    [shuffled[index], shuffled[swapIndex]] = [
      shuffled[swapIndex],
      shuffled[index],
    ];
  }

  return shuffled.slice(0, count);
}
