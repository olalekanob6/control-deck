import assert from 'node:assert/strict';
import test from 'node:test';
import { chromium } from 'playwright-core';
import { preview } from 'vite';

test('production UI in Chromium', async (t) => {
  const server = await preview({ preview: { host: '127.0.0.1', port: 0 } });
  t.after(() => server.close());
  const browser = await chromium.launch({ chromiumSandbox: true });
  t.after(() => browser.close());
  t.diagnostic(`Chromium ${browser.version()}`);
  const page = await browser.newPage();
  page.setDefaultTimeout(4000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const button = name => page.getByRole('button', { name });
  const press = key => page.keyboard.press(key);
  const focused = locator => locator.evaluate(el => el === document.activeElement && el.matches(':focus-visible'));
  const checkLayout = async () => {
    assert.equal(await page.getByRole('main').count(), 1);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
  };

  for (const width of [320, 375, 480, 620, 760, 820, 1024, 1280]) {
    await t.test(`layout and navigation at ${width}px`, async () => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(server.resolvedUrls.local[0]);
      await page.evaluate(() => localStorage.clear());
      await page.reload();
      const device = button(/Select example profile: Keychron C3 Pro 8K/);
      await device.waitFor();
      await checkLayout();
      for (let i = 0; i < 7; i++) await press('Tab');
      assert.ok(await focused(device));
      await press('Enter');
      const keyboard = page.getByRole('group', { name: /Spanish ISO keyboard/ });
      await keyboard.waitFor();
      await checkLayout();
      const positions = await keyboard.getByRole('button').evaluateAll(keys =>
        keys.map(key => key.getBoundingClientRect().toJSON()));
      assert.equal(positions.length, 88);
      const topRow = positions.slice(0, 16);
      assert.ok(topRow.every((key, index) => !index || key.x > topRow[index - 1].x), 'function row order');
      assert.ok((await button('Intro').boundingBox()).height > 2 * positions[0].height, 'two-row Intro');
      if (width >= 1280) assert.ok(await keyboard.evaluate(el => el.scrollWidth <= el.clientWidth));
      await button('Intro').focus();
      await press('Tab');
      assert.ok(await focused(button('Del')));
      if (width <= 620) assert.ok(await keyboard.evaluate(el => el.scrollLeft > 0));
      assert.equal(await page.evaluate(() => scrollX), 0);
      await press('Space');
      assert.equal(await button('Del').getAttribute('aria-pressed'), 'true');
      await button(/All example profiles/).click();
      await button(/Select example profile: Logitech G502 HERO/).click();
      for (let i = 1; i <= 11; i++) {
        const pin = page.locator(`[data-pin="${i}"] .ms-pin`);
        await pin.scrollIntoViewIfNeeded();
        const point = await pin.boundingBox();
        await page.mouse.click(point.x + point.width / 2, point.y + point.height / 2);
        assert.equal(await button(new RegExp(`^Button ${i},`)).getAttribute('aria-pressed'), 'true');
      }
      await button('Thumb side').click();
      for (const i of [4, 5, 6, 7, 8]) {
        await page.locator(`[data-pin="${i}"] .ms-pin`).click();
        assert.equal(await button(new RegExp(`^Button ${i},`)).getAttribute('aria-pressed'), 'true');
      }
      await checkLayout();
      await button('Top view').click();
      assert.equal(await button(/^Button 8,/).getAttribute('aria-pressed'), 'true');
      await button('Button 4, Back').click();
      await page.getByLabel('Button action').selectOption('Copy');
      await button('Button 4, Copy').waitFor();
      await button('2400 DPI').click();
      await button('Increase DPI').click();
      assert.equal(await page.getByLabel('Preview DPI').inputValue(), '2450');
      await button('Mint').click();
      await checkLayout();
      await button('Save mouse settings').click();
      await button(/^Profiles$/).click();
      await checkLayout();
      assert.ok(await page.locator('.ws-profile-card').evaluateAll(cards =>
        cards.every(card => card.offsetWidth <= card.parentElement.clientWidth)));
      assert.ok(await page.getByRole('heading', { name: 'Workspace profiles' }).evaluate(el => el === document.activeElement));
      await button(/Create profile/).click();
      await button(/New macro/).click();
      await checkLayout();
    });
  }

  await t.test('discard dialog, storage failure, retry and reload', async () => {
    await page.goto(server.resolvedUrls.local[0]);
    await button('Macros').click();
    await press('Tab');
    assert.ok(await focused(button(/New macro/)));
    await press('Enter');
    const name = page.getByLabel('Macro name');
    await name.fill('Daily review');
    await page.getByLabel(/Steps/).fill('Check notes');
    await button('Devices').click();
    const keep = button('Keep editing');
    await keep.waitFor();
    assert.ok(await keep.evaluate(el => document.activeElement === el));
    await press('Tab');
    assert.ok(await focused(button('Discard changes')));
    await press('Shift+Tab');
    assert.ok(await focused(keep));
    await press('Escape');
    await page.getByRole('dialog').waitFor({ state: 'hidden' });
    assert.equal(await name.inputValue(), 'Daily review');
    await page.evaluate(() => {
      window.restoreStorage = Storage.prototype.setItem;
      Storage.prototype.setItem = () => { throw new DOMException('Full', 'QuotaExceededError'); };
    });
    await button(/Save macro/).click();
    assert.match(await page.getByRole('status').innerText(), /could not be saved/i);
    assert.equal(await name.inputValue(), 'Daily review');
    await page.evaluate(() => { Storage.prototype.setItem = window.restoreStorage; });
    await button(/Save macro/).click();
    await page.reload();
    await button('Macros').click();
    await page.getByRole('heading', { name: 'Daily review' }).waitFor();
    await button(/✎ Edit/).click();
    await name.fill('Replacement');
    await button('Cancel').click();
    await button('Discard changes').click();
    await page.getByRole('heading', { name: 'Daily review' }).waitFor();
  });
  assert.deepEqual(errors, []);
});
