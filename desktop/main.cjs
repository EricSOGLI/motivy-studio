const { app, BrowserWindow, ipcMain, dialog, shell, clipboard, nativeTheme } = require('electron');
const { spawn } = require('child_process');
const http = require('http');
const path = require('path');
const fs = require('fs');

// ── Thème clair par défaut (basculable clair / sombre depuis l'UI) ─────────
nativeTheme.themeSource = 'light';

const API_HOST = '127.0.0.1';
const API_PORT = 8765;
const ROOT_DIR = path.resolve(__dirname, '..');
const PYTHON_DIR = path.join(ROOT_DIR, 'python');

let apiProcess = null;
let mainWindow = null;

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  });
}

function checkHealth() {
  return new Promise((resolve) => {
    const req = http.get(`http://${API_HOST}:${API_PORT}/health`, { timeout: 1000 }, (res) => {
      res.resume();
      resolve(res.statusCode === 200);
    });
    req.on('error', () => resolve(false));
    req.on('timeout', () => {
      req.destroy();
      resolve(false);
    });
  });
}

async function ensurePythonBackend() {
  if (await checkHealth()) return;

  apiProcess = spawn(process.env.MOTIVY_PYTHON || 'py', ['-m', 'uvicorn', 'motivy_local.server:app', '--host', API_HOST, '--port', String(API_PORT)], {
    cwd: PYTHON_DIR,
    stdio: 'ignore',
    windowsHide: true,
  });

  for (let i = 0; i < 40; i++) {
    if (await checkHealth()) return;
    await new Promise((r) => setTimeout(r, 250));
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1320,
    height: 860,
    minWidth: 1020,
    minHeight: 680,
    show: true,
    backgroundColor: '#f5f1ea',
    title: 'Motivy Studio',
    icon: path.join(__dirname, 'icon.ico'),
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    mainWindow.focus();
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  // La fenêtre reste sur l'interface locale : aucune navigation ni nouvelle fenêtre vers une autre page.
  mainWindow.webContents.on('will-navigate', (ev) => ev.preventDefault());
  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
}

ipcMain.handle('motivy:api-token', async () => {
  try {
    return fs.readFileSync(path.join(require('os').homedir(), '.motivy', 'api_token'), 'utf8').trim();
  } catch {
    return '';
  }
});

ipcMain.handle('motivy:pick-videos', async () => {
  const res = await dialog.showOpenDialog(mainWindow, {
    title: 'Choisir les vidéos filmées',
    properties: ['openFile', 'multiSelections'],
    filters: [
      { name: 'Vidéos', extensions: ['mp4', 'mov', 'mkv', 'webm', 'avi'] },
      { name: 'Tous les fichiers', extensions: ['*'] },
    ],
  });
  return res.canceled ? [] : res.filePaths;
});

ipcMain.handle('motivy:pick-images', async () => {
  const res = await dialog.showOpenDialog(mainWindow, {
    title: 'Choisir les photos',
    properties: ['openFile', 'multiSelections'],
    filters: [{ name: 'Images', extensions: ['jpg', 'jpeg', 'png', 'webp'] }],
  });
  return res.canceled ? [] : res.filePaths;
});

ipcMain.handle('motivy:pick-audio', async () => {
  const res = await dialog.showOpenDialog(mainWindow, {
    title: 'Choisir un fichier audio',
    properties: ['openFile'],
    filters: [{ name: 'Audio', extensions: ['mp3', 'wav', 'm4a', 'aac', 'ogg'] }],
  });
  return res.canceled ? null : (res.filePaths[0] || null);
});

// Ouvre un dossier ou un média produit par Motivy. Jamais un programme : un contenu piégé ne doit pas pouvoir
// lancer un exécutable via l'application.
const EXTENSIONS_OUVRABLES = new Set(['.mp4', '.mov', '.m4v', '.mkv', '.webm', '.avi', '.jpg', '.jpeg', '.png', '.webp',
  '.gif', '.mp3', '.wav', '.m4a', '.aac', '.ogg', '.json', '.md', '.txt', '.pdf', '.srt']);

function cheminOuvrable(targetPath) {
  if (typeof targetPath !== 'string' || !targetPath) return false;
  try {
    const st = fs.statSync(targetPath);
    return st.isDirectory() || (st.isFile() && EXTENSIONS_OUVRABLES.has(path.extname(targetPath).toLowerCase()));
  } catch {
    return false;
  }
}

ipcMain.handle('motivy:open-path', async (_ev, targetPath) => {
  if (!cheminOuvrable(targetPath)) return false;
  await shell.openPath(targetPath);
  return true;
});

ipcMain.handle('motivy:show-in-folder', async (_ev, targetPath) => {
  if (typeof targetPath !== 'string' || !fs.existsSync(targetPath)) return false;
  shell.showItemInFolder(targetPath);
  return true;
});

ipcMain.handle('motivy:open-external', async (_ev, url) => {
  // seulement des liens https vers GitHub ou le site de Motivy (notes de version, documentation)
  const ok = typeof url === 'string' && /^https:\/\/(github\.com|motivy\.nealix\.org)\//.test(url);
  if (ok) await shell.openExternal(url);
  return ok;
});

ipcMain.handle('motivy:copy-text', async (_ev, text) => {
  clipboard.writeText(String(text || ''));
  return true;
});

ipcMain.handle('motivy:set-theme', async (_ev, theme) => {
  const mode = theme === 'dark' ? 'dark' : 'light';
  nativeTheme.themeSource = mode;
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.setBackgroundColor(mode === 'dark' ? '#1a1816' : '#f5f1ea');
  }
  return mode;
});

app.whenReady().then(() => {
  createWindow();
  ensurePythonBackend();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('before-quit', () => {
  if (apiProcess && !apiProcess.killed) {
    apiProcess.kill();
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
