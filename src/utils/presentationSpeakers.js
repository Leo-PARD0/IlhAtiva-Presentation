import { mergeConfig, readYamlConfig } from "@/utils/presentationConfig";
import { POLOS } from "@/utils/presentationData";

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

  return isValidSpeaker(configuredSpeaker) ? configuredSpeaker : currentSpeaker;
}
