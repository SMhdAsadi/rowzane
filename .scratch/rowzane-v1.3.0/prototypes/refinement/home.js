(() => {
  const byId = id => document.getElementById(id);
  const settings = byId('settings');
  const proof = byId('proof');
  const glow = byId('glow');
  const pace = byId('pace');
  const paceWindow = byId('pace-window');

  // Align the fixture's 20 lit historical days with its pace summary.
  byId('grid').children[26].classList.remove('lit');

  // Saturday-first rows. The two months share a week but have separate columns.
  Array.from(byId('grid').children)
    .slice(0, 30)
    .forEach((tile, index) => {
      const offset = index + 4;
      const column = 1 + Math.floor(offset / 7) + (index >= 4 ? 2 : 0);
      tile.style.gridArea = (offset % 7) + 1 + ' / ' + column;
    });

  function formatMetric(node, label, value) {
    // The preview dialog also uses the text of these nodes.
    const prefix = document.createElement('span');
    prefix.className = 'visually-hidden';
    prefix.setAttribute('aria-hidden', 'true');
    prefix.textContent = label + ' ';
    node.replaceChildren(prefix, value);
  }

  function updateHome({ mode, event }) {
    const running = mode === 'running';
    settings.disabled = proof.disabled = running;

    if (event === 'start') document.body.dataset.focusEntry = 'start';
    else if (!running || event === 'sync')
      delete document.body.dataset.focusEntry;

    if (glow.firstElementChild) return;
    const completed = mode === 'completed';
    formatMetric(glow, 'فروغ', completed ? '۷۱٪' : '۶۸٪');
    formatMetric(
      pace,
      'روند سالانه',
      completed ? '۲۵۶ ساعت در سال' : '۲۴۳ ساعت در سال',
    );
    paceWindow.textContent = (completed ? '۲۱' : '۲۰') + ' از ۳۰ روز گذشته';
  }

  window.addEventListener('rowzane', ({ detail }) => updateHome(detail));
  updateHome(window.rowzane.state());
})();
