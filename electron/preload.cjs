const { contextBridge, ipcRenderer } = require('electron');

if (process.isMainFrame && process.platform === 'linux') {
  // A single trusted click grants one synchronous invocation of its own operation.
  let click;
  window.addEventListener('click', event => {
    click = event.isTrusted ? event : undefined;
  }, true);
  function invoke(selector, channel, ...args) {
    if (!click?.eventPhase || !click.target.closest?.(selector)) return Promise.resolve({ error: true });
    click = undefined;
    return ipcRenderer.invoke(channel, ...args);
  }
  contextBridge.exposeInMainWorld('controlDeck', {
    apply: input => {
      if (!['dpi','button','mouseLight','key','keyboardLight','macro','undo'].includes(input?.kind)) {
        return Promise.resolve({ error: 'invalid' });
      }
      return invoke('button#review-' + input.kind, 'control-deck:apply', input);
    },
    search: () => invoke('button#usb-search', 'control-deck:usb-names'),
    readKeyboard: () => invoke('button#read-keyboard', 'control-deck:keyboard'),
    readDpi: () => invoke('button#read-mouse-dpi', 'control-deck:dpi'),
  });
}
