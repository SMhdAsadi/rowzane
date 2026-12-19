(() => {
  'use strict';

  const canvas = document.querySelector('#slit');
  const context = canvas.getContext('2d');
  if (!context || !window.rowzane) return;

  const horizon = 0.454;
  const middle = 0.54;
  const sheet = () => document.createElement('canvas');
  const sky = sheet();
  const ridges = sheet();
  const grain = sheet();
  let width, height, scale;
  let frame = 0;
  let lastFrame = -Infinity;
  let needsPaint = true;
  let ignition = -Infinity;
  let celebration = -Infinity;
  let adjustment = -Infinity;
  let pausedAt = -Infinity;
  let heldAt = 0;
  let lightAt = performance.now();
  let lightMode = 0.82;
  let modeFrom = lightMode;
  let modeTarget = lightMode;
  let state = window.rowzane.state();

  const clamp = (n, low = 0, high = 1) => Math.min(high, Math.max(low, n));
  const ease = n => clamp(n) ** 2 * (3 - 2 * clamp(n));
  const mix = (a, b, n) => a + (b - a) * n;
  const rgb = (values, alpha) =>
    'rgba(' + values.join(',') + ',' + clamp(alpha) + ')';

  function random(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  // Elliptical haze keeps the warm sky close to the narrow band of sunrise.
  function haze(ctx, x, y, rx, ry, color, alpha) {
    if (alpha <= 0.001) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(rx, ry);
    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    gradient.addColorStop(0, rgb(color, alpha));
    gradient.addColorStop(0.4, rgb(color, alpha * 0.46));
    gradient.addColorStop(1, rgb(color, 0));
    ctx.fillStyle = gradient;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }

  function paintSky(ctx) {
    const rnd = random(8430);
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, '#0b0d18');
    gradient.addColorStop(0.31, '#171726');
    gradient.addColorStop(0.485, '#2d2027');
    gradient.addColorStop(0.64, '#251c25');
    gradient.addColorStop(1, '#0f0d15');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    haze(
      ctx,
      width * 0.22,
      height * 0.22,
      width * 0.76,
      height * 0.36,
      [94, 100, 145],
      0.1,
    );
    for (let i = 0; i < 112; i++) {
      const x = rnd() * width;
      const y = (0.025 + rnd() * 0.398) * height;
      const radius = 0.18 + rnd() ** 4 * 0.72;
      const opacity = (0.13 + rnd() * 0.55) * (1 - (y / height) * 1.7);
      ctx.fillStyle = rgb(i % 3 ? [225, 213, 204] : [169, 179, 223], opacity);
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = 0; i < 25; i++) {
      haze(
        ctx,
        width * rnd(),
        height * (0.355 + rnd() * 0.11),
        width * (0.15 + rnd() * 0.38),
        height * (0.001 + rnd() * 0.009),
        i % 4 ? [167, 115, 127] : [16, 15, 28],
        0.027 + rnd() * 0.08,
      );
    }
  }

  const landscape = [
    {
      anchors: [
        0.47, 0.465, 0.458, 0.472, 0.468, 0.476, 0.469, 0.462, 0.466, 0.456,
        0.463, 0.452, 0.464, 0.461, 0.472,
      ],
      color: ['#5c3b40', '#211827'],
      rough: 0.0045,
    },
    {
      anchors: [
        0.455, 0.451, 0.428, 0.437, 0.45, 0.457, 0.467, 0.477, 0.48, 0.479,
        0.476, 0.461, 0.454, 0.437, 0.44,
      ],
      color: ['#49323d', '#1c1724'],
      rough: 0.007,
    },
    {
      anchors: [
        0.472, 0.459, 0.443, 0.451, 0.467, 0.482, 0.482, 0.486, 0.483, 0.48,
        0.477, 0.468, 0.451, 0.453, 0.432,
      ],
      color: ['#332937', '#191725'],
      rough: 0.006,
    },
    {
      anchors: [
        0.487, 0.472, 0.464, 0.474, 0.48, 0.49, 0.496, 0.501, 0.498, 0.486,
        0.472, 0.478, 0.449, 0.462, 0.452,
      ],
      color: ['#292534', '#151522'],
      rough: 0.009,
    },
    {
      anchors: [
        0.483, 0.489, 0.497, 0.51, 0.524, 0.517, 0.529, 0.531, 0.524, 0.516,
        0.508, 0.493, 0.502, 0.474, 0.495,
      ],
      color: ['#201e2d', '#11111b'],
      rough: 0.012,
    },
    {
      anchors: [
        0.52, 0.503, 0.538, 0.526, 0.545, 0.55, 0.575, 0.564, 0.557, 0.561,
        0.539, 0.529, 0.533, 0.515, 0.505,
      ],
      color: ['#1a1925', '#10101a'],
      rough: 0.012,
    },
    {
      anchors: [
        0.55, 0.565, 0.564, 0.584, 0.588, 0.6, 0.634, 0.643, 0.64, 0.622, 0.609,
        0.6, 0.57, 0.578, 0.55,
      ],
      color: ['#151622', '#0e0f18'],
      rough: 0.014,
    },
  ];

  function paintMountains(ctx) {
    landscape.forEach(({ anchors, color, rough }, index) => {
      const rnd = random(155 + index * 398);
      const points = [];
      const stride = 2;
      const phase = rnd() * 5;
      for (let x = 0; x < width + stride; x += stride) {
        const position = Math.min(x / width, 0.9999) * (anchors.length - 1);
        const left = Math.floor(position);
        const ridge = mix(anchors[left], anchors[left + 1], position - left);
        const ripple =
          Math.sin(x * 0.145 + phase) * 0.24 +
          Math.sin(x * 0.055 + phase * 5) * 0.44;
        const y = height * (ridge + rough * (ripple + (rnd() - 0.5) * 0.42));
        points.push([x, y]);
      }

      ctx.beginPath();
      ctx.moveTo(...points[0]);
      points.slice(1).forEach(point => ctx.lineTo(...point));
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();

      const gradient = ctx.createLinearGradient(
        0,
        height * Math.min(...anchors),
        0,
        height * 0.79,
      );
      gradient.addColorStop(0, color[0]);
      gradient.addColorStop(1, color[1]);
      ctx.fillStyle = gradient;
      ctx.fill();
      ctx.save();
      ctx.clip();

      const ridgeLight = ctx.createLinearGradient(
        width * 0.22,
        0,
        width * 0.9,
        0,
      );
      ridgeLight.addColorStop(0, '#b2847b00');
      ridgeLight.addColorStop(0.46, index < 4 ? '#d5958553' : '#9b7b7c32');
      ridgeLight.addColorStop(1, '#ab706300');
      ctx.strokeStyle = ridgeLight;
      ctx.lineWidth = index < 3 ? 1.2 : 0.85;
      ctx.beginPath();
      ctx.moveTo(...points[0]);
      points.slice(1).forEach(point => ctx.lineTo(...point));
      ctx.stroke();

      for (let i = 1; i < points.length - 1; i += 1 + Math.floor(rnd() * 5)) {
        const [x, y] = points[i];
        const dx = (rnd() - 0.45) * (20 + index * 8);
        const depth = height * (0.006 + rnd() ** 2 * (0.023 + index * 0.007));
        ctx.fillStyle =
          i % 3
            ? rgb([181, 131, 128], rnd() * 0.04)
            : rgb([8, 8, 19], rnd() * 0.18);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + dx, y + depth);
        ctx.lineTo(x + dx + 2 + rnd() * 13, y + depth * 1.37);
        ctx.lineTo(x + 2 + rnd() * 9, y + 1);
        ctx.fill();
      }
      if (index > 1) {
        haze(
          ctx,
          width * (0.55 - index * 0.025),
          height * (0.48 + index * 0.019),
          width * 0.6,
          height * 0.026,
          [164, 109, 115],
          0.07,
        );
      }
      ctx.restore();
    });
  }

  function paintGrain() {
    const rnd = random(6303);
    grain.width = 180;
    grain.height = 171;
    const ctx = grain.getContext('2d');
    const pixels = ctx.createImageData(grain.width, grain.height);
    for (let i = 0; i < pixels.data.length; i += 4) {
      const value = rnd() < 0.5 ? 215 : 10;
      pixels.data[i] = value;
      pixels.data[i + 1] = value;
      pixels.data[i + 2] = value;
      pixels.data[i + 3] = Math.round(rnd() * 14);
    }
    ctx.putImageData(pixels, 0, 0);
  }

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    scale = Math.min(window.devicePixelRatio || 1, 1.5);
    for (const layer of [canvas, sky, ridges]) {
      layer.width = Math.ceil(width * scale);
      layer.height = Math.ceil(height * scale);
      layer.getContext('2d').setTransform(scale, 0, 0, scale, 0, 0);
    }
    paintSky(sky.getContext('2d'));
    paintMountains(ridges.getContext('2d'));
    if (!document.hidden) draw(performance.now());
  }

  const dust = Array.from({ length: 22 }, (_, i) => {
    const rnd = random(8315 + 9637 * i);
    return {
      x: 0.18 + rnd() * 0.64,
      y: rnd() * 0.06,
      radius: 0.2 + rnd() * 0.66,
      phase: rnd() * 9,
    };
  });

  function lightColor(amount) {
    const tones = [
      [181, 86, 72],
      [218, 108, 64],
      [243, 149, 72],
      [252, 187, 101],
      [255, 214, 143],
    ];
    const position = clamp(amount) * 4;
    const index = Math.min(3, Math.floor(position));
    return tones[index].map((v, i) =>
      Math.round(mix(v, tones[index + 1][i], position - index)),
    );
  }

  function draw(now) {
    if (!width || !height) return;
    const progress = window.rowzane.state().light;
    const running = state.mode === 'running';
    const reduced = state.reduced;
    const sinceStart = now - ignition;
    const sinceComplete = now - celebration;
    lightMode = mix(
      modeFrom,
      modeTarget,
      reduced ? 1 : ease((now - lightAt) / 600),
    );
    const ambientTime = heldAt || (state.mode === 'paused' ? pausedAt : now);
    const pulse =
      reduced || !running || sinceStart < 3000
        ? 0
        : Math.sin(ambientTime / 850) * 0.045;
    const spread = reduced ? 1 : ease((sinceStart - 300) / 570);
    const spark =
      reduced || state.mode === 'idle'
        ? 0
        : ease((sinceStart - 100) / 100) * (1 - spread);
    const bloom = reduced
      ? 0.19 * (1 - ease(sinceComplete / 650))
      : ease(sinceComplete / 300) * (1 - ease((sinceComplete - 480) / 4420));
    const finalSeconds =
      running && state.remaining <= 3 && !reduced
        ? 0.08 + (3 - Math.max(2, state.remaining)) * 0.14
        : 0;
    const brightness =
      (0.41 + 0.57 * progress + pulse) * lightMode +
      bloom * 0.65 +
      finalSeconds;
    const color = lightColor(progress);
    const x = middle * width;
    const y = horizon * height;
    const opening = mix(0.13, 1, spread);

    context.drawImage(sky, 0, 0, width, height);
    haze(
      context,
      x,
      y + height * 0.011,
      width * 0.72 * opening,
      height * (0.19 + bloom * 0.13),
      color,
      brightness * 0.31,
    );
    haze(
      context,
      x,
      y,
      width * 0.51 * opening,
      height * (0.069 + progress * 0.021),
      color,
      brightness * 0.61,
    );
    haze(
      context,
      x,
      y,
      width * (0.28 + progress * 0.23) * opening,
      height * 0.021,
      color,
      brightness * 0.82,
    );
    haze(
      context,
      x,
      y,
      width * (0.24 + progress * 0.24) * opening,
      3.4,
      color,
      brightness * 0.91,
    );
    haze(
      context,
      x,
      y,
      width * (0.16 + progress * 0.26) * opening,
      1.05,
      lightColor(Math.min(1, progress + 0.3)),
      clamp(brightness * 1.45),
    );
    if (spark) haze(context, x, y, 38, 13, [255, 184, 99], spark * 0.88);
    context.drawImage(ridges, 0, 0, width, height);
    haze(
      context,
      x,
      y + height * 0.051,
      width * 0.44,
      height * 0.053,
      color,
      brightness * 0.1,
    );

    const dustStrength = running
      ? ease(sinceStart / 2150)
      : state.mode === 'paused'
      ? 1 - ease((now - pausedAt) / 600)
      : 0;
    if (state.dust && !reduced && dustStrength > 0) {
      for (const mote of dust) {
        const motion = ambientTime / 9650 + mote.phase;
        const px = width * (mote.x + Math.sin(motion) * 0.023);
        const py = y - height * (mote.y + Math.cos(motion * 0.65) * 0.009);
        context.fillStyle = rgb(
          color,
          (Math.sin(motion * 0.55) + 1) * brightness * dustStrength * 0.25,
        );
        context.beginPath();
        context.arc(px, py, mote.radius, 0, Math.PI * 2);
        context.fill();
      }
    }

    context.fillStyle = context.createPattern(grain, 'repeat');
    context.fillRect(0, 0, width, height);
  }

  function animate(now) {
    frame = 0;
    if (document.hidden) return;
    if (needsPaint || now - lastFrame >= 32) {
      draw(now);
      lastFrame = now;
      needsPaint = false;
    }
    if (
      (!state.reduced &&
        ((state.mode === 'running' && state.remaining > 1) ||
          now - lightAt < 620 ||
          now - adjustment < 1020)) ||
      now - celebration < (state.reduced ? 660 : 5040)
    ) {
      schedule();
    }
  }

  function schedule() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(animate);
  }

  window.addEventListener('rowzane', ({ detail }) => {
    const now = performance.now();
    if (detail.event === 'start') {
      ignition = now;
      celebration = -Infinity;
    }
    if (detail.event === 'complete') celebration = now;
    if (detail.event === 'adjust' || detail.event === 'reset') adjustment = now;
    if (detail.event === 'reset') {
      celebration = -Infinity;
      ignition = -Infinity;
    }
    if (detail.event === 'sync' || detail.mode === 'paused')
      ignition = -Infinity;
    if (detail.event === 'sync') celebration = -Infinity;
    heldAt =
      detail.mode === 'running' && detail.remaining <= 1 ? heldAt || now : 0;
    if (detail.mode !== state.mode) {
      if (detail.mode === 'paused' && state.mode === 'running') pausedAt = now;
      modeFrom = lightMode;
      modeTarget =
        detail.mode === 'paused' ? 0.72 : detail.mode === 'idle' ? 0.82 : 1;
      lightAt = detail.event === 'sync' ? -Infinity : now;
    }
    state = detail;
    needsPaint = true;
    schedule();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
      celebration = -Infinity;
    } else {
      state = window.rowzane.state();
      needsPaint = true;
      schedule();
    }
  });

  paintGrain();
  resize();
  window.addEventListener('resize', resize);
  schedule();
})();
