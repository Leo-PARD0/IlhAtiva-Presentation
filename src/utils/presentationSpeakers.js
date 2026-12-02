import { parse } from "yaml";
import speakerYaml from "@/config/presentation-speakers.yaml?raw";
import { POLOS } from "@/utils/presentationData";

const configuration = parse(speakerYaml);

function isValidSpeaker(speaker) {
  return (
    typeof speaker === "string" &&
    Object.prototype.hasOwnProperty.call(POLOS, speaker)
  );
}

export const DEFAULT_SPEAKER = isValidSpeaker(configuration?.defaultSpeaker)
  ? configuration.defaultSpeaker
  : "vitoria";

export function getConfiguredSpeaker(epicId, sceneId, currentSpeaker) {
  const configuredSpeaker =
    configuration?.epics?.[String(epicId)]?.scenes?.[String(sceneId)];

  return isValidSpeaker(configuredSpeaker) ? configuredSpeaker : currentSpeaker;
}
