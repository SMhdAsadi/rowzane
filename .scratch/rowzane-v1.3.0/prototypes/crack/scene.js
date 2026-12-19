(() => {
  'use strict';

  const canvas = document.querySelector('#slit');
  const context = canvas.getContext('2d', { alpha: false });
  const stone = document.createElement('canvas');
  const bounce = document.createElement('canvas');
  const motion = window.rowzane;
  const ridge = [
    [-0.03, 21],
    [0.06, 11],
    [0.13, 13],
    [0.2, 2],
    [0.26, 4],
    [0.32, -12],
    [0.36, -8],
    [0.41, -20],
    [0.48, -12],
    [0.54, -25],
    [0.59, -18],
    [0.64, -23],
    [0.68, -3],
    [0.73, -9],
    [0.78, 4],
    [0.82, -1],
    [0.87, 13],
    [0.92, 13],
    [1.03, 26],
  ];
  let state = motion.state();
  let w, h, center, scale, trace, branches, particles;
  let start = -Infinity;
  let finish = -Infinity;
  let relightUntil = 0;
  let frame = 0;
  let lastPaint = -Infinity;
  let presence =
    state.mode === 'running' ? 1 : state.mode === 'paused' ? 0.48 : 0;
  let pauseTime = 0;
  let dustPhase = 0;
  let previous = performance.now();
  const mix = (a, b, t) => a + (b - a) * t;
  const clamp = n => Math.max(0, Math.min(1, n));
  const ease = n => {
    const t = clamp(n);
    return t * t * (3 - 2 * t);
  };
  function hash(x, y) {
    let n = Math.imul(x, 1376312589) ^ Math.imul(y, 1952257861);
    n = Math.imul(n ^ (n >>> 15), 1242213241);
    return ((n ^ (n >>> 13)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const i = Math.floor(x),
      j = Math.floor(y);
    const fx = ease(x - i),
      fy = ease(y - j);
    return mix(
      mix(hash(i, j), hash(i + 1, j), fx),
      mix(hash(i, j + 1), hash(i + 1, j + 1), fx),
      fy,
    );
  }

  function cut(x) {
    const nx = x / w;
    const end = Math.min(
      ridge.length - 1,
      ridge.findIndex(([px]) => px > nx),
    );
    const left = ridge[Math.max(0, end - 1)];
    const right = ridge[Math.max(1, end)];
    const y = mix(left[1], right[1], (nx - left[0]) / (right[0] - left[0]));
    const taper = 0.4 + 0.6 * Math.sin(Math.PI * clamp(nx));
    return (
      center +
      (y +
        (noise(x * 0.15, 19) - 0.5) * 7 * taper +
        (noise(x * 0.57, 1) - 0.5) * 3) *
        scale
    );
  }

  function relief(x, y, distance) {
    const grainX = x + y * 0.48;
    const grainY = y - x * 0.23;
    const seam = Math.max(
      0,
      1 - Math.abs(noise(grainX * 0.04, grainY * 0.024) - 0.47) * 13,
    );
    const cliff =
      6.2 *
      Math.exp(
        -Math.max(0, Math.abs(distance) - 2) / (12 + 7 * noise(x * 0.04, 7)),
      );
    return (
      noise(grainX * 0.022, grainY * 0.014) * 14 +
      noise(grainX * 0.065, grainY * 0.087) * 4.4 +
      noise(x * 0.22, y * 0.26) * 2.1 +
      seam * 2.3 +
      cliff * (distance < 0 ? 0.8 : -0.7)
    );
  }

  function buildStone() {
    const map = new Float32Array(w * h);
    for (let x = 0; x < w; x++) {
      for (let y = 0; y < h; y++) map[y * w + x] = relief(x, y, y - trace[x]);
    }
    const baseContext = stone.getContext('2d');
    const bounceContext = bounce.getContext('2d');
    const basePixels = baseContext.createImageData(w, h);
    const bouncePixels = bounceContext.createImageData(w, h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        const distance = y - trace[x];
        const radius = Math.abs(distance);
        const horizontal = map[i] - map[y * w + Math.max(0, x - 1)];
        const vertical = map[i] - map[Math.max(0, y - 1) * w + x];
        const normal = 0.55 * horizontal - 1.2 * vertical;
        const edge = Math.sin(Math.PI * clamp(x / w));
        const field = Math.exp(-radius / (h * 0.17)) * (0.41 + 0.59 * edge);
        const mineral = noise(x * 0.025, y * 0.026);
        const grain = (hash(x, y) - 0.5) * 4;
        const aperture =
          0.4 + edge * 0.65 + 2.9 * edge * Math.pow(noise(x * 0.057, 15), 3);
        const crevice = 1 - 0.87 * (1 - ease((radius - aperture) / 1.5));
        const level =
          Math.max(
            6,
            13 +
              field * (8 + mineral * 14 + normal * 3.9) +
              grain +
              2 * noise(x * 0.011, y * 0.012),
          ) * crevice;
        basePixels.data.set(
          [level * 1.12, level * 0.97, level * 0.9, 255],
          i * 4,
        );
        const rockFace = distance < 0 ? normal : -normal;
        const occlusion =
          0.36 +
          0.55 * noise(x * 0.06, y * 0.054) +
          0.48 * Math.max(0, rockFace);
        const spill = Math.exp(-radius / (18 + 40 * edge));
        const scattered = Math.exp(-radius / (3 + 9 * mineral));
        const strength =
          (spill * 0.4 + scattered * 0.32) * occlusion * (edge * 0.85 + 0.13);
        bouncePixels.data.set(
          [222, 105 + mineral * 32, 42 + mineral * 26, 255 * clamp(strength)],
          i * 4,
        );
      }
    }
    baseContext.putImageData(basePixels, 0, 0);
    bounceContext.putImageData(bouncePixels, 0, 0);
  }

  function resize() {
    const width = Math.round(canvas.clientWidth);
    const height = Math.round(canvas.clientHeight);
    if (width === w && height === h) return;
    w = width;
    h = height;
    scale = w / 390;
    center = h * (h <= 660 ? 0.422 : 0.431);
    canvas.width = stone.width = bounce.width = w;
    canvas.height = stone.height = bounce.height = h;
    trace = Array.from({ length: w }, (_, x) => cut(x));
    branches = [
      [0.18, -1, 0.082],
      [0.275, 1, 0.087],
      [0.41, -1, 0.113],
      [0.49, 1, 0.109],
      [0.62, -1, 0.1],
      [0.7, 1, 0.072],
      [0.79, -1, 0.09],
      [0.89, 1, 0.084],
    ].map(([position, direction, length], index) => {
      const origin = Math.round(w * position);
      return Array.from({ length: 15 }, (_, step) => {
        const t = step / 14;
        const x = origin + w * length * t * (index % 3 === 0 ? -1 : 1);
        const y =
          trace[origin] +
          direction * w * (0.031 + length * 0.48) * t +
          (noise(step * 0.65, index * 4) - 0.5) * 11 * t * scale;
        return [x, y];
      });
    });
    particles = Array.from({ length: 25 }, (_, i) => ({
      x: w * mix(0.03, 0.97, hash(i, 78)),
      height: 12 + hash(i, 123) * 75,
      phase: hash(i, 275),
      radius: 0.45 + hash(i, 102) * 0.72,
      drift: 9 + hash(i, 214) * 25,
    }));
    buildStone();
    requestPaint();
  }

  function halo(x, y, rx, ry, rgb, opacity) {
    context.save();
    context.translate(x, y);
    context.scale(rx, ry);
    const light = context.createRadialGradient(0, 0, 0, 0, 0, 1);
    light.addColorStop(0, `rgba(${rgb},${opacity})`);
    light.addColorStop(0.44, `rgba(${rgb},${opacity * 0.36})`);
    light.addColorStop(1, `rgba(${rgb},0)`);
    context.fillStyle = light;
    context.fillRect(-1, -1, 2, 2);
    context.restore();
  }

  function vein(points, width, stops) {
    const gradient = context.createLinearGradient(
      points[0][0],
      points[0][1],
      ...points.at(-1),
    );
    stops.forEach(([offset, color]) => gradient.addColorStop(offset, color));
    context.beginPath();
    points.forEach(([x, y], index) => {
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    });
    context.strokeStyle = gradient;
    context.lineWidth = width;
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.stroke();
  }

  function draw(time) {
    frame = 0;
    if (document.hidden || !w || !h) return;
    const duration = Math.min(120, time - previous);
    previous = time;
    const running = state.mode === 'running';
    const complete = state.mode === 'completed';
    const target = running || complete ? 1 : state.mode === 'paused' ? 0.48 : 0;
    presence +=
      (target - presence) * (state.reduced ? 1 : 1 - Math.exp(-duration / 175));
    if (running && state.remaining > 1 && state.dust && !state.reduced)
      dustPhase += duration / 1000;
    else if (state.mode === 'paused' && time - pauseTime < 700)
      dustPhase += duration / 2600;
    const light = motion.state().light;
    const age = time - start;
    const ignition =
      0.7 * (1 - ease((age - 105) / 530)) * ease((age - 90) / 150);
    const spread =
      state.reduced || !running ? 1 : 0.48 + 0.52 * ease((age - 220) / 470);
    const breath =
      running && !state.reduced && state.remaining > 3
        ? Math.sin(time / 850) * 0.028 * ease((age - 2300) / 780)
        : 0;
    const final =
      running && !state.reduced && state.remaining <= 3
        ? state.remaining > 2
          ? 0.14
          : 0.23
        : 0;
    const bloom = complete
      ? (1 - ease((time - finish) / (state.reduced ? 600 : 4800))) *
        (state.reduced ? 0.14 : 0.65)
      : 0;
    const intensity = clamp(
      0.18 + 0.22 * presence + 0.46 * light + final + breath + bloom,
    );
    const rgb = `255,${Math.round(106 + light * 84 + bloom * 45)},${Math.round(
      46 + light * 54 + bloom * 42,
    )}`;
    document.body.style.setProperty('--reflect', `rgb(${rgb})`);

    context.drawImage(stone, 0, 0);
    context.globalCompositeOperation = 'screen';
    context.globalAlpha = 0.16 + 0.64 * intensity;
    context.drawImage(bounce, 0, 0);
    context.globalAlpha = 1;
    halo(
      w * 0.52,
      center - 11,
      w * 0.53,
      h * (0.13 + bloom * 0.32),
      rgb,
      intensity * 0.24,
    );
    halo(
      w * 0.53,
      center - 11,
      w * 0.43 * spread,
      19 * scale,
      rgb,
      intensity * 0.43,
    );
    halo(
      w * 0.56,
      trace[Math.round(w * 0.56)],
      w * 0.28,
      11 * scale,
      rgb,
      intensity * 0.52,
    );
    if (ignition > 0.006 && !state.reduced)
      halo(
        w * 0.56,
        trace[Math.round(w * 0.56)],
        w * 0.21,
        45 * scale,
        rgb,
        ignition,
      );
    for (const x of [0.286, 0.42, 0.58, 0.69, 0.805]) {
      halo(
        x * w,
        trace[Math.round(x * w)] - 3,
        w * 0.13,
        h * (0.052 + 0.093 * intensity),
        rgb,
        intensity * 0.14,
      );
    }
    context.globalCompositeOperation = 'source-over';

    branches.forEach(points => {
      vein(points, 4 * scale, [
        [0, '#100907'],
        [1, '#10090700'],
      ]);
      vein(points, 1 * scale, [
        [0, `rgba(${rgb},${0.54 * intensity})`],
        [0.38, `rgba(${rgb},${0.23 * intensity})`],
        [1, `rgba(${rgb},0)`],
      ]);
    });
    const left = Math.round(w * 0.012),
      right = Math.round(w * 0.988);
    const core = [];
    for (let x = left; x <= right; x += 1) core.push([x, trace[x]]);
    vein(core, 3.2 * scale, [
      [0, `rgba(${rgb},0)`],
      [0.14, `rgba(${rgb},${intensity * 0.28 * spread})`],
      [0.52, `rgba(${rgb},${intensity * 0.68})`],
      [0.87, `rgba(${rgb},${intensity * 0.35 * spread})`],
      [1, `rgba(${rgb},0)`],
    ]);
    for (let x = left; x < right - 1; x++) {
      const edge = Math.pow(Math.sin((Math.PI * x) / w), 0.85);
      const aperture =
        noise(x * 0.088, 111) * 0.65 + noise(x * 0.29, 73) * 0.35;
      const reach =
        0.36 + 0.64 * (1 - ease(Math.abs(x / w - 0.55) * 2)) * spread;
      const hot = clamp(
        (0.16 + intensity) * edge * (0.55 + aperture * 0.7) * reach,
      );
      context.strokeStyle = `rgba(255,${Math.round(
        143 + hot * 97,
      )},${Math.round(76 + hot * 122)},${hot})`;
      context.lineWidth = Math.max(
        0.55,
        (0.45 + aperture * 2.2 * edge) * scale,
      );
      context.beginPath();
      context.moveTo(x, trace[x]);
      context.lineTo(x + 1.5, trace[x + 1]);
      context.stroke();
    }

    if (state.dust && !state.reduced)
      particles.forEach(particle => {
        const phase = (dustPhase / 8 + particle.phase) % 1;
        const x = particle.x + Math.sin(phase * Math.PI * 2) * particle.drift;
        const y =
          (trace[Math.round(clamp(x / w) * (w - 1))] ?? center) -
          phase * particle.height;
        const shimmer = Math.sin(phase * Math.PI) ** 3;
        context.fillStyle = `rgba(${rgb},${
          shimmer * intensity * (0.62 * presence + 0.18)
        })`;
        context.beginPath();
        context.arc(x, y, particle.radius, 0, Math.PI * 2);
        context.fill();
      });

    const settling = complete && time - finish < (state.reduced ? 650 : 4900);
    const changing =
      age < 3400 || time < relightUntil || Math.abs(presence - target) > 0.003;
    if (
      settling ||
      (!state.reduced && (running || changing || time - pauseTime < 700))
    )
      requestPaint();
  }

  function requestPaint() {
    if (frame || document.hidden) return;
    frame = requestAnimationFrame(time => {
      frame = 0;
      if (time - lastPaint < 30) {
        requestPaint();
        return;
      }
      lastPaint = time;
      draw(time);
    });
  }

  window.addEventListener('rowzane', ({ detail }) => {
    state = detail;
    const now = performance.now();
    if (detail.event === 'start') start = now;
    if (detail.event === 'pause') {
      pauseTime = now;
      start = -Infinity;
    }
    if (detail.event === 'sync') {
      finish = start = -Infinity;
      presence = state.mode === 'paused' ? 0.48 : state.mode === 'idle' ? 0 : 1;
    }
    if (detail.event === 'complete') finish = now;
    if (detail.event === 'adjust') relightUntil = now + 850;
    if (detail.event === 'reset') relightUntil = now + 1050;
    if (detail.event === 'reset') finish = start = -Infinity;
    requestPaint();
  });
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
    } else {
      state = motion.state();
      resize();
      requestPaint();
    }
  });
  resize();
})();
