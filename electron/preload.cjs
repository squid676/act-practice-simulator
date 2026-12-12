const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('simStore', {
  load: () => ipcRenderer.sendSync('store:load'),
  save: (json) => ipcRenderer.invoke('store:save', json),
  saveSync: (json) => ipcRenderer.sendSync('store:save-sync', json),
  path: () => ipcRenderer.invoke('store:path'),
  reveal: () => ipcRenderer.invoke('store:reveal'),
});
