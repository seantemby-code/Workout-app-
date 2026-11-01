/* Toasts, bottom sheets, celebrations */
const UI = (() => {
  const toastsEl = () => document.getElementById('toasts');

  function toast(text, color = '#e8a93a') {
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<span class="burst">${Art.burst(color)}</span><span>${text}</span>`;
    const box = toastsEl();
    while (box.children.length >= 3) box.firstChild.remove();
    box.appendChild(el);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 320); }, 2400);
  }

  let sheetClose = null;
  function sheet(html, { onClose } = {}) {
    closeSheet();
    const root = document.getElementById('sheet-root');
    root.innerHTML = `<div class="sheet-backdrop" data-act="closeSheet"></div><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div><div class="sheet-body">${html}</div></div>`;
    sheetClose = onClose || null;
    document.body.style.overflow = 'hidden';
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

  function confetti(n = 70) {
    const box = document.createElement('div');
    box.className = 'confetti';
    const cols = ['#e8a93a', '#d9622b', '#2f9a8f', '#9aa63f', '#cf5d4f', '#f4ecdc', '#79b1c2'];
    const shapes = ['', 'sq', 'half'];
    for (let i = 0; i < n; i++) {
      const p = document.createElement('i');
      p.className = shapes[i % 3];
      p.style.left = Math.random() * 100 + 'vw';
      p.style.background = cols[i % cols.length];
      p.style.animationDuration = 1.8 + Math.random() * 1.8 + 's';
      p.style.animationDelay = Math.random() * .5 + 's';
      const s = 6 + Math.random() * 8; p.style.width = s + 'px'; if (!p.className) p.style.height = s + 'px';
      box.appendChild(p);
    }
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 4200);
  }

  function celebrate({ title, sub = '', badge = '', color = '#e8a93a', button = 'Keep going', onDone }) {
    const el = document.createElement('div');
    el.className = 'celebrate';
    el.innerHTML = `<div class="fade-in">${Art.bigBurst(color, badge)}<h1>${title}</h1><p class="muted" style="margin:8px auto 22px;max-width:320px">${sub}</p><button class="btn">${button}</button></div>`;
    el.querySelector('button').onclick = () => { el.remove(); onDone && onDone(); };
    document.body.appendChild(el);
    confetti();
    if (Store.state.settings.sound) { U.beep(660, .12); setTimeout(() => U.beep(880, .12), 130); setTimeout(() => U.beep(1175, .2), 260); }
    U.buzz([30, 40, 60]);
  }

  /* items: [{key, v, text, color, faded}] */
  function chart(items, { max, goal, goalLabel = '', height = 130, color = 'var(--accent)' } = {}) {
    const m = max || Math.max(1, ...items.map(i => i.v || 0));
    const t = U.today();
    return `<div class="chart" style="--c:${color}"><div class="bars" style="--h:${height}px">
      ${goal ? `<div class="goal" style="bottom:${(goal / m) * 100}%"><span>${goalLabel}</span></div>` : ''}
      ${items.map(i => `<div class="slot"><div class="b ${i.v ? '' : 'empty'}" style="height:${i.v ? Math.max((i.v / m) * 100, 3) : 2}%;${i.color ? `background:${i.color};` : ''}${i.faded ? 'opacity:.35' : ''}">${i.text !== undefined ? `<span>${i.text}</span>` : ''}</div></div>`).join('')}
    </div><div class="days">${items.map(i => `<span class="${i.key === t ? 'today' : ''}">${U.dow(i.key)[0]}</span>`).join('')}</div></div>`;
  }

  return { chart, toast, sheet, sheetBody, closeSheet, confetti, celebrate };
})();
