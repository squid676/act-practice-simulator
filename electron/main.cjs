// Electron main process for the Test Day Practice Simulator.
// Loads the built renderer (dist/index.html) and provides durable JSON storage
// in the user's Application Support folder, in addition to the renderer's localStorage.
const { app, BrowserWindow, ipcMain, Menu, shell } = require('electron');
const path = require('path');
const fs = require('fs');

const DATA_FILE = () => path.join(app.getPath('userData'), 'practice-data.json');

function readData() {
  for (const f of [DATA_FILE(), DATA_FILE() + '.bak']) {
    try {
      const txt = fs.readFileSync(f, 'utf8');
      JSON.parse(txt); // validate
      return txt;
    } catch (_) { /* try next */ }
  }
  return null;
}

function writeData(json) {
  const file = DATA_FILE();
  const tmp = file + '.tmp';
  try {
    JSON.parse(json); // never write corrupt data
    fs.mkdirSync(path.dirname(file), { recursive: true });
    if (fs.existsSync(file)) fs.copyFileSync(file, file + '.bak');
    fs.writeFileSync(tmp, json, 'utf8');
    fs.renameSync(tmp, file);
    return true;
  } catch (e) {
    console.error('save failed', e);
    return false;
  }
}

ipcMain.on('store:load', (event) => { event.returnValue = readData(); });
ipcMain.on('store:save-sync', (event, json) => { event.returnValue = writeData(json); });
ipcMain.handle('store:save', (_e, json) => writeData(json));
ipcMain.handle('store:path', () => DATA_FILE());
ipcMain.handle('store:reveal', () => { shell.showItemInFolder(DATA_FILE()); return true; });

function createWindow() {
  const win = new BrowserWindow({
    width: 1470,
    height: 826,
    minWidth: 1180,
    minHeight: 700,
    title: 'Test Day Practice Simulator',
    backgroundColor: '#F4F4F4',
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false, // the real testing software has no spell check in the essay box
    },
  });
  win.once('ready-to-show', () => win.show());
  win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  // Keep external links out of the app window.
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });
}

const template = [
  ...(process.platform === 'darwin' ? [{ role: 'appMenu' }] : []),
  { role: 'editMenu' },
  {
    label: 'View',
    submenu: [
      { role: 'reload' },
      { type: 'separator' },
      { role: 'togglefullscreen' },
      { type: 'separator' },
      { role: 'toggleDevTools' },
    ],
  },
  { role: 'windowMenu' },
];

app.whenReady().then(() => {
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
