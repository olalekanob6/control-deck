const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createWindowOptions, secureSession, secureWebContents } = require('./security.cjs');

test('window is isolated and sandboxed with a dedicated Linux preload', () => {
  const prefs = createWindowOptions().webPreferences;
  assert.equal(prefs.contextIsolation, true);
  assert.equal(prefs.nodeIntegration, false);
  assert.equal(prefs.sandbox, true);
  assert.equal(prefs.webviewTag, false);
  if (process.platform === 'linux') assert.match(prefs.preload, /preload\.cjs$/);
  else assert.equal(prefs.preload, undefined);
});

test('session denies permission checks, requests, devices, and downloads', () => {
  const handlers = {};
  const session = {
    setPermissionCheckHandler: fn => handlers.check = fn,
    setPermissionRequestHandler: fn => handlers.request = fn,
    setDevicePermissionHandler: fn => handlers.device = fn,
    on: (name, fn) => handlers[name] = fn,
  };
  secureSession(session);
  assert.equal(handlers.check(), false);
  assert.equal(handlers.device(), false);
  let permission;
  handlers.request(null, 'media', result => permission = result);
  assert.equal(permission, false);
  let prevented = false;
  handlers['will-download']({ preventDefault: () => prevented = true });
  assert.equal(prevented, true);
});

test('web contents deny navigation, new windows and webview attachment', () => {
  const handlers = {};
  const contents = {
    on: (name, fn) => handlers[name] = fn,
    setWindowOpenHandler: fn => handlers.open = fn,
  };
  secureWebContents(contents);
  assert.deepEqual(handlers.open({ url: 'https://example.com' }), { action: 'deny' });
  // will-navigate only covers the main frame; will-frame-navigate also covers subframes.
  // https://www.electronjs.org/docs/latest/api/web-contents#event-will-frame-navigate
  for (const name of ['will-navigate', 'will-frame-navigate', 'will-redirect', 'will-attach-webview']) {
    assert.equal(typeof handlers[name], 'function', `missing ${name} handler`);
    let prevented = false;
    handlers[name]({ preventDefault: () => prevented = true }, 'https://example.com');
    assert.equal(prevented, true, name);
  }
});
