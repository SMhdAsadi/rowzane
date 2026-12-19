(() => {
  const canvas = document.querySelector('#slit');
  const ctx = canvas.getContext('2d');
  if (!ctx || !window.rowzane) return;

  let state = window.rowzane.state();
  let width = 0;
  let height = 0;
  let frame = 0;
  let last = 0;
  let ignition = -Infinity;
  let bloom = -Infinity;
  let followLightUntil = -Infinity;
  let dustPhase = 0;
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const ease = n => 1 - (1 - clamp(n, 0, 1)) ** 3;

  let seed = 629113;
  const random = () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const grain = document.createElement('canvas');
  grain.width = grain.height = 176;
  const grainContext = grain.getContext('2d');
  const pixels = grainContext.createImageData(grain.width, grain.height);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const light = random() > 0.54;
    pixels.data[i] = light ? 219 : 0;
    pixels.data[i + 1] = light ? 192 : 0;
    pixels.data[i + 2] = light ? 167 : 0;
    pixels.data[i + 3] = 10 * random() ** 2;
  }
  grainContext.putImageData(pixels, 0, 0);
  const grains = ctx.createPattern(grain, 'repeat');
  const dust = Array.from({ length: 35 }, () => ({
    position: random(),
    height: random(),
    drift: random() * 0.7 + 0.2,
    size: random() ** 2 * 1.2 + 0.34,
    seed: random() * 6.28,
  }));

  function arcY(t) {
    return height * (0.744 - 0.225 * t * t - 0.017 * t ** 4);
  }

  function wirePath(from, to, amplitude = 0, phase = 0, offset = 0) {
    const count = Math.max(4, Math.ceil((to - from) * 52));
    ctx.beginPath();
    for (let i = 0; i <= count; i++) {
      const t = from + ((to - from) * i) / count;
      const x = width * (0.5 + 0.415 * t);
      const braid = Math.sin(27 * t + phase) + 0.26 * Math.sin(83 * t - phase);
      const y = arcY(t) + offset + amplitude * braid * (1 - 0.82 * t ** 6);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
  }

  function wash(x, y, radiusX, radiusY, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(radiusX, radiusY);
    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    gradient.addColorStop(0, `rgba(${color},${alpha})`);
    gradient.addColorStop(0.39, `rgba(${color},${alpha * 0.29})`);
    gradient.addColorStop(1, `rgba(${color},0)`);
    ctx.fillStyle = gradient;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }

  function collar(t, color, power) {
    const x = width * (0.5 + 0.415 * t);
    const y = arcY(t);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(t < 0 ? 0.42 : -0.42);
    const metal = ctx.createLinearGradient(0, -4, 0, 4);
    metal.addColorStop(0, '#735b47');
    metal.addColorStop(0.24, '#302720');
    metal.addColorStop(0.53, '#141210');
    metal.addColorStop(0.76, '#4c3527');
    metal.addColorStop(1, '#1b1613');
    ctx.fillStyle = metal;
    const anchoringX = t < 0 ? -11 : -1;
    ctx.fillRect(anchoringX, -3.5, 12, 7);
    ctx.fillStyle = '#c3a08075';
    ctx.fillRect(t < 0 ? -9 : 7, -3, 0.6, 6);
    ctx.fillRect(t < 0 ? -7 : 5, -3, 0.6, 6);
    ctx.fillStyle = `rgba(${color},${0.4 + 0.5 * power})`;
    ctx.fillRect(-1.3, -2.8, 2.6, 5.6);
    ctx.restore();
  }

  function paint(now) {
    const running = state.mode === 'running';
    const paused = state.mode === 'paused';
    const completed = state.mode === 'completed';
    const elapsed = now - ignition;
    const bloomAge = now - bloom;
    const lit = clamp(state.light ?? state.progress ?? 0, 0, 1);
    const inFinal = running && state.remaining <= 3 && !state.reduced;
    const reduced = state.reduced;
    const breathe =
      running && !reduced && elapsed > 3000 && !inFinal
        ? Math.sin(now / 850) * 0.045
        : 0;
    const ignitionProgress = reduced ? 1 : ease((elapsed - 100) / 940);
    const celebration =
      bloomAge < 5100
        ? (reduced ? 0.23 : ease(bloomAge / 235)) * (1 - ease(bloomAge / 5100))
        : 0;
    const power = clamp(
      (running ? 0.56 : paused ? 0.32 : completed ? 0.79 : 0.1) *
        ignitionProgress +
        lit * 0.18 +
        breathe +
        celebration * 0.48 +
        (inFinal ? (state.remaining > 2 ? 0.1 : 0.22) : 0),
      0,
      1,
    );
    const hue = Math.round(89 + 112 * lit + 36 * celebration);
    const blue = Math.round(46 + 79 * lit + 45 * celebration);
    const hot = `255,${hue},${blue}`;
    const core = `255,${Math.min(249, hue + 59)},${Math.min(233, blue + 83)}`;

    ctx.clearRect(0, 0, width, height);
    wash(
      width * 0.5,
      height * 0.43,
      width * 0.61,
      height * 0.55,
      '130,99,75',
      0.22,
    );
    wash(
      width * 0.5,
      height * 0.67,
      width * 0.53,
      height * 0.45,
      hot,
      0.13 + power * 0.23,
    );
    wash(
      width * 0.5,
      height * 0.76,
      width * 0.42,
      height * 0.14,
      hot,
      0.2 + power * 0.45,
    );
    wash(
      width * 0.5,
      height * 0.94,
      width * 0.4,
      height * 0.14,
      '109,56,29',
      0.19 + power * 0.12,
    );
    ctx.fillStyle = grains;
    ctx.fillRect(0, 0, width, height);

    const etching = ctx.createLinearGradient(0, 0, width, 0);
    etching.addColorStop(0, '#6756490c');
    etching.addColorStop(0.12, '#a3806348');
    etching.addColorStop(0.5, '#a3806326');
    etching.addColorStop(0.88, '#a3806348');
    etching.addColorStop(1, '#6756490c');
    ctx.strokeStyle = etching;
    ctx.lineWidth = 0.65;
    wirePath(-1.13, 1.13, 0, 0, 20);
    ctx.stroke();
    wirePath(-1.13, 1.13, 0, 0, 24);
    ctx.stroke();
    ctx.beginPath();
    for (let i = -24; i <= 24; i++) {
      const t = i / 25;
      const x = width * (0.5 + 0.415 * t);
      const y = arcY(t) + 24;
      ctx.moveTo(x, y + 3);
      ctx.lineTo(x + t * 3, y + (i % 6 === 0 ? 13 : 8));
    }
    ctx.stroke();

    wirePath(-1, 1);
    ctx.strokeStyle = 'rgba(12,8,6,.8)';
    ctx.lineWidth = 4.1;
    ctx.stroke();
    ctx.strokeStyle = `rgba(${hot},.43)`;
    ctx.lineWidth = 1.15;
    ctx.stroke();
    wirePath(-0.99, 0.99, 0.72, 2);
    ctx.strokeStyle = `rgba(${core},.34)`;
    ctx.lineWidth = 0.55;
    ctx.stroke();

    const reach = completed
      ? 1
      : Math.min(1, (0.55 + lit * 0.45) * ignitionProgress);
    if (power > 0.11 && reach > 0.005) {
      const glow = ctx.createLinearGradient(
        width * (0.5 - 0.415 * reach),
        0,
        width * (0.5 + 0.415 * reach),
        0,
      );
      const edge = reach > 0.97 ? 0.52 : 0;
      glow.addColorStop(0, `rgba(${hot},${edge})`);
      glow.addColorStop(0.14, `rgba(${hot},.93)`);
      glow.addColorStop(0.49, `rgb(${core})`);
      glow.addColorStop(0.86, `rgba(${hot},.9)`);
      glow.addColorStop(1, `rgba(${hot},${edge})`);
      wirePath(-reach, reach);
      ctx.strokeStyle = glow;
      ctx.lineWidth = 3.4;
      ctx.globalAlpha = power * 0.63;
      ctx.shadowColor = `rgb(${hot})`;
      ctx.shadowBlur = 22;
      ctx.stroke();
      ctx.shadowBlur = 7;
      ctx.lineWidth = 1.6;
      ctx.globalAlpha = 0.69 + 0.29 * power;
      ctx.stroke();
      ctx.shadowBlur = 0;
      for (let j = 0; j < 4; j++) {
        const sway =
          running && !reduced && !inFinal ? Math.sin(now / 2700) * 0.2 : 0;
        wirePath(
          -reach,
          reach,
          1.05 + j * 0.26,
          j * 1.57 + sway,
          (j - 1.5) * 0.27,
        );
        ctx.lineWidth = 0.48 + j * 0.09;
        ctx.globalAlpha = 0.64 - j * 0.1;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    collar(-1, hot, power);
    collar(1, hot, power);

    if (state.dust && !reduced) {
      for (const mote of dust) {
        const t = mote.position * 2 - 1;
        const x =
          width * (0.5 + 0.45 * t) +
          Math.sin(dustPhase * 0.00025 + mote.seed) * 6;
        const y =
          arcY(t) -
          4 -
          height * 0.26 * mote.height -
          Math.sin(dustPhase * 0.00031 * mote.drift + mote.seed) * 9;
        const shimmer = 0.5 + 0.5 * Math.sin(dustPhase * 0.0007 + mote.seed);
        ctx.beginPath();
        ctx.arc(x, y, mote.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${core},${
          (0.085 + 0.25 * power) * (0.2 + shimmer * 0.8)
        })`;
        ctx.fill();
      }
    }
    if (celebration > 0) {
      wash(
        width * 0.5,
        height * 0.62,
        width * 0.65,
        height * 0.57,
        '255,192,115',
        celebration * 0.76,
      );
    }
  }

  function render(now) {
    frame = 0;
    if (document.hidden || !width || !height) return;
    state = window.rowzane.state();
    if (now - last >= 32 || !last) {
      if (
        state.mode === 'running' &&
        state.remaining > 3 &&
        now - ignition > 1100
      ) {
        dustPhase += Math.min(now - last, 36);
      }
      paint(now);
      last = now;
    }
    if (
      (!state.reduced && state.mode === 'running' && state.remaining > 1) ||
      now - bloom < 5100 ||
      now < followLightUntil
    )
      request();
  }

  function request() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(render);
  }

  new ResizeObserver(() => {
    const box = canvas.getBoundingClientRect();
    width = box.width;
    height = box.height;
    const ratio = Math.min(1.65, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    last = 0;
    request();
  }).observe(canvas);

  window.addEventListener('rowzane', ({ detail }) => {
    state = detail;
    const now = performance.now();
    if (detail.event === 'start' || detail.event === 'resume')
      ignition = detail.event === 'start' ? now : now - 460;
    if (detail.event === 'complete') bloom = document.hidden ? -Infinity : now;
    if (
      detail.event === 'adjust' ||
      detail.event === 'sync' ||
      detail.event === 'reset'
    ) {
      followLightUntil = now + 1050;
    }
    if (
      detail.event === 'pause' ||
      detail.event === 'reset' ||
      detail.event === 'sync'
    )
      ignition = -Infinity;
    if (
      detail.event === 'reset' ||
      detail.event === 'start' ||
      detail.event === 'sync'
    )
      bloom = -Infinity;
    last = 0;
    request();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
      ignition = bloom = -Infinity;
    } else {
      last = 0;
      request();
    }
  });
})();
