// Only change presentation. Keep the timer, dialogs and playback in place.
(() => {
  const embedded = parent !== window;
  const scene = document.body.dataset;

  // Keep the action slot in flow when the message replaces the digits.
  function placeMessage() {
    const slot =
      scene.version === 'classic' ? '.primary-action' : '.countdown-row';
    document.querySelector(slot).append(document.getElementById('completed'));
  }
  placeMessage();

  function chooseVersion(version) {
    if (!['classic', 'refined'].includes(version) || scene.version === version)
      return;
    scene.version = version;
    placeMessage();
    window.dispatchEvent(new Event('versionchange'));
  }

  function chooseLight(light) {
    if (!lights.includes(light) || scene.light === light) return;
    scene.light = light;
    window.dispatchEvent(new Event('lightchange'));
  }

  window.addEventListener('message', ({ source, data }) => {
    if (!embedded || source !== parent || !data) return;
    chooseLight(data.light);
    chooseVersion(data.version);
  });

  const lights = ['glow', 'lens', 'veil'];
  const initial = new URLSearchParams(location.search);
  chooseLight(lights.find(name => name === initial.get('light')) || 'lens');
  if (!embedded) chooseVersion(initial.get('version'));

  document.addEventListener('keydown', e => {
    if (document.querySelector('dialog[open]')) return;
    if (!embedded && e.key === 'ArrowLeft') chooseVersion('classic');
    if (!embedded && e.key === 'ArrowRight') chooseVersion('refined');
    if (
      e.key.toLowerCase() !== 'f' ||
      e.repeat ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey
    )
      return;
    if (embedded) {
      parent.postMessage({ rowzane: true, key: e.key }, '*');
    } else if (scene.version === 'refined') {
      chooseLight(lights[(lights.indexOf(scene.light) + 1) % lights.length]);
      const url = new URL(location.href);
      url.searchParams.set('light', scene.light);
      try {
        history.replaceState(null, '', url);
      } catch {}
    }
  });
})();
