// Offline Home study. The timer is in memory and never reads app storage.
(() => {
  const $ = id => document.getElementById(id),
    embedded = parent !== window,
    comparison = document.documentElement.dataset.design === 'refinement';
  const fa = value => String(value).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let mode = 'idle',
    base = 3600,
    stamp = Date.now(),
    speed = 1,
    reduced = motion.matches,
    dust = !comparison,
    chime = comparison ? 'santur' : 'bronze';
  let last,
    lastMode,
    fromLight = 0,
    toLight = 0,
    changedAt = -Infinity,
    duration = 800;
  const remaining = () =>
    mode === 'running'
      ? Math.max(0, base - ((Date.now() - stamp) * speed) / 1000)
      : base;
  const ease = x => x * x * (3 - 2 * x);
  function state() {
    const left = remaining(),
      progress = 1 - left / 3600;
    const t = Math.max(
      0,
      Math.min(1, (performance.now() - changedAt) / duration),
    );
    return {
      mode,
      remaining: Math.ceil(left),
      progress,
      light: reduced
        ? progress
        : Math.max(
            0,
            Math.min(1, progress + (fromLight - toLight) * (1 - ease(t))),
          ),
      speed,
      reduced,
      dust,
      chime,
    };
  }
  window.rowzane = { state };
  const send = msg => {
    if (embedded) parent.postMessage({ rowzane: true, ...msg }, '*');
  };
  const sound = embedded
    ? null
    : comparison
    ? new Audio('../audio/santur.wav')
    : new Audio('../audio/bronze.wav');
  function play() {
    if (embedded) return send({ play: true });
    sound.currentTime = 0;
    sound.play().catch(() => {});
  }
  function set(next, seconds, event) {
    const old = state().light;
    if (event === 'sync' && sheet.open) sheet.close();
    mode = next;
    base = seconds;
    stamp = Date.now();
    changedAt = -Infinity;
    if (event === 'adjust' || event === 'reset') {
      fromLight = old;
      toLight = 1 - seconds / 3600;
      duration = event === 'adjust' ? 800 : 1000;
      changedAt = performance.now();
    }
    render(event);
  }
  const digits = $('digits');
  digits.role = 'timer';
  digits.setAttribute('aria-live', 'off');
  digits.innerHTML =
    '<span class="reel"></span>'.repeat(2) +
    '<span class="colon">:</span>' +
    '<span class="reel"></span>'.repeat(2);
  const reels = [...digits.querySelectorAll('.reel')];
  function roll(value, event) {
    const time = fa(
      [Math.floor(value / 60), value % 60]
        .map(n => String(n).padStart(2, '0'))
        .join(''),
    );
    digits.setAttribute(
      'aria-label',
      fa(Math.floor(value / 60) + ' دقیقه و ' + (value % 60) + ' ثانیه'),
    );
    const animate =
      document.body.dataset.version !== 'classic' &&
      !reduced &&
      !document.hidden &&
      (event === 'adjust' ||
        (event === 'tick' && speed === 1 && last - value === 1));
    let count = 0;
    for (let i = 3; i >= 0; i--) {
      const reel = reels[i],
        old = reel.lastElementChild;
      if (
        old?.textContent === time[i] &&
        !(
          event === 'sync' ||
          event === 'version' ||
          (event === 'options' && (reduced || !speed))
        )
      )
        continue;
      const next = document.createElement('span');
      next.className = 'glyph';
      next.textContent = time[i];
      next.ariaHidden = 'true';
      reel.replaceChildren(next);
      if (!animate || !old) continue;
      const dir = last < value ? -1 : 1;
      const timing = {
        duration: i < 2 ? 330 : 295,
        delay: count++ * 30,
        easing: 'cubic-bezier(.23,.68,.26,1.045)',
        fill: 'both',
      };
      reel.prepend(old);
      const move = pos =>
        'translateY(' +
        pos * dir * 86 +
        '%) rotateX(' +
        -pos * dir * 65 +
        'deg)';
      const a = old.animate(
        [{ transform: move(0) }, { transform: move(-1) }],
        timing,
      );
      a.onfinish = () => old.remove();
      next.animate([{ transform: move(1) }, { transform: move(0) }], timing);
    }
  }
  if (comparison)
    window.addEventListener('versionchange', () => {
      roll(state().remaining, 'version');
    });
  const hints = {
    idle: 'یک ساعت برای خودت؛ آرام بنشین و آغاز کن.',
    running: 'در آرامش روی کار خودت بمان.',
    paused: 'هر وقت آماده بودی، ادامه بده.',
    completed: 'کارت برای امروز تمام شد؛ با خیال آسوده استراحت کن.',
  };
  const actions = { idle: 'آغاز', running: 'درنگ', paused: 'ادامه' };
  const grid = $('grid');
  for (let i = 0; i < 35; i++) {
    const tile = document.createElement('i');
    tile.className =
      i > 29 ? 'empty' : i === 29 ? 'today' : (i * 7) % 13 < 9 ? 'lit' : '';
    grid.append(tile);
  }
  $('slit').setAttribute('role', 'progressbar');
  $('slit').setAttribute('aria-label', 'پیشرفت یک ساعت');
  $('add').setAttribute('aria-label', 'افزودن ۵ دقیقه');
  $('subtract').setAttribute('aria-label', 'کاهش ۵ دقیقه');
  $('settings').setAttribute('aria-label', 'تنظیمات');
  function render(event) {
    const s = state(),
      left = s.remaining,
      done = mode === 'completed',
      adjust = mode === 'running' || mode === 'paused';
    if (event === 'tick' && last === left) return;
    const b = document.body.dataset;
    b.state = mode;
    b.reduced = reduced;
    b.dust = dust;
    if (mode !== lastMode || event === 'sync' || event === 'complete') {
      $('action').textContent = actions[mode] || '';
      $('action').hidden = digits.hidden = done;
      $('completed').hidden = !done;
      $('completed').textContent = 'روزنهٔ امروزت روشن شد';
      $('hint').textContent = hints[mode];
      $('add').hidden = $('subtract').hidden = !adjust;
      $('reset').hidden = !done && mode !== 'paused';
      $('reset').textContent = done ? 'شمارش از نو' : 'از نو';
      const credited = done;
      $('glow').textContent = credited ? 'فروغ ۷۱٪' : 'فروغ ۶۸٪';
      $('total').textContent = credited
        ? 'مجموعِ تو ۴۳ ساعت'
        : 'مجموعِ تو ۴۲ ساعت';
      $('pace').textContent = credited
        ? 'روند سالانه · ۲۵۶ ساعت'
        : 'روند سالانه · ۲۴۳ ساعت';
      grid.children[29].classList.toggle('lit', done);
    }
    $('add').disabled = left >= 3600;
    $('subtract').disabled = left <= 60;
    $('slit').setAttribute('aria-valuenow', Math.floor(s.progress * 100));
    roll(left, event);
    last = left;
    lastMode = mode;
    window.dispatchEvent(
      new CustomEvent('rowzane', { detail: { ...s, event } }),
    );
    send({ state: s, at: Date.now(), event });
  }
  function check() {
    if (mode !== 'running') return;
    if (remaining() > 0) {
      render('tick');
      return;
    }
    if (!document.hidden) play();
    set('completed', 0, document.hidden ? 'sync' : 'complete');
  }
  $('action').onclick = () => {
    if (mode === 'running') {
      check();
      if (mode === 'running') set('paused', remaining(), 'pause');
    } else if (mode !== 'completed')
      set('running', base, mode === 'idle' ? 'start' : 'resume');
  };
  function adjust(delta) {
    check();
    if (!['running', 'paused'].includes(mode)) return;
    const next = Math.min(3600, Math.max(60, Math.ceil(remaining()) + delta));
    set(mode === 'paused' && next === 3600 ? 'idle' : mode, next, 'adjust');
  }
  $('add').onclick = () => adjust(300);
  $('subtract').onclick = () => adjust(-300);
  const sheet = document.createElement('dialog');
  sheet.id = 'sheet';
  document.body.append(sheet);
  function dialog(title, message, label) {
    sheet.innerHTML = '<h2></h2><p></p><button>بماند</button><button></button>';
    sheet.querySelector('h2').textContent = title;
    sheet.querySelector('p').textContent = message;
    sheet.querySelector('button').hidden = !label;
    sheet.querySelector('button').onclick = () => sheet.close();
    sheet.lastChild.textContent = label || 'بازگشت';
    sheet.lastChild.onclick = () => {
      sheet.close();
      if (label) set('idle', 3600, 'reset');
    };
    sheet.showModal();
  }
  $('reset').onclick = () =>
    mode === 'completed'
      ? dialog(
          'امروز را از نو بشماریم؟',
          'روز روشنِ امروز پاک می‌شود و دوباره می‌توانی یک ساعتت را از ۶۰ دقیقه آغاز کنی.',
          'از نو بشمار',
        )
      : dialog(
          'از نو آغاز کنیم؟',
          'بخشی که تا اینجا رفتی پاک می‌شود و دوباره از ۶۰ می‌شماریم.',
          'از نو',
        );
  $('settings').onclick = () =>
    dialog('تنظیمات', 'در این پیش‌نمایش فقط صفحهٔ اصلی را می‌بینی.');
  $('proof').onclick = () =>
    dialog(
      'روزنگار',
      [
        $('total').textContent,
        $('glow').textContent,
        $('pace').textContent,
        'هر روز روشن به فروغت می‌افزاید و اگر روزی را جا بیندازی، فروغت کم‌سو می‌شود و یک‌باره خاموش نمی‌شود.',
      ].join('\n'),
    );
  function options(o) {
    const left = remaining();
    base = left;
    stamp = Date.now();
    speed = o.speed ?? speed;
    dust = o.dust ?? dust;
    reduced = o.reduced ?? reduced;
    chime = o.chime ?? chime;
  }
  window.addEventListener('message', ({ data, source }) => {
    if (!embedded || source !== parent || !data?.control) return;
    const o = data.control;
    options(o);
    if (o.mode) {
      set(
        o.mode === 'running' && o.seconds === 0 ? 'completed' : o.mode,
        o.seconds,
        'sync',
      );
      check();
    } else if (o.jump) set('running', 5, 'sync');
    else if (o.seek != null)
      set(
        o.seek === 0
          ? 'completed'
          : o.seek === 3600
          ? 'idle'
          : mode === 'running'
          ? 'running'
          : 'paused',
        o.seek,
        'sync',
      );
    else render('options');
  });
  motion.onchange = () => {
    reduced = motion.matches;
    render('options');
  };
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      if (mode === 'running' && remaining() <= 0) set('completed', 0, 'sync');
      else render('sync');
    }
  });
  document.addEventListener('keydown', e => {
    if (
      embedded &&
      ['ArrowLeft', 'ArrowRight', 'Escape', 'h', 'H'].includes(e.key) &&
      !sheet.open
    )
      send({ key: e.key });
  });
  let lastTap = 0;
  document.addEventListener('pointerdown', e => {
    if (e.target.closest('button,dialog')) return;
    if (Date.now() - lastTap < 360) send({ key: 'h' });
    lastTap = Date.now();
  });
  render('sync');
  send({ ready: true, design: document.documentElement.dataset.design });
  setInterval(check, 80);
})();
