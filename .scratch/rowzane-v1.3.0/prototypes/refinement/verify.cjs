// From disk, using either compare.html or an exported file supplied as the first argument.
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

async function check(browser) {
  const page = await browser.newPage({
    viewport: { width: 1140, height: 880 },
  });
  page.setDefaultTimeout(4200);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('requestfailed', req => errors.push(req.url().slice(0, 110)));
  page.on('request', req => {
    if (/^https?:/.test(req.url()))
      errors.push('External dependency ' + req.url());
  });
  await page.addInitScript(() => {
    window.plays = 0;
    window.Audio = class extends Audio {
      constructor(...args) {
        super(...args);
        this.onplay = () => window.plays++;
      }
    };
  });
  await page.goto(
    pathToFileURL(process.argv[2] || path.join(__dirname, '../compare.html'))
      .href,
  );
  const child = page.frameLocator('#phone');
  const elem = id => child.locator('#' + id);
  const state = () =>
    child.locator('body').evaluate(() => window.rowzane.state());
  const view = async version => {
    await page.click('#versions [value=' + version + ']');
    await child.locator('body[data-version=' + version + ']').waitFor();
  };
  const seek = async time => {
    await page.locator('#timeline').fill(String(time));
    await elem('slit').evaluate(
      (_, elapsed) =>
        new Promise((resolve, reject) => {
          let tries = 0;
          const poll = () =>
            Math.abs(3600 - window.rowzane.state().remaining - elapsed) <= 1
              ? resolve()
              : ++tries > 50
              ? reject(Error('Seek failed'))
              : setTimeout(poll, 20);
          poll();
        }),
      time,
    );
  };
  const waitMode = mode =>
    child.locator('body[data-state=' + mode + ']').waitFor();
  const box = id => elem(id).boundingBox();
  const light = async name => {
    await child.locator('body[data-light=' + name + ']').waitFor();
  };
  const toggleLight = async name => {
    await page.keyboard.press('f');
    await light(name);
    // Let the frame paint after the presentation change.
    await child
      .locator('body')
      .evaluate(
        () =>
          new Promise(resolve =>
            requestAnimationFrame(() => requestAnimationFrame(resolve)),
          ),
      );
  };
  const lightPixels = () => elem('slit').evaluate(canvas => canvas.toDataURL());
  const watchPeak = () =>
    child.locator('body').evaluate(() => {
      window.__peakEdges = new Promise(resolve => {
        const onEvent = ({ detail }) => {
          if (detail.event !== 'complete') return;
          window.removeEventListener('rowzane', onEvent);
          const start = performance.now();
          const sample = () => {
            if (performance.now() - start < 320) {
              requestAnimationFrame(sample);
              return;
            }
            const canvas = document.getElementById('slit');
            const ctx = canvas.getContext('2d');
            const edge = y => {
              const pixels = ctx.getImageData(0, y, canvas.width, 1).data;
              let max = 0;
              for (let i = 3; i < pixels.length; i += 4)
                max = Math.max(max, pixels[i]);
              return max;
            };
            resolve([edge(0), edge(canvas.height - 1)]);
          };
          requestAnimationFrame(sample);
        };
        window.addEventListener('rowzane', onEvent);
      });
    });
  const visibleInk = async () => {
    const ok = await elem('digits').evaluate(el =>
      [...el.querySelectorAll('.glyph,.colon')].every(g => {
        const s = getComputedStyle(g);
        return (
          g.offsetWidth &&
          (s.color !== 'rgba(0, 0, 0, 0)' || s.backgroundImage !== 'none')
        );
      }),
    );
    assert(ok, 'Invisible glyphs');
  };
  await waitMode('paused');
  assert.equal((await state()).progress, 0.75);
  await seek(0);
  await waitMode('idle');
  assert.equal((await state()).chime, 'santur');
  assert.equal((await state()).dust, false);
  await visibleInk();
  await elem('action').click();
  await waitMode('running');
  await page.check('#freeze');
  await seek(1800);
  const before = await state();
  assert.equal(before.speed, 0);
  assert.equal(before.mode, 'running');
  assert.equal(before.progress, 0.5);
  await view('refined');
  await light('lens');
  await toggleLight('veil');
  await toggleLight('glow');
  const glowPixels = await lightPixels();
  await toggleLight('lens');
  const lensPixels = await lightPixels();
  await toggleLight('veil');
  assert.equal(new Set([glowPixels, lensPixels, await lightPixels()]).size, 3);
  await toggleLight('glow');
  assert((await lightPixels()) === glowPixels, 'Frozen Glow changed');
  await toggleLight('lens');
  assert.deepEqual(await state(), before);
  for (const name of ['classic', 'refined']) {
    await view(name);
    const slit = await child.locator('.aperture').boundingBox();
    const digits = await box('digits');
    assert(
      name === 'refined'
        ? slit.y >= digits.y + digits.height
        : digits.y >= slit.y + slit.height,
    );
    await visibleInk();
    assert.equal(await elem('slit').getAttribute('aria-valuenow'), '50');
  }
  await page.waitForTimeout(1100);
  assert.deepEqual(await state(), before);
  await elem('action').click();
  await waitMode('paused');
  await elem('add').click();
  assert.equal((await state()).remaining, 2100);
  await elem('subtract').click();
  assert.equal((await state()).remaining, 1800);
  await page.check('#reduced');
  await elem('subtract').click();
  assert.equal(await child.locator('.glyph').count(), 4);
  await page.uncheck('#reduced');
  await page.uncheck('#freeze');
  await elem('action').click();
  await seek(3000);
  await child.locator('.glyph').nth(4).waitFor({ state: 'attached' });
  assert(
    (await child.locator('.glyph').count()) > 4,
    'No rolling digits at 10:00 → 09:59',
  );
  await view('classic');
  assert.equal(await child.locator('.glyph').count(), 4);
  await view('refined');
  await page.click('#jump');
  await watchPeak();
  await page.waitForTimeout(2200);
  await elem('add').click();
  assert((await state()).remaining > 300);
  assert.equal(await page.evaluate(() => window.plays), 0);
  await page.click('#jump');
  await waitMode('running');
  const finish = await elem('slit').evaluate(async canvas => {
    const context = canvas.getContext('2d');
    const anchors = () =>
      ['#hint', '.aperture', '.reset-slot', '#proof'].map(
        selector =>
          document.querySelector(selector).getBoundingClientRect().top,
      );
    const before = anchors();
    const light = {};
    // Sample the halo above the core, including the first completed frame.
    const deadline = performance.now() + 6500;
    while (performance.now() < deadline) {
      const state = window.rowzane.state();
      const key = state.mode === 'completed' ? 'done' : state.remaining;
      const pixels = context.getImageData(0, 100, canvas.width, 34).data;
      let sum = 0;
      for (let i = 3; i < pixels.length; i += 4) sum += pixels[i];
      if (key === 'done') {
        light.done = sum;
        return { before, after: anchors(), light };
      }
      if (key) light[key] = sum;
      await new Promise(resolve => setTimeout(resolve, 65));
    }
    throw Error('Lens finish timed out');
  });
  const levels = [4, 3, 2, 1, 'done'].map(key => finish.light[key]);
  assert(
    levels.every((value, i) => !i || value >= levels[i - 1] * 0.995) &&
      levels[3] > levels[0],
    JSON.stringify(finish),
  );
  await child.locator('body[data-state=completed]').waitFor({ timeout: 6500 });
  assert.deepEqual(finish.after, finish.before, 'Layout shifted at completion');
  const lensEdges = await child
    .locator('body')
    .evaluate(() => window.__peakEdges);
  assert(
    lensEdges.every(alpha => alpha <= 3),
    'Lens peak canvas cutoff: ' + lensEdges,
  );
  await page.waitForFunction(() => window.plays >= 1);
  assert.equal(await page.evaluate(() => window.plays), 1);
  assert(!(await elem('digits').isVisible()));
  await view('classic');
  assert(await elem('digits').isVisible());
  await view('refined');
  assert.equal(await page.evaluate(() => window.plays), 1);
  await toggleLight('veil');
  await seek(3599);
  await watchPeak();
  await elem('action').click();
  await child.locator('body[data-state=completed]').waitFor({ timeout: 6500 });
  const veilEdges = await child
    .locator('body')
    .evaluate(() => window.__peakEdges);
  assert(
    veilEdges.every(alpha => alpha <= 3),
    'Veil peak canvas cutoff: ' + veilEdges,
  );
  await seek(1800);
  await toggleLight('glow');
  await seek(3600);
  const settled = await lightPixels();
  await page.waitForTimeout(400);
  assert(settled === (await lightPixels()), 'Seeking replayed the bloom');
  await elem('reset').click();
  await child.locator('#sheet button').last().click();
  await waitMode('idle');
  await page.click('#rates [value="60"]');
  await child.locator('body').evaluate(
    () =>
      new Promise((resolve, reject) => {
        if (window.rowzane.state().speed === 60) return resolve();
        window.addEventListener('rowzane', () => resolve(), { once: true });
        setTimeout(() => reject(Error('Rate change timed out')), 1500);
      }),
  );
  assert.equal((await state()).speed, 60);
  await seek(900);
  await page.keyboard.press('h');
  await page.locator('aside').waitFor({ state: 'hidden' });
  await page.keyboard.press('h');
  await page.locator('aside').waitFor();
  for (const [width, height] of [
    [320, 568],
    [360, 640],
    [390, 844],
    [430, 932],
  ]) {
    await page.setViewportSize({ width, height });
    for (const name of ['classic', 'refined']) {
      await view(name);
      await visibleInk();
      const size = await child
        .locator('body')
        .evaluate(() => [
          document.documentElement.scrollWidth - innerWidth,
          document.documentElement.scrollHeight - innerHeight,
        ]);
      assert.deepEqual(size, [0, 0], name + ' overflow at ' + width);
    }
  }
  await page.click('#tools');
  await page.click('#clean');
  await child.locator('#hint').dblclick();
  await page.locator('#tools').waitFor();
  assert.deepEqual(errors, []);
  console.log(
    'Passed offline comparison, frozen lighting, bloom edges, rollover digits, adjustments, interruption, completion, undo, compact layouts and hidden controls.',
  );
}
(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    await check(browser);
  } finally {
    await browser.close();
  }
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
