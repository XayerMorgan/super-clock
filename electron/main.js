const path = require('path');
const { app, BrowserWindow, ipcMain, powerSaveBlocker, screen, Tray, Menu, nativeImage } = require('electron');

// Allow scheduled Winchester / Westminster grandfather clock chimes on macOS & Windows without requiring a prior click
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

let mainWindow = null;
let tray = null;
let powerBlockerId = null;
let winZenActive = false;
let preZenBounds = null;
let pendingSizeMode = null;
let currentSizeMode = 'standard';
let isAlwaysOnTop = false;
let isKeepAwake = false;
let systemTrayEnabled = false;
let isQuitting = false;
let dragState = null;

const SIZE_PRESETS = {
  micro: { width: 336, height: 76, minWidth: 260, minHeight: 58 },
  compact: { width: 390, height: 480, minWidth: 320, minHeight: 380 },
  standard: { width: 1040, height: 720, minWidth: 520, minHeight: 420 }
};

// Micro pill visual box inside the 336x76 window (matches html[data-size="micro"] body padding: 6px)
const MICRO_PILL_INSET = 6;

const gotSingleInstanceLock = app.requestSingleInstanceLock();
if (!gotSingleInstanceLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    showMainWindow();
  });
}

function getLoginItemOptions(openAtLogin) {
  const isWin = process.platform === 'win32';
  if (isWin) {
    const exePath = process.env.PORTABLE_EXECUTABLE_FILE || process.execPath;
    if (app.isPackaged) {
      return { openAtLogin: Boolean(openAtLogin), path: exePath };
    }
    return {
      openAtLogin: Boolean(openAtLogin),
      path: process.execPath,
      args: [path.resolve(__dirname, '..')]
    };
  }
  return { openAtLogin: Boolean(openAtLogin) };
}

function getRunAtLogin() {
  try {
    const opts = getLoginItemOptions(false);
    const settings = process.platform === 'win32'
      ? app.getLoginItemSettings({ path: opts.path, args: opts.args })
      : app.getLoginItemSettings();
    return Boolean(settings.openAtLogin);
  } catch {
    return false;
  }
}

function setRunAtLogin(enabled) {
  try {
    app.setLoginItemSettings(getLoginItemOptions(Boolean(enabled)));
  } catch { /* ignore unsupported OS errors */ }
  updateTrayMenu();
}

function buildPillShapeRects(winWidth, winHeight, inset = MICRO_PILL_INSET) {
  const x0 = inset;
  const y0 = inset;
  const pillW = Math.max(20, Math.round(winWidth) - inset * 2);
  const pillH = Math.max(20, Math.round(winHeight) - inset * 2);
  const r = pillH / 2;
  const rects = [];

  for (let dy = 0; dy < pillH; dy++) {
    const cy = dy + 0.5 - r;
    const dx = Math.round(r - Math.sqrt(Math.max(0, r * r - cy * cy)));
    const w = pillW - dx * 2;
    if (w > 0) {
      rects.push({ x: x0 + dx, y: y0 + dy, width: w, height: 1 });
    }
  }
  return rects;
}

function applyWindowShape() {
  if (process.platform !== 'win32' || !mainWindow || mainWindow.isDestroyed()) return;
  try {
    if (currentSizeMode === 'micro') {
      const { width, height } = mainWindow.getBounds();
      mainWindow.setShape(buildPillShapeRects(width, height, MICRO_PILL_INSET));
      mainWindow.setTitle('');
    } else {
      mainWindow.setShape([]);
      mainWindow.setTitle('SUPER CLOCK');
    }
  } catch { /* ignore */ }
}

function showMainWindow() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  if (mainWindow.isMinimized()) mainWindow.restore();
  mainWindow.show();
  mainWindow.focus();
  applyWindowShape();
  updateTrayMenu();
}

function notifyRendererSync(payload) {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  mainWindow.webContents.send('sc:native-sync', payload);
}

