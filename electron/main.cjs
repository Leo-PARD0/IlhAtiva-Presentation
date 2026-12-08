const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const {
  app,
  BrowserWindow,
  ipcMain,
  net,
  protocol,
  shell,
} = require("electron");

const APP_SCHEME = "ilhativa";
const APP_HOST = "app";
const DIST_DIR = path.resolve(__dirname, "..", "dist");
const LINKED_APP_HOST = "uxporte0-sudo.github.io";
const LINKED_APP_PATH = "/ilha-ativa";

protocol.registerSchemesAsPrivileged([
  {
    scheme: APP_SCHEME,
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
    },
  },
]);

function getLocalFilePath(requestUrl) {
  const url = new URL(requestUrl);
  if (url.hostname !== APP_HOST) return null;

  const relativePath = decodeURIComponent(url.pathname).replace(/^[/\\]+/, "");
  const requestedFile = path.resolve(DIST_DIR, relativePath);
  const relativePathFromDist = path.relative(DIST_DIR, requestedFile);
  if (
    relativePathFromDist === ".." ||
    relativePathFromDist.startsWith(`..${path.sep}`) ||
    path.isAbsolute(relativePathFromDist)
  ) {
    return null;
  }

  if (fs.existsSync(requestedFile) && fs.statSync(requestedFile).isFile()) {
    return requestedFile;
  }
  if (path.extname(relativePath)) return null;

  return path.join(DIST_DIR, "index.html");
}

async function serveApplication(request) {
  try {
    const filePath = getLocalFilePath(request.url);
    if (!filePath) return new Response("Not found", { status: 404 });
    return await net.fetch(pathToFileURL(filePath).href);
  } catch (error) {
    console.error(`Não foi possível carregar o arquivo da aplicação: ${error.message}`);
    return new Response("Internal error", { status: 500 });
  }
}

function isLinkedAppUrl(value) {
  if (typeof value !== "string") return false;

  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      url.hostname === LINKED_APP_HOST &&
      (url.pathname === LINKED_APP_PATH ||
        url.pathname.startsWith(`${LINKED_APP_PATH}/`))
    );
  } catch {
    return false;
  }
}

async function checkLinkedApp(value) {
  if (!isLinkedAppUrl(value)) {
    console.error("A verificação do app vinculado recebeu uma URL fora do GitHub Pages esperado.");
    return { available: false };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);

  try {
    const response = await net.fetch(value, {
      method: "GET",
      signal: controller.signal,
    });
    const available = response.ok;
    if (!available) {
      console.warn(`O app vinculado respondeu com HTTP ${response.status}.`);
    }
    await response.body?.cancel();
    return { available };
  } catch (error) {
    console.warn(`O app vinculado não está acessível: ${error.message}`);
    return { available: false };
  } finally {
    clearTimeout(timeout);
  }
}

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 900,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow.loadURL(`${APP_SCHEME}://${APP_HOST}/`).catch((error) => {
    console.error(`Não foi possível abrir a apresentação: ${error.message}`);
  });

  return mainWindow;
}

app.whenReady().then(async () => {
  app.setAppUserModelId("com.uxporte.ilhativa.presentation");
  await protocol.handle(APP_SCHEME, serveApplication);
  ipcMain.handle("linked-app:check", (_event, url) => checkLinkedApp(url));
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
}).catch((error) => {
  console.error(`Não foi possível iniciar o aplicativo: ${error.message}`);
  app.quit();
});

app.on("web-contents-created", (_event, contents) => {
  contents.setWindowOpenHandler(({ url }) => {
    try {
      const target = new URL(url);
      if (target.protocol === "https:") {
        shell.openExternal(target.href).catch((error) => {
          console.error(`Não foi possível abrir o link externo: ${error.message}`);
        });
      }
    } catch (error) {
      console.error(`Link externo inválido: ${error.message}`);
    }
    return { action: "deny" };
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
