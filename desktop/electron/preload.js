/* The only door between the editor page and the computer: one call, checked again in main.js. */
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('sbHost', {
  app: process.platform === 'win32' ? 'windows' : process.platform,
  call: (op, data) => ipcRenderer.invoke('sb', op, data || {}).then((r) => { if (r && r.error) throw new Error(r.error); return r.value; })
});
