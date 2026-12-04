import { parse } from "yaml";

const yamlFiles = import.meta.glob("../config/*.yaml", {
  eager: true,
  query: "?raw",
  import: "default",
});

const assetFiles = import.meta.glob("../assets/**/*", {
  eager: true,
  query: "?url",
  import: "default",
});

const isObject = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);

export function readYamlConfig(fileName) {
  const contents = yamlFiles[`../config/${fileName}`];
  if (typeof contents !== "string" || !contents.trim()) return {};

  const configuration = parse(contents);
  if (configuration == null) return {};
  if (!isObject(configuration)) {
    throw new Error(`Expected "${fileName}" to contain a YAML object.`);
  }

  return configuration;
}

export function mergeConfig(fallback, configured) {
  if (configured == null || (typeof configured === "string" && !configured.trim())) {
    return fallback;
  }

  if (Array.isArray(configured)) {
    if (configured.length === 0) return fallback;
    return configured.map((item, index) =>
      mergeConfig(Array.isArray(fallback) ? fallback[index] : undefined, item),
    );
  }

  if (isObject(configured)) {
    const base = isObject(fallback) ? fallback : {};
    return Object.fromEntries(
      [...new Set([...Object.keys(base), ...Object.keys(configured)])].map((key) => [
        key,
        mergeConfig(base[key], configured[key]),
      ]),
    );
  }

  return configured;
}

export function resolvePresentationAsset(
  configuredPath,
  { allowMissing = false } = {},
) {
  if (typeof configuredPath !== "string" || !configuredPath.trim()) return null;

  const normalizedPath = configuredPath.trim().replace(/\\/g, "/");
  const sourceAssetMatch = normalizedPath.match(
    /(?:^|\/)src\/assets\/(.+)$/i,
  );
  const assetPath =
    sourceAssetMatch?.[1] ??
    normalizedPath
      .replace(/^\/+/, "")
      .replace(/^src\//i, "")
      .replace(/^assets\//i, "");
  const key = `../assets/${assetPath}`;
  const asset = assetFiles[key];

  if (!asset) {
    if (allowMissing) return null;

    throw new Error(
      `Presentation image "${configuredPath}" was not found inside src/assets.`,
    );
  }

  return asset;
}
