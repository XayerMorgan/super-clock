const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('superClockNative', {
  setAlwaysOnTop: (enabled) => ipcRenderer.send('sc:always-on-top', enabled),
  setKeepAwake: (enabled) => ipcRenderer.send('sc:keep-awake', enabled),
  setOpacity: (value) => ipcRenderer.send('sc:opacity', value),
  setSizeMode: (mode) => ipcRenderer.send('sc:size-mode', mode),
  resizeTo: (width, height) => ipcRenderer.send('sc:resize-to', { width, height }),
  setRunAtLogin: (enabled) => ipcRenderer.send('sc:run-at-login', enabled),
  setSystemTray: (enabled) => ipcRenderer.send('sc:system-tray', enabled),
  getDesktopPrefs: () => ipcRenderer.invoke('sc:get-desktop-prefs'),
  onNativeSync: (cb) => {
    const handler = (_evt, payload) => cb(payload);
    ipcRenderer.on('sc:native-sync', handler);
    return () => ipcRenderer.removeListener('sc:native-sync', handler);
  },
  minimize: () => ipcRenderer.send('sc:minimize'),
  toggleMaximize: () => ipcRenderer.send('sc:toggle-maximize'),
  close: () => ipcRenderer.send('sc:close')
});
