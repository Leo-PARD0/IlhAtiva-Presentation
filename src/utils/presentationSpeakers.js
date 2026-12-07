import { mergeConfig, readYamlConfig } from "@/utils/presentationConfig";
import { EPICS, POLOS } from "@/utils/presentationData";

const mockSpeakers = readYamlConfig("presentation-mock.yaml").speakers;
const configuration = mergeConfig(
  mockSpeakers,
  readYamlConfig("presentation-speakers.yaml"),
);

function isValidSpeaker(speaker) {
  return (
    typeof speaker === "string" &&
    Object.prototype.hasOwnProperty.call(POLOS, speaker)
  );
}

export const DEFAULT_SPEAKER = isValidSpeaker(configuration?.defaultSpeaker)
  ? configuration.defaultSpeaker
  : mockSpeakers.defaultSpeaker;

export function getConfiguredSpeaker(epicId, sceneId, currentSpeaker) {
  const configuredSpeaker =
    configuration?.epics?.[String(epicId)]?.scenes?.[String(sceneId)];
  if (isValidSpeaker(configuredSpeaker)) return configuredSpeaker;

  const sceneEpic = EPICS.find((epic) =>
    epic.scenes.some((scene) => scene.id === sceneId),
  );
  const sceneSpeaker = sceneEpic
    ? configuration?.epics?.[String(sceneEpic.id)]?.scenes?.[String(sceneId)]
    : undefined;

  return isValidSpeaker(sceneSpeaker) ? sceneSpeaker : currentSpeaker;
}

export function getActiveSpeaker(epicId, sceneId, currentSpeaker) {
  if (isValidSpeaker(currentSpeaker)) return currentSpeaker;
  return getConfiguredSpeaker(epicId, sceneId, DEFAULT_SPEAKER);
}
