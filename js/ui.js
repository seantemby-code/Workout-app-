/* Toasts, bottom sheets, celebration dialog, bar charts */
const UI = (() => {
  const toastsEl = () => document.getElementById('toasts');

  function toast(text) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.setAttribute('role', 'status');
    el.textContent = text;
    const box = toastsEl();
    while (box.children.length) box.firstChild.remove();
    box.appendChild(el);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 260); }, 1700);
  }

  let sheetClose = null;
  function sheet(html, { onClose } = {}) {
    closeSheet();
    const root = document.getElementById('sheet-root');
    root.innerHTML = `<div class="sheet-backdrop" data-act="closeSheet"></div><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div><div class="sheet-body">${html}</div></div>`;
    sheetClose = onClose || null;
    document.body.style.overflow = 'hidden';
    const first = root.querySelector('input[type="text"], input:not([type])');
    if (first) setTimeout(() => first.focus({ preventScroll: true }), 260);
    return root.querySelector('.sheet-body');
  }
  function sheetBody() { return document.querySelector('#sheet-root .sheet-body'); }
  function closeSheet() {
    const root = document.getElementById('sheet-root');
    if (!root.innerHTML) return;
    root.innerHTML = '';
    document.body.style.overflow = '';
    const cb = sheetClose; sheetClose = null; cb && cb();
  }

  function celebrate({ title, sub = '', badge = '', icon = '', color = 'var(--move)', button = 'Nice', onDone }) {
    const el = document.createElement('div');
    el.className = 'celebrate';
    el.innerHTML = `<div class="box" role="alertdialog" aria-modal="true" aria-label="${U.esc(title)}"><div class="ic" style="--c:${color}">${icon || U.esc(badge)}</div><h1>${title}</h1><p>${sub}</p><button class="btn block">${button}</button></div>`;
    el.querySelector('button').onclick = () => { el.remove(); onDone && onDone(); };
    document.body.appendChild(el);
    el.querySelector('button').focus();
    if (Store.state.settings.sound) { U.beep(660, .1); setTimeout(() => U.beep(990, .16), 120); }
    U.buzz([30, 40, 30]);
  }
  function confetti() { /* intentionally calm: no confetti */ }

  /* items: [{key, v, text, color, faded}] */
  /* labels: optional array of axis labels (defaults to the day letter); label: what the chart shows, for screen readers */
  function chart(items, { max, goal, goalLabel = '', height = 110, color = 'var(--text)', labels, label } = {}) {
    const m = max || Math.max(1, ...items.map(i => i.v || 0));
    const t = U.today();
    return `<div class="chart" style="--c:${color}" role="img" aria-label="${label || `Last ${items.length} days`}"><div class="bars" style="--h:${height}px">
      ${goal ? `<div class="goal" style="bottom:${(goal / m) * 100}%"><span>${goalLabel}</span></div>` : ''}
      ${items.map(i => `<div class="slot"><div class="b ${i.v ? '' : 'empty'}" style="height:${i.v ? Math.max((i.v / m) * 100, 4) : 3}%;${i.color ? `background:${i.color};` : ''}${i.faded ? 'opacity:.35' : ''}">${i.text !== undefined ? `<span>${i.text}</span>` : ''}</div></div>`).join('')}
    </div><div class="days">${items.map((i, n) => `<span class="${i.key === t ? 'today' : ''}">${labels ? labels[n] : U.dow(i.key)[0]}</span>`).join('')}</div></div>`;
  }

  return { chart, toast, sheet, sheetBody, closeSheet, confetti, celebrate };
})();
