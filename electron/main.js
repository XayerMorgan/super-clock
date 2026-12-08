const path = require('path');
const { app, BrowserWindow, ipcMain, powerSaveBlocker, screen } = require('electron');

let mainWindow = null;
let powerBlockerId = null;
let winZenActive = false;
let preZenBounds = null;
let pendingSizeMode = null;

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
    // On Windows, transparent + resizable/maximizable/thickFrame causes Win32 to paint
    // a classic white caption bar ("SUPER CLOCK") behind rounded corners.
    // Disabling native Win32 frame flags and resizing via setBounds() eliminates it 100%.
    resizable: !isWin,
    maximizable: !isWin,
    thickFrame: !isWin,
    hasShadow: !isWin,
    roundedCorners: !isWin,
    icon: path.join(__dirname, '..', 'app', 'icon.png'),
    title: 'SUPER CLOCK',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  // Helper to resize cleanly on Windows without triggering Win32 WS_CAPTION repaint
  mainWindow.applyCleanSize = (width, height) => {
    const [x, y] = mainWindow.getPosition();
    mainWindow.setBounds({ x, y, width: Math.round(width), height: Math.round(height) }, false);
  };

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

function applySizePreset(mode) {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  const isWin = process.platform === 'win32';
  const preset = SIZE_PRESETS[mode] || SIZE_PRESETS.standard;
  mainWindow.setMinimumSize(preset.minWidth, preset.minHeight);
  if (isWin && preZenBounds) {
    mainWindow.setBounds({ x: preZenBounds.x, y: preZenBounds.y, width: preset.width, height: preset.height }, false);
    preZenBounds = null;
  } else {
    mainWindow.applyCleanSize(preset.width, preset.height);
  }
}

ipcMain.on('sc:size-mode', (_evt, mode) => {
  if (!mainWindow) return;
  const isWin = process.platform === 'win32';
  if (mode === 'zen') {
    pendingSizeMode = null;
    if (isWin) {
      if (!winZenActive) preZenBounds = mainWindow.getBounds();
      winZenActive = true;
      const disp = screen.getDisplayMatching(mainWindow.getBounds());
      mainWindow.setBounds(disp.bounds, false);
    } else {
      mainWindow.setFullScreen(true);
    }
    return;
  }

  if (isWin && winZenActive) {
    winZenActive = false;
  } else if (mainWindow.isFullScreen()) {
    // On macOS, exiting fullscreen is animated/async; wait for leave-full-screen
    // before resizing so macOS doesn't ignore or overwrite the new bounds.
    pendingSizeMode = mode;
    mainWindow.once('leave-full-screen', () => {
      if (pendingSizeMode && pendingSizeMode !== 'zen') {
        const nextMode = pendingSizeMode;
        pendingSizeMode = null;
        if (mainWindow && !mainWindow.isDestroyed() && mainWindow.isMaximized()) {
          mainWindow.once('unmaximize', () => applySizePreset(nextMode));
          mainWindow.unmaximize();
        } else {
          applySizePreset(nextMode);
        }
      }
    });
    mainWindow.setFullScreen(false);
    return;
  }

  if (mainWindow.isMaximized()) {
    pendingSizeMode = mode;
    mainWindow.once('unmaximize', () => {
      if (pendingSizeMode && pendingSizeMode !== 'zen') {
        const nextMode = pendingSizeMode;
        pendingSizeMode = null;
        applySizePreset(nextMode);
      }
    });
    mainWindow.unmaximize();
    return;
  }

  pendingSizeMode = null;
  applySizePreset(mode);
});

ipcMain.on('sc:resize-to', (_evt, { width, height }) => {
  if (!mainWindow || mainWindow.isFullScreen() || mainWindow.isMaximized() || winZenActive) return;
  const w = Math.max(320, Math.round(Number(width) || 390));
  const h = Math.max(320, Math.round(Number(height) || 480));
  mainWindow.applyCleanSize(w, h);
});

ipcMain.on('sc:minimize', () => mainWindow?.minimize());
ipcMain.on('sc:toggle-maximize', () => {
  if (!mainWindow) return;
  if (process.platform === 'win32') {
    if (winZenActive) {
      winZenActive = false;
      const b = preZenBounds || { x: 120, y: 80, width: 1040, height: 720 };
      preZenBounds = null;
      mainWindow.setBounds(b, false);
    } else {
      preZenBounds = mainWindow.getBounds();
      winZenActive = true;
      const disp = screen.getDisplayMatching(mainWindow.getBounds());
      mainWindow.setBounds(disp.workArea, false);
    }
    return;
  }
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