function updateTrayMenu() {
  if (!tray) return;
  const visible = Boolean(mainWindow && !mainWindow.isDestroyed() && mainWindow.isVisible());
  const runAtLogin = getRunAtLogin();

  const menu = Menu.buildFromTemplate([
    {
      label: visible ? 'Hide Super Clock' : 'Show Super Clock',
      click: () => {
        if (!mainWindow || mainWindow.isDestroyed()) return;
        if (mainWindow.isVisible()) {
          mainWindow.hide();
          updateTrayMenu();
        } else {
          showMainWindow();
        }
      }
    },
    { type: 'separator' },
    {
      label: 'Micro Pill',
      type: 'radio',
      checked: currentSizeMode === 'micro',
      click: () => {
        showMainWindow();
        notifyRendererSync({ size: 'micro' });
      }
    },
    {
      label: 'Compact',
      type: 'radio',
      checked: currentSizeMode === 'compact',
      click: () => {
        showMainWindow();
        notifyRendererSync({ size: 'compact' });
      }
    },
    {
      label: 'Standard',
      type: 'radio',
      checked: currentSizeMode === 'standard',
      click: () => {
        showMainWindow();
        notifyRendererSync({ size: 'standard' });
      }
    },
    {
      label: 'Zen Fullscreen',
      type: 'radio',
      checked: currentSizeMode === 'zen',
      click: () => {
        showMainWindow();
        notifyRendererSync({ size: 'zen' });
      }
    },
    { type: 'separator' },
    {
      label: 'Always on Top',
      type: 'checkbox',
      checked: isAlwaysOnTop,
      click: (item) => {
        notifyRendererSync({ onTop: item.checked });
      }
    },
    {
      label: 'Keep Screen Awake',
      type: 'checkbox',
      checked: isKeepAwake,
      click: (item) => {
        notifyRendererSync({ keepAwake: item.checked });
      }
    },
    {
      label: 'Run on Startup',
      type: 'checkbox',
      checked: runAtLogin,
      click: (item) => {
        setRunAtLogin(item.checked);
        notifyRendererSync({ runAtLogin: item.checked });
      }
    },
    { type: 'separator' },
    {
      label: 'Quit Super Clock',
      click: () => {
        isQuitting = true;
        app.quit();
      }
    }
  ]);

  tray.setContextMenu(menu);
}

function setSystemTrayEnabled(enabled) {
  systemTrayEnabled = Boolean(enabled);
  if (systemTrayEnabled) {
    if (!tray) {
      const iconPath = path.join(__dirname, '..', 'app', 'icon.png');
      const img = nativeImage.createFromPath(iconPath).resize({ width: 16, height: 16 });
      tray = new Tray(img);
      tray.setToolTip('SUPER CLOCK');
      tray.on('click', () => {
        if (!mainWindow || mainWindow.isDestroyed()) return;
        if (mainWindow.isVisible() && mainWindow.isFocused()) {
          mainWindow.hide();
          updateTrayMenu();
        } else {
          showMainWindow();
        }
      });
    }
    updateTrayMenu();
  } else if (tray) {
    tray.destroy();
    tray = null;
    if (mainWindow && !mainWindow.isDestroyed() && !mainWindow.isVisible()) {
      showMainWindow();
    }
  }
}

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
    // On Windows, transparent + resizable/maximizable/thickFrame causes Win32 to paint
    // a classic white caption bar ("SUPER CLOCK") behind rounded corners.
    // Disabling native Win32 frame flags and clipping Micro Pill via setShape() eliminates it.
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
    applyWindowShape();
  };

  mainWindow.loadFile(path.join(__dirname, '..', 'app', 'index.html'));

  mainWindow.on('show', () => {
    applyWindowShape();
    updateTrayMenu();
  });

  mainWindow.on('hide', () => {
    updateTrayMenu();
  });

  mainWindow.on('blur', () => {
    if (currentSizeMode === 'micro') applyWindowShape();
  });

  mainWindow.on('focus', () => {
    if (currentSizeMode === 'micro') applyWindowShape();
  });

  mainWindow.on('close', (e) => {
    if (systemTrayEnabled && !isQuitting) {
      e.preventDefault();
      mainWindow.hide();
      updateTrayMenu();
    }
  });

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
  isAlwaysOnTop = Boolean(enabled);
  mainWindow.setAlwaysOnTop(isAlwaysOnTop, isAlwaysOnTop ? 'screen-saver' : 'normal');
  if (process.platform === 'darwin') {
    mainWindow.setVisibleOnAllWorkspaces(isAlwaysOnTop, { visibleOnFullScreen: true });
  }
  if (currentSizeMode === 'micro') applyWindowShape();
  updateTrayMenu();
});

