// One comparison clock, independent art directions. No network or app state.
const $ = id => document.getElementById(id);
const body = document.body,
  frame = $('phone'),
  variants = ['crack', 'filament', 'horizon'];
const query = new URLSearchParams(location.search);
const sound = new Audio();
$('touchChoice').hidden = typeof navigator.vibrate !== 'function';
function tactile(event) {
  const patterns = {
    start: 26,
    resume: 16,
    pause: 10,
    adjust: 6,
    complete: [18, 85, 15],
  };
  if ($('touch').checked && !document.hidden && Object.hasOwn(patterns, event))
    navigator.vibrate(patterns[event]);
}
let variant,
  ready = false,
  snapshot,
  at,
  speed = 1;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
$('reduced').checked = reduced.matches;
reduced.onchange = () => {
  $('reduced').checked = reduced.matches;
  send();
};
function send(extra = {}) {
  if (ready)
    frame.contentWindow.postMessage(
      {
        control: {
          speed,
          reduced: $('reduced').checked,
          dust: $('dust').checked,
          chime: $('chime').value,
          ...extra,
        },
      },
      '*',
    );
}
function stop() {
  sound.pause();
  sound.currentTime = 0;
  $('play').textContent = '▷　Listen';
}
function listen() {
  stop();
  $('notice').textContent = '';
  sound.src = 'audio/' + $('chime').value + '.wav';
  sound.play().catch(e => {
    if (e.name !== 'AbortError')
      $('notice').textContent = 'Tap Listen to enable browser audio.';
  });
}
sound.onplaying = () => {
  $('play').textContent = '◻　Stop';
};
sound.onended = stop;
$('play').onclick = () => (sound.paused ? listen() : stop());
$('chime').onchange = () => {
  stop();
  send();
};
$('jump').onclick = () => {
  stop();
  changeSpeed(1);
  send({ jump: true });
  body.classList.remove('open');
};
function changeSpeed(n) {
  speed = n;
  for (const button of $('speeds').children)
    button.setAttribute('aria-pressed', +button.value === speed);
  send();
}
for (const b of $('speeds').children) b.onclick = () => changeSpeed(+b.value);
changeSpeed(1);
$('dust').onchange = $('reduced').onchange = () => send();
$('timeline').oninput = e => {
  stop();
  send({ seek: 3600 - Number(e.target.value) });
};
$('reset').onclick = () => {
  stop();
  changeSpeed(1);
  send({ seek: 3600 });
};
function controls() {
  body.classList.toggle('clean');
  body.classList.remove('open');
}
$('hide').onclick = controls;
$('name').onclick = () =>
  matchMedia('(max-width:768px)').matches
    ? body.classList.toggle('open')
    : controls();
$('tools').onclick = $('close').onclick = () => body.classList.toggle('open');
$('full').onclick = async () => {
  if (document.fullscreenElement) {
    await document.exitFullscreen();
    return;
  }
  try {
    await document.documentElement.requestFullscreen();
  } catch {}
  body.classList.add('clean');
  body.classList.remove('open');
};
function switchTo(key) {
  if (key === variant) return;
  ready = false;
  variant = key;
  const i = variants.indexOf(key);
  $('name').textContent =
    '0' + (i + 1) + '　The ' + key[0].toUpperCase() + key.slice(1);
  for (const b of $('studies').children)
    b.setAttribute('aria-pressed', b.value === variant);
  const url = new URL(location.href);
  url.searchParams.set('variant', variant);
  try {
    history.replaceState(null, '', url);
  } catch {
    location.hash = key;
  }
  frame.src = key + '/index.html';
}
const cycle = step =>
  switchTo(variants[(variants.indexOf(variant) + step + 3) % 3]);
$('prev').onclick = () => cycle(-1);
$('next').onclick = () => cycle(1);
for (const b of $('studies').children) b.onclick = () => switchTo(b.value);
function keypress(key) {
  if (key === 'ArrowLeft') cycle(-1);
  if (key === 'ArrowRight') cycle(1);
  if (key === 'h' || key === 'H') controls();
  if (key === 'Escape') body.classList.remove('open', 'clean');
}
window.onkeydown = e => {
  if (
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    (!e.target.matches('input,select,textarea,[contenteditable]') ||
      e.key === 'Escape' ||
      e.key.toLowerCase() === 'h')
  )
    keypress(e.key);
};
window.onmessage = ({ source, data }) => {
  if (source !== frame.contentWindow || !data?.rowzane) return;
  if (data.ready) {
    if (data.design !== variant) return;
    ready = true;
    if (!snapshot) return send();
    const seconds = Math.max(
      0,
      (1 - snapshot.progress) * 3600 -
        (snapshot.mode === 'running'
          ? ((Date.now() - at) * snapshot.speed) / 1000
          : 0),
    );
    send({ mode: snapshot.mode, seconds: Math.round(seconds * 1000) / 1000 });
  } else if (data.key) keypress(data.key);
  else if (data.play) listen();
  else if (ready && data.state) {
    tactile(data.event);
    snapshot = data.state;
    at = data.at;
    const elapsed = 3600 - snapshot.remaining;
    if (!$('timeline').matches(':active')) $('timeline').value = elapsed;
    $('readout').textContent =
      [Math.floor(elapsed / 60), elapsed % 60]
        .map(n => String(n).padStart(2, '0'))
        .join(':') + ' / 60:00';
  }
};
const initial = location.hash.slice(1) || query.get('variant');
switchTo(variants.includes(initial) ? initial : 'crack');
