const { app, BrowserWindow, ipcMain, session, dialog } = require('electron');
const path = require('node:path');
const { createWindowOptions, secureSession, secureWebContents } = require('./security.cjs');

const { pathToFileURL } = require('node:url');
const { createActions } = require('./apply.cjs');
const { readKeyboard } = require('./keychron.cjs');
const { readDpi } = require('./dpi.cjs');
const { createLookupHandler } = require('./lookup.cjs');
const entry = path.join(__dirname, '..', 'dist', 'index.html');
let current;

function createWindow() {
  const window = new BrowserWindow(createWindowOptions());
  secureWebContents(window.webContents);
  current = window.webContents;
  window.on('closed', () => { current = undefined; });
  window.loadFile(entry);
}

app.whenReady().then(() => {
  secureSession(session.defaultSession);
  if (process.platform === 'linux') {
    const url = pathToFileURL(entry).href;
    ipcMain.handle('control-deck:usb-names', createLookupHandler(() => current, url));
    let reading = false;
    const guarded = (read, acceptsInput = false) => createLookupHandler(() => current, url, async input => {
      if (reading) return { error: 'busy' };
      reading = true;
      try { return await (acceptsInput ? read(input) : read()); }
      finally { reading = false; }
    }, acceptsInput);
    const apply = createActions({
      async confirm(detail, macro) {
        const sender = current;
        const parent = sender && BrowserWindow.fromWebContents(sender);
        if (!parent || !parent.isFocused() || sender.getURL() !== url) return false;
        const answer = await dialog.showMessageBox(parent, {
          type: 'warning', title: 'Control Deck',
          message: macro ? 'Run this macro once?' : 'Apply this change to your device?',
          detail, buttons: ['Cancel', macro ? 'Run in 3 seconds' : 'Apply change'],
          defaultId: 0, cancelId: 0, noLink: true,
        });
        return answer.response === 1 && current === sender && !sender.isDestroyed() && sender.getURL() === url;
      },
      canType: () => Boolean(current && !current.isDestroyed() && current.getURL() === url &&
        !BrowserWindow.getFocusedWindow() && process.env.WAYLAND_DISPLAY),
    });
    ipcMain.handle('control-deck:apply', guarded(apply, true));
    ipcMain.handle('control-deck:dpi', guarded(readDpi));
    ipcMain.handle('control-deck:keyboard', guarded(readKeyboard));
  }
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