ipcMain.on('sc:keep-awake', (_evt, enabled) => {
  isKeepAwake = Boolean(enabled);
  if (isKeepAwake) {
    if (powerBlockerId === null || !powerSaveBlocker.isStarted(powerBlockerId)) {
      powerBlockerId = powerSaveBlocker.start('prevent-display-sleep');
    }
  } else if (powerBlockerId !== null && powerSaveBlocker.isStarted(powerBlockerId)) {
    powerSaveBlocker.stop(powerBlockerId);
    powerBlockerId = null;
  }
  updateTrayMenu();
});

ipcMain.on('sc:opacity', (_evt, value) => {
  if (!mainWindow) return;
  const clamped = Math.max(0.35, Math.min(1, Number(value) || 1));
  mainWindow.setOpacity(clamped);
});

ipcMain.on('sc:run-at-login', (_evt, enabled) => {
  setRunAtLogin(Boolean(enabled));
});

ipcMain.on('sc:system-tray', (_evt, enabled) => {
  setSystemTrayEnabled(Boolean(enabled));
});

ipcMain.handle('sc:get-desktop-prefs', () => ({
  runAtLogin: getRunAtLogin(),
  systemTray: systemTrayEnabled
}));

function applySizePreset(mode) {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  const isWin = process.platform === 'win32';
  currentSizeMode = mode;
  const preset = SIZE_PRESETS[mode] || SIZE_PRESETS.standard;
  mainWindow.setMinimumSize(preset.minWidth, preset.minHeight);
  if (isWin && preZenBounds) {
    mainWindow.setBounds({ x: preZenBounds.x, y: preZenBounds.y, width: preset.width, height: preset.height }, false);
    preZenBounds = null;
    applyWindowShape();
  } else {
    mainWindow.applyCleanSize(preset.width, preset.height);
  }
  updateTrayMenu();
}

ipcMain.on('sc:size-mode', (_evt, mode) => {
  if (!mainWindow) return;
  const isWin = process.platform === 'win32';
  if (mode === 'zen') {
    pendingSizeMode = null;
    currentSizeMode = 'zen';
    if (isWin) {
      if (!winZenActive) preZenBounds = mainWindow.getBounds();
      winZenActive = true;
      const disp = screen.getDisplayMatching(mainWindow.getBounds());
      mainWindow.setBounds(disp.bounds, false);
      applyWindowShape();
    } else {
      mainWindow.setFullScreen(true);
    }
    updateTrayMenu();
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

ipcMain.on('sc:drag-start', () => {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  const cursor = screen.getCursorScreenPoint();
  let bounds = mainWindow.getBounds();

  // If maximized on Windows, smoothly restore under the cursor when user drags the titlebar
  if (process.platform === 'win32' && winZenActive && currentSizeMode !== 'zen') {
    winZenActive = false;
    const restored = preZenBounds || { width: 1040, height: 720 };
    preZenBounds = null;
    const newX = Math.round(cursor.x - restored.width / 2);
    const newY = Math.max(0, Math.round(cursor.y - 24));
    bounds = { x: newX, y: newY, width: restored.width, height: restored.height };
    mainWindow.setBounds(bounds, false);
    applyWindowShape();
  }

  dragState = {
    startCursorX: cursor.x,
    startCursorY: cursor.y,
    startWinX: bounds.x,
    startWinY: bounds.y,
    width: bounds.width,
    height: bounds.height
  };
});

ipcMain.on('sc:drag-move', () => {
  if (!dragState || !mainWindow || mainWindow.isDestroyed()) return;
  const cursor = screen.getCursorScreenPoint();
  const nextX = Math.round(dragState.startWinX + (cursor.x - dragState.startCursorX));
  const nextY = Math.round(dragState.startWinY + (cursor.y - dragState.startCursorY));
  mainWindow.setBounds({
    x: nextX,
    y: nextY,
    width: dragState.width,
    height: dragState.height
  }, false);
});

ipcMain.on('sc:drag-end', () => {
  dragState = null;
});

ipcMain.on('sc:minimize', () => {
  if (!mainWindow) return;
  if (systemTrayEnabled) {
    mainWindow.hide();
    updateTrayMenu();
  } else {
    mainWindow.minimize();
  }
});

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
    applyWindowShape();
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

app.on('before-quit', () => {
  isQuitting = true;
});

app.whenReady().then(() => {
  if (process.platform === 'darwin' && app.dock) {
    app.dock.setIcon(path.join(__dirname, '..', 'app', 'icon.png'));
  }
  createWindow();

  screen.on('display-metrics-changed', () => {
    if (currentSizeMode === 'micro') applyWindowShape();
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    } else {
      showMainWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin' && !systemTrayEnabled) app.quit();
});
