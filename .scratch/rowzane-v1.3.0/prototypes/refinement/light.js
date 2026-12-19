(() => {
  const canvas = document.getElementById('slit');
  const aperture = canvas.parentElement;
  const ctx = canvas.getContext('2d');
  const spill = document.createElement('canvas');
  const fog = spill.getContext('2d');
  const feather = document.createElement('canvas');
  const accent = '#F2A93B';
  const copper = [217, 104, 33];
  const amber = [242, 169, 59];
  // The Lens field is screen-blended. Start warmer than the accent so
  // overlapping reflections stay orange instead of washing out to yellow.
  const orange = [246, 132, 38];
  const highlight = [255, 193, 111];
  const gold = [255, 207, 116];
  const clamp = value => Math.max(0, Math.min(1, value));
  const ease = value => {
    const t = clamp(value);
    return t * t * (3 - 2 * t);
  };
  const lerp = (a, b, t) => a + (b - a) * t;
  const mix = (a, b, t) => a.map((channel, i) => lerp(channel, b[i], t));
  const tint = (rgb, alpha = 1) =>
    `rgba(${rgb.map(Math.round).join(',')},${clamp(alpha)})`;

  let width, height, left, center, totalWidth, totalHeight, scale;
  let classic;
  let frame = 0;
  let lastDraw = -Infinity;
  let startedAt = -Infinity;
  let breatheAt = -Infinity;
  let completedAt = -Infinity;
  let moveUntil = -Infinity;
  let levelFrom = 0;
  let levelTo = 0;
  let levelAt = -Infinity;
  let levelDuration = 1;

  function size() {
    const bounds = aperture.getBoundingClientRect();
    width = bounds.width;
    height = bounds.height;
    classic = document.body.dataset.version === 'classic';
    left = classic ? 0 : Math.max(0, Math.min(bounds.left, 104));
    const right = classic
      ? 0
      : Math.max(
          0,
          Math.min(document.documentElement.clientWidth - bounds.right, 104),
        );
    const above = classic ? 0 : 138;
    center = above + height / 2;
    totalWidth = width + left + right;
    totalHeight = height + above + (classic ? 0 : 47);
    scale = Math.min(devicePixelRatio || 1, 3);

    const pixelsWide = Math.max(1, Math.round(totalWidth * scale));
    const pixelsHigh = Math.max(1, Math.round(totalHeight * scale));
    if (canvas.width !== pixelsWide) canvas.width = pixelsWide;
    if (canvas.height !== pixelsHigh) canvas.height = pixelsHigh;
    Object.assign(canvas.style, {
      position: 'absolute',
      left: `${-left}px`,
      top: `${-above}px`,
      width: `${totalWidth}px`,
      height: `${totalHeight}px`,
      maxWidth: 'none',
      pointerEvents: 'none',
    });
    if (classic) return;
    // The soft field can be rasterized at CSS resolution. The machined edge
    // stays on the high-resolution canvas.
    const fogWide = Math.max(1, Math.ceil(totalWidth));
    const fogHigh = Math.max(1, Math.ceil(totalHeight));
    if (spill.width !== fogWide) spill.width = fogWide;
    if (spill.height !== fogHigh) spill.height = fogHigh;
    if (feather.width !== fogWide || feather.height !== fogHigh) {
      feather.width = fogWide;
      feather.height = fogHigh;
      prepareFeather();
    }
  }

  function gradient(context, x0, y0, x1, y1, stops) {
    const ramp = context.createLinearGradient(x0, y0, x1, y1);
    for (const [offset, color] of stops) ramp.addColorStop(offset, color);
    return ramp;
  }

  function prepareFeather() {
    const mask = feather.getContext('2d');
    const w = feather.width;
    const h = feather.height;
    const side = Math.min(38, w / 2);
    const clear = '#0000';
    const low = '#00000018';
    const middle = '#00000080';
    const high = '#000000e7';
    // The final three CSS pixels stay fully transparent. The shallow end of
    // the ramp prevents a visible seam even when the completion field is bright.
    mask.fillStyle = gradient(mask, 0, 0, w, 0, [
      [Math.min(3 / w, 0.1), clear],
      [(side * 0.25) / w, low],
      [(side * 0.53) / w, middle],
      [(side * 0.8) / w, high],
      [side / w, '#000'],
      [1 - side / w, '#000'],
      [1 - (side * 0.8) / w, high],
      [1 - (side * 0.53) / w, middle],
      [1 - (side * 0.25) / w, low],
      [1 - Math.min(3 / w, 0.1), clear],
    ]);
    mask.fillRect(0, 0, w, h);
    mask.globalCompositeOperation = 'destination-in';
    mask.fillStyle = gradient(mask, 0, 0, 0, h, [
      [3 / h, clear],
      [8 / h, low],
      [16 / h, middle],
      [24 / h, high],
      [30 / h, '#000'],
      [1 - 44 / h, '#000'],
      [1 - 35 / h, high],
      [1 - 23 / h, middle],
      [1 - 12 / h, low],
      [1 - 3 / h, clear],
    ]);
    mask.fillRect(0, 0, w, h);
  }

  function vertical(y, h, stops) {
    return gradient(ctx, 0, y, 0, y + h, stops);
  }

  function roundedRect(x, y, w, h, radius, fill, stroke) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, {
      x: Math.min(radius, w / 2),
      y: Math.min(radius, h / 2),
    });
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }

  function renderClassic(progress) {
    const lit = width * progress;
    const x = width - lit;
    roundedRect(0, center - 2, width, 4, 2, '#181B22', '#252A34');
    if (lit <= 0) return;
    roundedRect(
      x,
      center - 8,
      lit,
      16,
      8,
      vertical(center - 8, 16, [
        [0, '#F2A93B00'],
        [0.5, 'rgba(242,169,59,.35)'],
        [1, '#F2A93B00'],
      ]),
    );
    roundedRect(x, center - 2, lit, 4, 2, accent);
  }

  function diffuse(from, to, spread, rise, fall, rgb, intensity) {
    const y = center - rise;
    const h = rise + fall;
    const x = from - spread;
    const w = to - from + spread * 2;
    const edge = spread / w;
    const horizon = rise / h;
    fog.clearRect(0, 0, spill.width, spill.height);
    fog.fillStyle = gradient(fog, x, 0, x + w, 0, [
      [0, tint(rgb, 0)],
      [edge * 0.23, tint(rgb, intensity * 0.01)],
      [edge * 0.5, tint(rgb, intensity * 0.15)],
      [edge * 0.73, tint(rgb, intensity * 0.52)],
      [edge, tint(rgb, intensity)],
      [1 - edge, tint(rgb, intensity)],
      [1 - edge * 0.73, tint(rgb, intensity * 0.52)],
      [1 - edge * 0.5, tint(rgb, intensity * 0.15)],
      [1 - edge * 0.23, tint(rgb, intensity * 0.01)],
      [1, tint(rgb, 0)],
    ]);
    fog.fillRect(x, y, w, h);
    fog.globalCompositeOperation = 'destination-in';
    fog.fillStyle = gradient(fog, 0, y, 0, y + h, [
      [0, '#0000'],
      [horizon * 0.22, '#00000004'],
      [horizon * 0.49, '#00000024'],
      [horizon * 0.72, '#0000006b'],
      [horizon * 0.9, '#000000d5'],
      [horizon, '#000'],
      [horizon + (1 - horizon) * 0.17, '#000000cc'],
      [horizon + (1 - horizon) * 0.42, '#00000056'],
      [horizon + (1 - horizon) * 0.75, '#00000009'],
      [1, '#0000'],
    ]);
    fog.fillRect(x, y, w, h);
    fog.globalCompositeOperation = 'source-over';
    ctx.drawImage(spill, 0, 0);
  }

  function flare(x, y, rx, ry, rgb, strength) {
    if (strength <= 0) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(rx, ry);
    const light = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    light.addColorStop(0, tint(rgb, strength));
    light.addColorStop(0.27, tint(rgb, strength * 0.57));
    light.addColorStop(0.57, tint(rgb, strength * 0.16));
    light.addColorStop(0.83, tint(rgb, strength * 0.026));
    light.addColorStop(1, tint(rgb, 0));
    ctx.fillStyle = light;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }

  function recess() {
    const y = center;
    roundedRect(
      left,
      y - 3.5,
      width,
      7.5,
      2.6,
      vertical(y - 3.5, 7.5, [
        [0, '#30343D'],
        [0.14, '#20232B'],
        [0.4, '#101216'],
        [0.64, '#181C22'],
        [0.86, '#2C3039'],
        [1, '#14171D'],
      ]),
    );
    roundedRect(
      left + 0.65,
      y - 2.6,
      width - 1.3,
      5.45,
      2,
      vertical(y - 2.6, 5.45, [
        [0, '#121419'],
        [0.19, '#08090C'],
        [0.58, '#050609'],
        [0.84, '#0D0F14'],
        [1, '#1C2028'],
      ]),
    );
  }

  function incandescent(from, to, color, power, bloom, isLens) {
    if (from >= to || power <= 0) return;
    const y = center;
    const length = to - from;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(left, y - 3.3, width, 7.3, 2.5);
    ctx.clip();
    ctx.globalAlpha = clamp(power);

    // The lit boundary stays straight. Only the surrounding metal picks up
    // a short reflection behind it.
    const reflected = gradient(ctx, from - 8, 0, from + 4, 0, [
      [0, tint(color, 0)],
      [0.31, tint(color, 0.035)],
      [0.65, tint(color, 0.23)],
      [1, tint(color, 0)],
    ]);
    ctx.fillStyle = reflected;
    ctx.fillRect(from - 8, y - 2.8, 12, 1.5);
    ctx.fillRect(from - 8, y + 1.65, 12, 1.35);

    ctx.beginPath();
    ctx.rect(from, y - 5, length, 10);
    ctx.clip();

    // Light glances off the upper and lower chamfers around the fine core.
    ctx.fillStyle = vertical(y - 3.3, 7.3, [
      [0, tint(color, 0.12)],
      [0.16, tint(color, 0.32)],
      [0.28, tint(color, 0.16)],
      [0.59, tint(color, 0)],
      [0.71, tint(color, 0.33)],
      [0.84, tint(color, 0.27)],
      [0.94, tint(color, 0.34)],
      [1, tint(color, 0)],
    ]);
    ctx.fillRect(from, y - 3.3, length, 7.3);

    const pale = isLens
      ? mix(color, highlight, 0.42 + 0.48 * bloom)
      : mix(color, [255, 247, 222], 0.69 + 0.27 * bloom);
    ctx.fillStyle = vertical(y - 1.72, 3.35, [
      [0, tint(color, 0)],
      [0.19, tint(color, 0.84)],
      [0.39, tint(pale)],
      [0.55, tint(mix(pale, isLens ? [255, 219, 174] : [255, 253, 238], 0.34))],
      [0.69, tint(pale)],
      [0.9, tint(color, 0.93)],
      [1, tint(color, 0.18)],
    ]);
    ctx.fillRect(from, y - 1.72, length, 3.35);

    // An amber falloff at both ends keeps the fine edge from reading as
    // a flat, uniformly white rule. The left boundary stays geometrically exact.
    const rim = Math.min(0.31, 22 / length);
    const warmEdge = mix(color, copper, 0.48);
    ctx.fillStyle = gradient(ctx, from, 0, to, 0, [
      [0, tint(warmEdge, 0.54)],
      [rim, tint(color, 0.19)],
      [0.62, tint(color, 0)],
      [1 - rim, tint(color, 0.13)],
      [1, tint(warmEdge, 0.49)],
    ]);
    ctx.fillRect(from, y - 1.4, length, 2.8);
    ctx.restore();
  }

  // Lens concentrates the light at the advancing edge. The lower lip
  // catches a thin reflection while the recess stays dark around the core.
  function lens(from, to, power, spread, progress) {
    const length = to - from;
    const head = from + Math.min(7, length / 3);
    const finish = ease((progress - 0.94) / 0.06);
    diffuse(from, to, 38, 53 * spread, 38, [255, 106, 24], power * 0.28);
    diffuse(from, to, 14, 15, 8, amber, power * 0.53);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    flare(
      head,
      center - 5,
      74 * spread,
      71 * spread,
      orange,
      power * 0.57 * (1 - finish),
    );
    flare(
      (from + to) / 2,
      center - 5,
      length * 0.72,
      68,
      orange,
      power * 0.46 * finish,
    );
    flare(head, center, 31, 16, highlight, power * 0.82 * (1 - finish));
    flare(
      lerp(from, to, 0.38),
      center + 5,
      length * 0.7,
      6,
      orange,
      power * 0.4,
    );
    ctx.restore();
  }

  // Veil casts overlapping soft fans up toward the numerals. Shearing
  // around the slit keeps the base of each reflection attached to the line.
  function veil(from, to, power, spread, progress) {
    const length = to - from;
    const reach = (63 + 64 * progress) * spread;
    diffuse(from, to, 68, reach, 34, [255, 103, 31], power * 0.29);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const [position, radius, tilt, gain] of [
      [0.24, 0.42, 0.32, 0.32],
      [0.52, 0.32, 0.06, 0.19],
      [0.83, 0.28, -0.24, 0.29],
    ]) {
      ctx.save();
      ctx.translate(lerp(from, to, position), center);
      ctx.transform(1, 0, tilt * ease(progress / 0.45), 1, 0, 0);
      flare(
        0,
        -9,
        Math.max(46, 14 + length * radius),
        reach,
        gold,
        power * gain,
      );
      ctx.restore();
    }
    diffuse(from, to, 22, 30, 10, [255, 224, 145], power * 0.52);
    ctx.restore();
  }

  const level = now =>
    lerp(levelFrom, levelTo, ease((now - levelAt) / levelDuration));

  function lighting(state, progress, now) {
    const style = document.body.dataset.light;
    const isLens = style === 'lens';
    const mid = isLens ? orange : amber;
    const temperature =
      progress < 0.52
        ? mix(copper, mid, ease(progress / 0.52))
        : mix(mid, isLens ? amber : gold, ease((progress - 0.52) / 0.48));
    const running = state.mode === 'running';
    const still = state.reduced || state.speed === 0;
    // Use fractional timer time so the halo keeps moving between digit rolls.
    const seconds = running && !still ? (1 - state.progress) * 3600 : Infinity;
    const breath =
      seconds > 4 && running && !still
        ? ease((seconds - 4) / 2) *
          ease((now - breatheAt) / 1500) *
          Math.sin((now - breatheAt) / 1130)
        : 0;
    const started = now - startedAt;
    const ignition = ease((started - 100) / 110);
    const reveal = ease((started - 300) / 720);
    const celebration = now - completedAt;
    const decay =
      completedAt === -Infinity ? 0 : 1 - ease((celebration - 320) / 4880);
    const bloom = ease(celebration / 320) * decay;
    const energy = level(now) * reveal * (1 + 0.075 * breath);
    const spread = 1 + 0.065 * breath;
    const to = left + width;
    const from = to - width * progress;
    const scatter = energy * (0.18 + 0.82 * ease(progress / 0.055));
    const field = scatter * (0.33 + 0.67 * ease(progress / 0.55));
    // Two quick lifts on the last two rolls. Carry the full gain into the
    // live bloom, then let it settle with the same decay as the gold field.
    const lift =
      ease((4 - seconds) / 4) * 0.16 +
      ease((2 - seconds) / 0.12) * 0.06 +
      ease((1 - seconds) / 0.12) * 0.08;
    const bright = 1 + lift + 0.3 * decay;
    const core =
      (state.mode === 'idle' && now < moveUntil ? 1 : level(now)) * reveal;

    if (progress > 0 && scatter > 0) {
      if (style === 'lens') lens(from, to, scatter * bright, spread, progress);
      else if (style === 'veil')
        veil(from, to, scatter * bright, spread, progress);
      else {
        diffuse(
          from,
          to,
          101 * spread,
          139 * spread,
          49,
          mix(temperature, copper, 0.32),
          field * bright * 0.09,
        );
        diffuse(
          from,
          to,
          57 * spread,
          74 * spread,
          31,
          temperature,
          field * bright * 0.17,
        );
        flare(
          lerp(from, to, 0.6),
          center - 19,
          25 + (to - from) * 0.52,
          96 * spread,
          temperature,
          field * bright * 0.15,
        );
        diffuse(
          from,
          to,
          24 * spread,
          28 * spread,
          13,
          mix(temperature, gold, 0.22),
          scatter * bright * 0.39,
        );
        diffuse(
          from,
          to,
          8 * spread,
          11 * spread,
          5,
          temperature,
          scatter * 0.32,
        );
      }
    }
    if (bloom > 0) {
      flare(
        left + width / 2,
        center - 8,
        width * (0.65 + bloom * 0.24),
        122,
        isLens ? orange : gold,
        0.37 * bloom,
      );
      flare(
        left + width / 2,
        center,
        width * 0.51,
        21,
        isLens ? amber : [255, 223, 143],
        0.65 * bloom,
      );
    }

    const spark = running ? ignition * (1 - ease(progress / 0.006)) : 0;
    if (spark > 0) {
      flare(
        to - 1.6,
        center - 3,
        29 + 13 * reveal,
        31,
        temperature,
        spark * 0.24,
      );
      flare(to - 1.6, center, 9, 6, amber, spark * 0.66);
    }
    if (bloom > 0 || spark > 0 || (progress > 0 && scatter > 0)) {
      ctx.globalCompositeOperation = 'destination-in';
      ctx.drawImage(feather, 0, 0, canvas.width / scale, canvas.height / scale);
      ctx.globalCompositeOperation = 'source-over';
    }
    recess();
    incandescent(from, to, temperature, 0.33 + core * 0.67, bloom, isLens);
    if (style === 'lens' && from < to) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = clamp(core);
      ctx.fillStyle = gradient(ctx, from, 0, to, 0, [
        [0, '#ffb45a'],
        [0.23, '#ff861e88'],
        [0.8, '#fe842e22'],
        [1, '#ffa03877'],
      ]);
      ctx.fillRect(from, center + 2.65, to - from, 0.7);
      ctx.fillRect(from, center - 0.75, to - from, 1.5);
      ctx.restore();
    }
    if (spark > 0) {
      flare(
        to - 1.6,
        center,
        2.5,
        1.25,
        isLens ? highlight : [255, 224, 153],
        spark,
      );
    }

    return Math.min(1, field * bright + spark * 0.045 + bloom * 0.24);
  }

  function render(now = performance.now(), state = window.rowzane.state()) {
    if (document.hidden || !width || !height) return;
    lastDraw = now;
    const progress = !classic && now < moveUntil ? state.light : state.progress;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, totalWidth, totalHeight);
    let warmth = 0;
    if (classic) renderClassic(progress);
    else warmth = lighting(state, progress, now);

    document.body.style.setProperty('--warmth', warmth.toFixed(4));
    document.body.style.setProperty('--reach', progress.toFixed(5));
  }

  function animating(state, now) {
    return (
      !state.reduced &&
      state.speed !== 0 &&
      (state.mode === 'running' ||
        now < startedAt + 1020 ||
        now < moveUntil ||
        now < completedAt + 5200 ||
        now < levelAt + levelDuration)
    );
  }

  function schedule(now = performance.now(), state = window.rowzane.state()) {
    if (!frame && !classic && !document.hidden && animating(state, now)) {
      frame = requestAnimationFrame(animate);
    }
  }

  function animate(now) {
    frame = 0;
    const state = window.rowzane.state();
    // Draw the exact endpoint, even if the frame throttle would have skipped it.
    if (now - lastDraw >= 31 || !animating(state, now)) render(now, state);
    schedule(now, state);
  }

  function stop() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  }

  const steadyLevel = { idle: 0, running: 1, paused: 0.7, completed: 0.86 };
  function synchronize(state, now) {
    stop();
    startedAt = completedAt = moveUntil = levelAt = -Infinity;
    breatheAt = now;
    levelFrom = levelTo = steadyLevel[state.mode];
  }

  function update({ detail: state }) {
    const now = performance.now();
    if (
      state.event === 'sync' ||
      state.reduced ||
      state.speed === 0 ||
      classic ||
      document.hidden
    ) {
      synchronize(state, now);
    } else if (state.event !== 'tick' && state.event !== 'options') {
      const current = level(now);
      levelFrom = current;
      levelTo = steadyLevel[state.mode];
      levelAt = now;
      levelDuration = 1;
      moveUntil = -Infinity;
      if (state.event === 'start') {
        startedAt = now;
        breatheAt = now + 3000;
        completedAt = -Infinity;
        levelFrom = levelTo;
      } else {
        startedAt = -Infinity;
        if (state.event === 'pause') levelDuration = 360;
        if (state.event === 'resume') {
          levelDuration = 600;
          breatheAt = now + 600;
        }
        if (state.event === 'adjust' || state.event === 'reset') {
          moveUntil = now + (state.event === 'adjust' ? 800 : 1000);
          levelDuration = moveUntil - now;
          completedAt = -Infinity;
        }
        if (state.event === 'complete') {
          completedAt = now;
          levelDuration = 5200;
        }
      }
    }
    render(now, state);
    schedule(now, state);
  }

  function resize() {
    size();
    render();
  }

  function restore() {
    const now = performance.now();
    synchronize(window.rowzane.state(), now);
    resize();
    schedule(now);
  }

  window.addEventListener('rowzane', update);
  window.addEventListener('versionchange', restore);
  window.addEventListener('resize', resize);
  new ResizeObserver(resize).observe(aperture);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else restore();
  });
  window.addEventListener('lightchange', () => render());
  restore();
})();
