const { app, BrowserWindow, session } = require('electron');
const path = require('node:path');
const { createWindowOptions, secureSession, secureWebContents } = require('./security.cjs');

function createWindow() {
  const window = new BrowserWindow(createWindowOptions());
  secureWebContents(window.webContents);
  window.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
}

app.whenReady().then(() => {
  secureSession(session.defaultSession);
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
