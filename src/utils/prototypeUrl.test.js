import assert from "node:assert/strict";
import { test } from "node:test";
import { resolvePrototypeBaseUrl } from "./prototypeUrl.js";

test("uses the presentation hostname for loopback and wildcard prototype URLs", () => {
  for (const host of ["127.0.0.1", "0.0.0.0"]) {
    assert.equal(
      resolvePrototypeBaseUrl(
        `http://${host}:5173/ilha-ativa/`,
        "192.168.1.24",
      ),
      "http://192.168.1.24:5173/ilha-ativa",
    );
  }
});

test("preserves explicitly configured remote prototype hosts", () => {
  assert.equal(
    resolvePrototypeBaseUrl(
      "https://prototype.example.test/ilha-ativa/",
      "192.168.1.24",
    ),
    "https://prototype.example.test/ilha-ativa",
  );
});

test("keeps loopback URLs when no browser hostname is available", () => {
  assert.equal(
    resolvePrototypeBaseUrl("http://127.0.0.1:5174/ilha-ativa"),
    "http://127.0.0.1:5174/ilha-ativa",
  );
});
