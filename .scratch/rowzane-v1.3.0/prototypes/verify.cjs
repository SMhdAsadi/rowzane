const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');
const path = require('node:path');

const variants = ['crack', 'filament', 'horizon'];
const chimes = ['bronze', 'santur', 'dawn'];
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({
    viewport: { width: 1200, height: 900 },
  });
  page.setDefaultTimeout(3500);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', entry => {
    if (entry.type() === 'error') errors.push(entry.text());
  });
  page.on('requestfailed', request =>
    errors.push(request.failure()?.errorText + ' ' + request.url()),
  );
  await page.addInitScript(() => {
    window.audioEvents = [];
    const OriginalAudio = window.Audio;
    window.Audio = class extends OriginalAudio {
      constructor(...args) {
        super(...args);
        for (const type of ['playing', 'timeupdate', 'ended', 'error']) {
          this.addEventListener(type, () =>
            window.audioEvents.push({
              type,
              src: this.currentSrc,
              time: this.currentTime,
              muted: this.muted,
              volume: this.volume,
            }),
          );
        }
      }
    };
  });
  const url = pathToFileURL(path.join(__dirname, 'index.html'));
  const phone = page.frameLocator('#phone');
  const button = id => phone.locator('#' + id);
  const state = () =>
    phone.locator('body').evaluate(() => window.rowzane.state());
  async function waitFor(check) {
    for (let i = 0; i < 100; i++) {
      if (await check()) return;
      await page.waitForTimeout(35);
    }
    throw Error('Timed out waiting for expected state');
  }
  const mode = expected =>
    waitFor(async () => (await state()).mode === expected);
  async function switchTo(name) {
    await page.locator('#studies button[value="' + name + '"]').click();
    await waitFor(() =>
      phone
        .locator('body')
        .evaluate(
          (element, expected) =>
            location.pathname.includes('/' + expected + '/') &&
            !!window.rowzane,
          name,
        )
        .catch(() => false),
    );
  }
  async function seek(elapsed) {
    await page.locator('#timeline').fill(String(elapsed));
    await waitFor(
      async () => Math.abs(3600 - (await state()).remaining - elapsed) <= 1,
    );
  }
  async function countAudio(chime) {
    return page.evaluate(
      name =>
        window.audioEvents.filter(
          event =>
            event.src.endsWith('/' + name + '.wav') &&
            event.type === 'playing' &&
            !event.muted &&
            event.volume > 0,
        ).length,
      chime,
    );
  }
  async function advancingAudio(chime) {
    await waitFor(() =>
      page.evaluate(
        name =>
          window.audioEvents.some(
            event =>
              event.src.endsWith('/' + name + '.wav') &&
              event.type === 'timeupdate' &&
              event.time > 0.1,
          ),
        chime,
      ),
    );
  }
  async function verifyInteraction(variant, chime) {
    await switchTo(variant);
    await page.locator('#reset').click();
    await mode('idle');
    assert.equal((await state()).remaining, 3600);
    await button('action').click();
    await mode('running');
    assert(await button('add').isDisabled());
    await button('subtract').click();
    await waitFor(async () => (await state()).remaining <= 3300);
    await button('add').click();
    await waitFor(async () => (await state()).remaining > 3595);
    await button('action').click();
    await mode('paused');
    await seek(3539);
    await button('subtract').click();
    await waitFor(async () => (await state()).remaining === 60);
    assert(await button('subtract').isDisabled());
    await button('reset').click();
    await button('sheet').locator('button').last().click();
    await mode('idle');
    await seek(1800);
    await mode('paused');
    await page.locator('#speeds button[value="10"]').click();
    await waitFor(async () => (await state()).speed === 10);
    await button('action').click();
    await waitFor(async () => (await state()).remaining <= 1795);
    await page.locator('#speeds button[value="60"]').click();
    await waitFor(async () => (await state()).speed === 60);
    let before = (await state()).remaining;
    await waitFor(async () => (await state()).remaining <= before - 15);
    await page.locator('#reduced').check();
    await page.locator('#dust').uncheck();
    await waitFor(async () => (await state()).reduced && !(await state()).dust);
    await page.locator('#reduced').uncheck();
    await page.locator('#dust').check();
    await waitFor(async () => !(await state()).reduced && (await state()).dust);
    await seek(3600);
    await mode('completed');
    await button('reset').click();
    await button('sheet').locator('button').last().click();
    await mode('idle');
    await page.locator('#chime').selectOption(chime);
    const earlier = await countAudio(chime);
    await page.locator('#play').click();
    await waitFor(async () => (await countAudio(chime)) === earlier + 1);
    await advancingAudio(chime);
    await page.locator('#play').click();
    await page.locator('#jump').click();
    await waitFor(
      async () =>
        (await state()).remaining <= 5 && (await state()).mode === 'running',
    );
    await button('completed').waitFor({ timeout: 7000 });
    await mode('completed');
    await waitFor(async () => (await countAudio(chime)) === earlier + 2);
    await page.waitForTimeout(300);
    assert.equal(await countAudio(chime), earlier + 2);
    console.log(
      variant +
        ': timer, adjustments, settings, undo, jump and ' +
        chime +
        ' audition/completion passed',
    );
  }
  try {
    await page.goto(url.href);
    await mode('idle');
    await seek(900);
    await button('action').click();
    await mode('running');
    for (const variant of ['filament', 'horizon', 'crack']) {
      const before = (await state()).remaining;
      await switchTo(variant);
      await mode('running');
      const after = (await state()).remaining;
      assert(
        after <= before && after > before - 4,
        'Progress preserved across switch to ' + variant,
      );
    }
    console.log('Running progress preserved across all three scene switches');
    const results = [];
    for (let i = 0; i < variants.length; i++) {
      try {
        await verifyInteraction(variants[i], chimes[i]);
      } catch (error) {
        results.push(variants[i] + ': ' + error.stack);
        console.error(results.at(-1));
      }
    }
    for (const error of errors) console.error('Browser error:', error);
    if (errors.length || results.length) process.exitCode = 1;
    else console.log('Zero browser errors');
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
