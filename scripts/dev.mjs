import { access } from "node:fs/promises";
import { networkInterfaces } from "node:os";
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = fileURLToPath(new URL("../", import.meta.url));
const appDir = process.env.ILHA_ATIVA_PROJECT_DIR
  ? path.resolve(process.env.ILHA_ATIVA_PROJECT_DIR)
  : path.resolve(rootDir, "..", "..", "ilha-ativa");
const appPort = 5174;
const appViteCli = path.join(appDir, "node_modules", "vite", "bin", "vite.js");
const presentationViteCli = path.join(rootDir, "node_modules", "vite", "bin", "vite.js");
const hostFlag = process.argv.find((argument) => argument.startsWith("--host="));
const hostIndex = process.argv.indexOf("--host");
const viteHost = hostFlag
  ? hostFlag.slice("--host=".length)
  : hostIndex < 0
    ? "127.0.0.1"
    : process.argv[hostIndex + 1] && !process.argv[hostIndex + 1].startsWith("--")
      ? process.argv[hostIndex + 1]
      : "0.0.0.0";
const children = [];
let stopping = false;

function stop(exitCode = 0) {
  if (stopping) return;
  stopping = true;
  process.exitCode = exitCode;

  for (const child of children) {
    if (child.exitCode === null && !child.killed) child.kill();
  }
}

function startVite(cwd, cliPath, args, label, env = process.env) {
  const child = spawn(process.execPath, [cliPath, ...args], {
    cwd,
    env,
    stdio: "inherit",
    windowsHide: true,
  });

  children.push(child);
  child.once("error", (error) => {
    console.error(`Não foi possível iniciar ${label}: ${error.message}`);
    stop(1);
  });
  child.once("exit", (code, signal) => {
    if (stopping) return;
    console.error(
      `${label} encerrou inesperadamente (${signal ?? `código ${code ?? "desconhecido"}`}).`,
    );
    stop(code ?? 1);
  });

  return child;
}

async function appServerIsReady(port, host = "127.0.0.1") {
  try {
    const response = await fetch(`http://${host}:${port}/ilha-ativa/`, {
      signal: AbortSignal.timeout(500),
    });
    if (!response.ok) return false;

    const html = await response.text();
    return html.includes('id="root"') && html.includes("Ilhabela");
  } catch {
    return false;
  }
}

function getAppServerProbeHosts() {
  if (viteHost === "127.0.0.1" || viteHost === "localhost") {
    return ["127.0.0.1"];
  }

  const hosts = Object.values(networkInterfaces())
    .flatMap((interfaces) => interfaces ?? [])
    .filter(
      (networkInterface) =>
        !networkInterface.internal &&
        (networkInterface.family === "IPv4" || networkInterface.family === 4),
    )
    .map((networkInterface) => networkInterface.address);

  return hosts.length > 0 ? [...new Set(hosts)] : ["127.0.0.1"];
}

async function findAppServerPort() {
  const probeHosts = getAppServerProbeHosts();
  for (const port of [appPort, 5173]) {
    for (const host of probeHosts) {
      if (await appServerIsReady(port, host)) return port;
    }
  }
  return null;
}

async function waitForAppServer(child) {
  const timeoutAt = Date.now() + 30_000;

  while (Date.now() < timeoutAt) {
    if (child.exitCode !== null) {
      throw new Error("O servidor do projeto ilha-ativa encerrou durante a inicialização.");
    }
    if (await appServerIsReady(appPort)) return;
    await new Promise((resolve) => setTimeout(resolve, 400));
  }

  throw new Error(
    `O servidor do projeto ilha-ativa não respondeu em http://127.0.0.1:${appPort}/ilha-ativa/.`,
  );
}

async function main() {
  try {
    let activeAppPort = await findAppServerPort();

    if (activeAppPort === null) {
      try {
        await access(path.join(appDir, "package.json"));
        await access(appViteCli);
      } catch {
        throw new Error(
          `Projeto ilha-ativa ou dependências não encontrados em "${appDir}". ` +
            "Instale as dependências do projeto externo ou defina ILHA_ATIVA_PROJECT_DIR.",
        );
      }

      console.log(`Iniciando ilha-ativa em http://127.0.0.1:${appPort}/ilha-ativa/`);
      const appServer = startVite(
        appDir,
        appViteCli,
        ["--host", viteHost, "--port", String(appPort), "--strictPort"],
        "o servidor ilha-ativa",
      );
      await waitForAppServer(appServer);
      activeAppPort = appPort;
    } else {
      console.log(`Reutilizando o servidor ilha-ativa na porta ${activeAppPort}`);
    }

    const env = {
      ...process.env,
      VITE_ILHA_ATIVA_BASE_URL: `http://127.0.0.1:${activeAppPort}/ilha-ativa`,
    };
    startVite(rootDir, presentationViteCli, ["--host", viteHost], "a apresentação", env);
  } catch (error) {
    console.error(error.message);
    stop(1);
  }
}

process.on("SIGINT", () => stop(0));
process.on("SIGTERM", () => stop(0));

main();
