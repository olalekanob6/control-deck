import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import test from 'node:test';
import { _electron as electron } from 'playwright-core';

test('Linux package loads locally, rejects renderer requests and quits on window close', { timeout: 30000 }, async (t) => {
  const profile = await mkdtemp(join(tmpdir(), 'control-deck-'));
  t.after(() => rm(profile, { recursive: true, force: true }));
  const app = await electron.launch({
    executablePath: resolve('release/linux-unpacked/control-deck'),
    args: [`--user-data-dir=${profile}`],
    chromiumSandbox: true,
    timeout: 10000,
  });
  const child = app.process();
  try {
    const page = await app.firstWindow({ timeout: 5000 });
    page.setDefaultTimeout(5000);
    await page.getByRole('heading', { name: 'Your devices' }).waitFor();
    assert.match(page.url(), /^file:.*\/resources\/app\.asar\/dist\/index\.html$/);
    const initialUrl = page.url();
    assert.equal(await page.evaluate(() => typeof window.require), 'undefined');
    assert.equal(await page.evaluate(() => typeof window.process), 'undefined');
    assert.equal(await page.evaluate(() => Notification.requestPermission()), 'denied');

    // Replace the real handler before clicking. No host USB strings are read by this test.
    await app.evaluate(({ ipcMain }) => {
      ipcMain.removeHandler('control-deck:apply');
      ipcMain.handle('control-deck:apply', (_, input) =>
        input.kind === 'dpi' && input.value === 1600 ? {status:'cancelled'} : {error:'invalid'});
      ipcMain.removeHandler('control-deck:usb-names');
      ipcMain.removeHandler('control-deck:dpi');
      ipcMain.removeHandler('control-deck:keyboard');
      ipcMain.handle('control-deck:keyboard', () => ({
        firmware: 'v1.1.1 2025-12-11-11:28:56', codes: Array.from({length: 408}, (_, i) => i),
      }));
      ipcMain.handle('control-deck:dpi', () => ({dpi: 1350}));
      const common = {
        deviceRelease: '0100', usbVersion: '2.00', configuration: 1,
        interfaces: [{ number: 0, classCode: '03', subclass: '01', protocol: '00' }],
      };
      ipcMain.handle('control-deck:usb-names', () => ({ devices: [
        { ...common, model: 'keyboard', usbId: '3434:0531', deviceRelease: '0111', firmwareMatch: '1.1.1',
          interfaces: [0,1,2].map(number => ({ number, classCode: '03', subclass: number ? '00' : '01',
            protocol: number ? '00' : '01', access: number === 1 ? 'available' : 'denied' })) },
        { ...common, model: 'mouse', usbId: '046d:c08b', canReadDpi: true },
      ], partial: false }));
    });
    assert.deepEqual(await page.evaluate(() => window.controlDeck.search()), { error: true });
    await page.getByRole('button', { name: 'Buscar' }).click();
    await page.getByText('3434:0531').waitFor();
    await page.getByText('046d:c08b').waitFor();
    assert.deepEqual(await page.evaluate(() => window.controlDeck.readDpi()), { error: true });
    assert.deepEqual(await page.evaluate(() => window.controlDeck.readKeyboard()), { error: true });
    await page.getByRole('button', { name: 'Verify firmware & read keymap' }).click();
    await page.getByText(/Firmware verified · v1.1.1/).waitFor();
    await page.getByLabel('Physical key').selectOption('Ñ');
    await page.getByText('0x003D').waitFor();
    assert.equal(await page.evaluate(() => localStorage.length), 0);
    await page.getByRole('button', {name:'Read mouse DPI'}).click();
    await page.getByText(/Mouse sensor · 1350 DPI/).waitFor();

    await page.getByRole('button', { name: /Select example profile: Logitech/ }).click();
    for (const name of ['Top view', 'Thumb side']) {
      await page.getByRole('button', { name, exact: true }).click();
      const resolution = await page.locator('.ms-map image').evaluate(async el => {
        const image = new Image();
        image.src = el.getAttribute('href');
        await image.decode();
        return [image.naturalWidth, image.naturalHeight];
      });
      assert.deepEqual(resolution, [1800, 1260]);
    }
    await page.getByLabel('Preview DPI').fill('1600');
    assert.deepEqual(await page.evaluate(() => window.controlDeck.apply({kind:'dpi', value:1600})), {error:true});
    await page.getByRole('button', { name: 'Review DPI' }).click();
    await page.getByText(/Cancelled/).waitFor();
    await page.getByRole('button', { name: 'Save mouse settings' }).click();
    await page.reload();
    await page.getByText('1600 DPI', { exact: false }).first().waitFor();
    assert.equal(await page.getByText(/USB snapshot/).count(), 0);
    assert.equal(await page.getByLabel('Physical key').count(), 0);
    assert.deepEqual(await page.evaluate(() => window.controlDeck.search()), { error: true });
    const policy = await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content', { timeout: 1000 });
    assert.match(policy, /connect-src 'none'/);

    // Observe real Electron events after the app has installed its handlers.
    const probes = await app.evaluateHandle(({ BrowserWindow }) => {
      const [win] = BrowserWindow.getAllWindows();
      const contents = win.webContents;
      const observe = (target, name) => new Promise(resolve => {
        target.once(name, event => resolve(event.defaultPrevented));
      });
      return {
        navigation: observe(contents, 'will-frame-navigate'),
        download: observe(contents.session, 'will-download'),
      };
    });
    const target = 'http://127.0.0.1:1/';
    assert.equal(await page.evaluate(url => window.open(url) === null, target), true);
    await page.evaluate(() => {
      const link = document.createElement('a');
      link.download = 'blocked.txt';
      link.href = 'data:text/plain,blocked';
      link.click();
    });
    assert.equal(await probes.evaluate(p => p.download), true);
    await page.evaluate(url => { location.href = url; }, target);
    assert.equal(await probes.evaluate(p => p.navigation), true);
    assert.equal(page.url(), initialUrl);
    assert.equal(app.windows().length, 1);
    const exit = once(child, 'exit');
    await page.close();
    assert.deepEqual(await exit, [0, null]);
  } finally {
    if (child.exitCode === null && child.signalCode === null) await app.close();
  }
});
