import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { parse } from "yaml";

function readConfig(fileName) {
  const fileUrl = new URL(`../config/${fileName}`, import.meta.url);
  return parse(readFileSync(fileUrl, "utf8"));
}

test("Act 0 controller order matches presenter and acknowledgment scene IDs", () => {
  const sceneConfig = readConfig("presentation-scenes.yaml");
  const presenterConfig = readConfig("presentation-presenters.yaml");
  const acknowledgmentConfig = readConfig("presentation-acknowledgments.yaml");
  const fallbackConfig = readConfig("presentation-mock.yaml");
  const actZero = sceneConfig.epics.find((epic) => String(epic.id) === "0");
  const fallbackActZero = fallbackConfig.epics.find(
    (epic) => String(epic.id) === "0",
  );
  const acknowledgmentIds = acknowledgmentConfig.acknowledgments.map(
    (item) => item.sceneId,
  );
  const presenterIds = presenterConfig.presenters.map((item) => item.sceneId);

  assert.deepEqual(
    actZero.scenes.slice(1, 4).map((scene) => scene.id),
    acknowledgmentIds,
  );
  assert.deepEqual(
    actZero.scenes.slice(4).map((scene) => scene.id),
    presenterIds,
  );
  assert.deepEqual(
    Object.keys(acknowledgmentConfig.sceneContent),
    acknowledgmentIds,
  );
  assert.deepEqual(Object.keys(presenterConfig.sceneContent), presenterIds);
  assert.deepEqual(
    fallbackActZero.scenes.slice(1).map((scene) => scene.id),
    actZero.scenes.slice(1).map((scene) => scene.id),
  );
  assert.deepEqual(
    fallbackConfig.acknowledgments.map((item) => item.sceneId),
    acknowledgmentIds,
  );
  assert.deepEqual(
    fallbackConfig.presenters.map((item) => item.sceneId),
    presenterIds,
  );
});
