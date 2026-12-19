(() => {
  const $ = id => document.getElementById(id);
  const frame = $('phone');
  const body = document.body;
  const sound = new Audio('audio/santur.wav');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let ready = false;
  let speed = 1;
  const lights = ['glow', 'lens', 'veil'];
  const initial = new URLSearchParams(location.search);
  let version = initial.get('version') === 'classic' ? 'classic' : 'refined';
  let light = lights.find(name => name === initial.get('light')) || 'lens';
  const post = msg => frame.contentWindow.postMessage(msg, '*');
  const send = (extra = {}) => {
    if (ready)
      post({
        control: {
          speed: $('freeze').checked ? 0 : speed,
          reduced: $('reduced').checked,
          ...extra,
        },
      });
  };
  function updateUrl() {
    const url = new URL(location.href);
    url.searchParams.set('version', version);
    url.searchParams.set('light', light);
    try {
      history.replaceState(null, '', url);
    } catch {}
  }
  function reflectLight() {
    for (const b of $('lights').children) {
      b.disabled = version === 'classic';
      b.setAttribute('aria-pressed', b.value === light);
    }
  }
  function select(name) {
    version = name;
    for (const b of $('versions').children)
      b.setAttribute('aria-pressed', b.value === name);
    reflectLight();
    if (ready) post({ version, light });
    updateUrl();
  }
  function selectLight(name) {
    if (version === 'classic' || name === light) return;
    light = name;
    reflectLight();
    if (ready) post({ light });
    updateUrl();
  }
  function rate(n) {
    speed = n;
    for (const b of $('rates').children)
      b.setAttribute('aria-pressed', +b.value === speed);
  }
  function drawer(open) {
    body.classList.toggle('open', open);
    $('tools').setAttribute('aria-expanded', open);
  }
  function hide(clean) {
    drawer(false);
    body.classList.toggle('clean', clean);
    if (clean) frame.focus();
  }
  function key(k) {
    if (k === 'ArrowLeft') select('classic');
    if (k === 'ArrowRight') select('refined');
    if (k === 'Escape') hide(false);
    if (k.toLowerCase() === 'h') hide(!body.classList.contains('clean'));
    if (k.toLowerCase() === 'f')
      selectLight(lights[(lights.indexOf(light) + 1) % lights.length]);
  }
  function stop() {
    sound.pause();
    sound.currentTime = 0;
    $('listen').querySelector('span').textContent = 'Listen';
  }
  function play() {
    stop();
    $('notice').textContent = '';
    sound.play().catch(e => {
      if (e.name !== 'AbortError')
        $('notice').textContent = 'Tap Listen to enable browser audio.';
    });
  }
  sound.onplaying = () =>
    ($('listen').querySelector('span').textContent = 'Stop');
  sound.onended = stop;
  $('listen').onclick = () => (sound.paused ? play() : stop());
  const vibration = {
    start: 26,
    pause: 10,
    resume: 16,
    adjust: 6,
    complete: [18, 85, 15],
  };
  $('vibration').hidden = typeof navigator.vibrate !== 'function';
  function showTime(elapsed) {
    const time = [Math.floor(elapsed / 60), elapsed % 60]
      .map(n => String(n).padStart(2, '0'))
      .join(':');
    $('time').value = time;
    $('timeline').value = elapsed;
    $('timeline').setAttribute('aria-valuetext', time + ' elapsed');
    $('timeline').style.setProperty('--pct', elapsed / 36 + '%');
  }
  function seek(elapsed) {
    stop();
    showTime(elapsed);
    send({ seek: 3600 - elapsed });
  }
  $('timeline').oninput = e => seek(+e.target.value);
  for (const b of $('stops').children) b.onclick = () => seek(+b.value * 60);
  for (const b of $('versions').children)
    b.onclick = () => {
      select(b.value);
      drawer(false);
    };
  for (const b of $('lights').children) b.onclick = () => selectLight(b.value);
  for (const b of $('rates').children)
    b.onclick = () => {
      rate(+b.value);
      $('freeze').checked = false;
      send();
    };
  $('jump').onclick = () => {
    stop();
    rate(1);
    $('freeze').checked = false;
    send({ jump: true });
    drawer(false);
  };
  $('reset').onclick = () => {
    rate(1);
    $('freeze').checked = false;
    seek(0);
    drawer(false);
  };
  $('freeze').onchange = $('reduced').onchange = () => send();
  $('reduced').checked = reduced.matches;
  reduced.onchange = () => {
    $('reduced').checked = reduced.matches;
    send();
  };
  $('tools').onclick = () => drawer(!body.classList.contains('open'));
  $('clean').onclick = $('hide').onclick = () => hide(true);
  $('full').onclick = async () => {
    try {
      await document.documentElement.requestFullscreen();
    } catch {}
    hide(true);
  };
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement) hide(false);
  });
  document.addEventListener('keydown', e => {
    if (
      e.altKey ||
      e.metaKey ||
      e.ctrlKey ||
      (e.repeat && e.key.toLowerCase() === 'f') ||
      (e.target.matches('input[type=range]') && e.key.startsWith('Arrow'))
    )
      return;
    key(e.key);
  });
  window.addEventListener('message', ({ source, data }) => {
    if (source !== frame.contentWindow || !data?.rowzane) return;
    if (data.ready) {
      ready = true;
      select(version);
      seek(2700);
    } else if (data.key) key(data.key);
    else if (data.play && !document.hidden) play();
    else if (data.state) {
      if (!$('timeline').matches(':active'))
        showTime(3600 - data.state.remaining);
      if (
        $('touch').checked &&
        !document.hidden &&
        Object.hasOwn(vibration, data.event)
      )
        navigator.vibrate(vibration[data.event]);
    }
  });
  select(version);
  frame.src = 'refinement/index.html';
})();
