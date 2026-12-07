import assert from "node:assert/strict";
import { test } from "node:test";
import {
  getLoadingSnapshot,
  trackScreenImport,
  updateScreen,
  updateTrackedRequest,
} from "./loadingMonitor.js";

test("records observable network status transitions", () => {
  updateTrackedRequest(
    "test-request",
    "API de teste",
    "/test-resource",
    "loading",
    "Aguardando resposta",
  );
  updateTrackedRequest(
    "test-request",
    "API de teste",
    "/test-resource",
    "failed",
    "HTTP 503",
  );

  const request = getLoadingSnapshot().resources.find(
    (item) => item.id === "test-request",
  );
  assert.equal(request.status, "failed");
  assert.equal(request.details, "HTTP 503");
});

test("tracks screen imports as loading and then ready", async () => {
  const loaded = await trackScreenImport(
    "test-screen",
    "Tela de teste",
    async () => ({ default: "screen" }),
  );

  assert.equal(loaded.default, "screen");
  assert.equal(
    getLoadingSnapshot().screens.find((item) => item.id === "test-screen").status,
    "loaded",
  );
});

test("keeps a preloaded screen ready while its lazy component is reused", async () => {
  await trackScreenImport("test-preloaded-screen", "Tela pré-carregada", async () => ({
    default: "screen",
  }));

  let resolveLoad;
  const reusedImport = trackScreenImport(
    "test-preloaded-screen",
    "Tela pré-carregada",
    () =>
      new Promise((resolve) => {
        resolveLoad = resolve;
      }),
  );

  assert.equal(
    getLoadingSnapshot().screens.find(
      (item) => item.id === "test-preloaded-screen",
    ).status,
    "loaded",
  );

  resolveLoad({ default: "screen" });
  await reusedImport;
});

test("keeps failed screen imports visible and rethrows the load error", async () => {
  const failure = new Error("offline");
  await assert.rejects(
    trackScreenImport("test-failed-screen", "Tela offline", async () => {
      throw failure;
    }),
    failure,
  );
  assert.equal(
    getLoadingSnapshot().screens.find((item) => item.id === "test-failed-screen").status,
    "failed",
  );
});

test("updates readiness without losing the screen label", () => {
  updateScreen("test-ready", "Tela pronta", "pending");
  updateScreen("test-ready", null, "loaded", "Montada.");

  const screen = getLoadingSnapshot().screens.find(
    (item) => item.id === "test-ready",
  );
  assert.equal(screen.label, "Tela pronta");
  assert.equal(screen.status, "loaded");
});
