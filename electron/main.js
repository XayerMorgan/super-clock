const path = require('path');
const { app, BrowserWindow, ipcMain, powerSaveBlocker } = require('electron');

let mainWindow = null;
let powerBlockerId = null;

const SIZE_PRESETS = {
  micro: { width: 336, height: 76, minWidth: 260, minHeight: 58 },
  compact: { width: 390, height: 480, minWidth: 320, minHeight: 380 },
  standard: { width: 1040, height: 720, minWidth: 520, minHeight: 420 }
};

function createWindow() {
  const isWin = process.platform === 'win32';

  mainWindow = new BrowserWindow({
    width: 1040,
    height: 720,
    minWidth: 260,
    minHeight: 58,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    // On Windows, thickFrame/hasShadow/roundedCorners on a transparent frameless window
    // cause DWM to paint a white/blue native caption strip behind rounded corners.
    thickFrame: !isWin,
    hasShadow: !isWin,
    roundedCorners: !isWin,
    resizable: true,
    icon: path.join(__dirname, '..', 'app', 'icon.png'),
    title: 'SUPER CLOCK',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, '..', 'app', 'index.html'));

  mainWindow.on('closed', () => {
    mainWindow = null;
    if (powerBlockerId !== null && powerSaveBlocker.isStarted(powerBlockerId)) {
      powerSaveBlocker.stop(powerBlockerId);
      powerBlockerId = null;
    }
  });
}

// IPC Handlers for Native Desktop Controls
ipcMain.on('sc:always-on-top', (_evt, enabled) => {
  if (!mainWindow) return;
  const onTop = Boolean(enabled);
  mainWindow.setAlwaysOnTop(onTop, onTop ? 'screen-saver' : 'normal');
  if (process.platform === 'darwin') {
    mainWindow.setVisibleOnAllWorkspaces(onTop, { visibleOnFullScreen: true });
  }
});

ipcMain.on('sc:keep-awake', (_evt, enabled) => {
  if (enabled) {
    if (powerBlockerId === null || !powerSaveBlocker.isStarted(powerBlockerId)) {
      powerBlockerId = powerSaveBlocker.start('prevent-display-sleep');
    }
  } else if (powerBlockerId !== null && powerSaveBlocker.isStarted(powerBlockerId)) {
    powerSaveBlocker.stop(powerBlockerId);
    powerBlockerId = null;
  }
});

ipcMain.on('sc:opacity', (_evt, value) => {
  if (!mainWindow) return;
  const clamped = Math.max(0.35, Math.min(1, Number(value) || 1));
  mainWindow.setOpacity(clamped);
});

ipcMain.on('sc:size-mode', (_evt, mode) => {
  if (!mainWindow) return;
  if (mode === 'zen') {
    mainWindow.setFullScreen(true);
    return;
  }
  if (mainWindow.isFullScreen()) {
    mainWindow.setFullScreen(false);
  }
  if (mainWindow.isMaximized()) {
    mainWindow.unmaximize();
  }
  const preset = SIZE_PRESETS[mode] || SIZE_PRESETS.standard;
  mainWindow.setMinimumSize(preset.minWidth, preset.minHeight);
  mainWindow.setSize(preset.width, preset.height, false);
});

ipcMain.on('sc:resize-to', (_evt, { width, height }) => {
  if (!mainWindow || mainWindow.isFullScreen() || mainWindow.isMaximized()) return;
  const w = Math.max(320, Math.round(Number(width) || 390));
  const h = Math.max(320, Math.round(Number(height) || 480));
  mainWindow.setSize(w, h, false);
});

ipcMain.on('sc:minimize', () => mainWindow?.minimize());
ipcMain.on('sc:toggle-maximize', () => {
  if (!mainWindow) return;
  if (mainWindow.isFullScreen()) {
    mainWindow.setFullScreen(false);
  } else if (mainWindow.isMaximized()) {
    mainWindow.unmaximize();
  } else {
    mainWindow.maximize();
  }
});
ipcMain.on('sc:close', () => mainWindow?.close());

app.whenReady().then(() => {
  if (process.platform === 'darwin' && app.dock) {
    app.dock.setIcon(path.join(__dirname, '..', 'app', 'icon.png'));
  }
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
