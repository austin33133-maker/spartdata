const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("prism", {
  getStatus: () => ipcRenderer.invoke("get-status"),
  installPlugin: () => ipcRenderer.invoke("install-plugin"),
  installSkill: () => ipcRenderer.invoke("install-skill"),
  installAll: () => ipcRenderer.invoke("install-all"),
  openExtensions: () => ipcRenderer.invoke("open-extensions"),
  openPluginFolder: () => ipcRenderer.invoke("open-plugin-folder"),
  openExternal: (url) => ipcRenderer.invoke("open-external", url),
});
