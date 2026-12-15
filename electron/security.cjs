function createWindowOptions() {
  return {
    width: 1280,
    height: 800,
    webPreferences: {
      ...(process.platform === 'linux' && { preload: require('node:path').join(__dirname, 'preload.cjs') }),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webviewTag: false,
    },
  };
}

function secureSession(session) {
  session.setPermissionCheckHandler(() => false);
  session.setPermissionRequestHandler((_contents, _permission, callback) => callback(false));
  session.setDevicePermissionHandler(() => false);
  session.on('will-download', event => event.preventDefault());
}

function secureWebContents(contents) {
  contents.setWindowOpenHandler(() => ({ action: 'deny' }));
  for (const event of ['will-navigate', 'will-frame-navigate', 'will-redirect', 'will-attach-webview']) {
    contents.on(event, e => e.preventDefault());
  }
}

module.exports = { createWindowOptions, secureSession, secureWebContents };
