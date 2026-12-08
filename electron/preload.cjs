const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("ilhativaDesktop", {
  checkLinkedApp: (url) => ipcRenderer.invoke("linked-app:check", url),
});
