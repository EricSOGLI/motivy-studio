const { contextBridge, ipcRenderer, webUtils } = require('electron');

contextBridge.exposeInMainWorld('motivyDesktop', {
  apiBase: 'http://127.0.0.1:8765',
  apiToken: () => ipcRenderer.invoke('motivy:api-token'),
  pickVideos: () => ipcRenderer.invoke('motivy:pick-videos'),
  pickImages: () => ipcRenderer.invoke('motivy:pick-images'),
  pickAudio: () => ipcRenderer.invoke('motivy:pick-audio'),
  openPath: (targetPath) => ipcRenderer.invoke('motivy:open-path', targetPath),
  showInFolder: (targetPath) => ipcRenderer.invoke('motivy:show-in-folder', targetPath),
  copyText: (text) => ipcRenderer.invoke('motivy:copy-text', text),
  openExternal: (url) => ipcRenderer.invoke('motivy:open-external', url),
  setTheme: (theme) => ipcRenderer.invoke('motivy:set-theme', theme),
  getFilePath: (file) => (webUtils && file ? webUtils.getPathForFile(file) : file?.path || ''),
});
