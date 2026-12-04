const LOOPBACK_HOSTS = new Set(["127.0.0.1", "localhost", "0.0.0.0", "[::1]"]);

export function resolvePrototypeBaseUrl(baseUrl, browserHostname) {
  const resolvedUrl = new URL(baseUrl);
  if (browserHostname && LOOPBACK_HOSTS.has(resolvedUrl.hostname)) {
    resolvedUrl.hostname = browserHostname;
  }
  return resolvedUrl.href.replace(/\/+$/, "");
}
