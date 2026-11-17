/* Rewards: spend points on real treats you choose.
   Built on contingency management / token economies (rewards earned for target
   behaviours, strong evidence for cutting down alcohol) and the goal-gradient
   effect (a visible "saving for" goal makes you speed up as it gets close).
   Spending points never lowers your level: levels use total points earned. */
(() => {
  const S = () => Store.state, q = Store.q;
  const R = () => {
    const s = S();
    if (!s.rewards) s.rewards = { items: [], claims: [], spent: 0 };
    return s.rewards;
  };
  const TIERS = [ // about 1 good day, 1 week, 1 month of points
    { id: 'small', name: 'Small', cost: 150 },
    { id: 'medium', name: 'Medium', cost: 750 },
    { id: 'big', name: 'Big', cost: 3000 }
  ];
  const IDEAS = {
    small: ['A fancy coffee', 'A new album or song', 'An hour of a game or build, guilt-free', 'A long bath with something nice', 'A really good dessert'],
    medium: ['A new book or video game', 'A building set or model kit', 'New workout gear', 'A movie at the cinema'],
    big: ['A massage', 'A day trip somewhere new', 'A bigger build project', 'Something from my wishlist']
  };
  const tierOf = cost => cost >= 2000 ? 'big' : cost >= 500 ? 'medium' : 'small';

  const balance = () => Math.max(0, S().profile.xp - R().spent);
  /* points a day lately: average of active days in the last 14 */
  function pace() {
    const days = U.lastDays(14).map(d => S().xpLog[d] || 0).filter(v => v > 0);
    return days.length >= 3 ? Math.round(U.avg(days)) : 120;
  }
  const daysTo = need => Math.max(1, Math.ceil(need / pace()));
  const goal = () => R().items.find(i => i.goal) || null;
  const fmt = n => Math.round(n).toLocaleString();

  App.rewards = {
    balance, pace,
    /* one line on Today: what you're saving for, or what you can claim */
    todayLine() {
      const r = R(), b = balance();
      if (!r.items.length) return `<a class="reward-line" href="#/rewards"><span class="grow"><b>Turn points into real treats</b><span>You have ${fmt(b)} points to spend. Set up your rewards.</span></span>${chev()}</a>`;
      const g = goal(), can = r.items.filter(i => i.cost <= b).sort((a, c) => c.cost - a.cost)[0];
      if (g && g.cost <= b) return `<a class="reward-line ready" href="#/rewards"><span class="grow"><b>You can claim: ${U.esc(g.name)}</b><span>${fmt(b)} points to spend</span></span>${chev()}</a>`;
      if (g) return `<a class="reward-line" href="#/rewards"><span class="grow"><b>Saving for: ${U.esc(g.name)}</b><span>${fmt(b)} of ${fmt(g.cost)} points · about ${plural(daysTo(g.cost - b), 'day')} to go</span><i class="rbar"><i style="width:${Math.min(100, b / g.cost * 100).toFixed(1)}%"></i></i></span>${chev()}</a>`;
      return `<a class="reward-line${can ? ' ready' : ''}" href="#/rewards"><span class="grow"><b>${can ? `You can claim: ${U.esc(can.name)}` : 'Rewards'}</b><span>${fmt(b)} points to spend${can ? '' : '. Pick one to save for.'}</span></span>${chev()}</a>`;
    }
  };
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const chev = () => I.right.replace('<svg', '<svg class="chev"');

  /* ---------- the page ---------- */
  App.views.rewards = () => {
    const r = R(), b = balance(), g = goal(), sv = q.savings();
    const row = i => {
      const ok = i.cost <= b, pct = Math.min(100, b / i.cost * 100);
      return `<div class="item" style="align-items:flex-start;flex-wrap:wrap">
        <button class="pin ${i.goal ? 'on' : ''}" data-act="rwGoal" data-id="${i.id}" aria-pressed="${!!i.goal}" aria-label="${i.goal ? 'Saving for this' : 'Save for this'}">${i.goal ? 'Saving' : 'Save for'}</button>
        <button class="grow" data-act="rwEdit" data-id="${i.id}" style="text-align:left;min-width:0">
          <span class="t" style="display:block;white-space:normal">${U.esc(i.name)}</span>
          <span class="s" style="display:block">${fmt(i.cost)} points${ok ? '' : ` · ${fmt(i.cost - b)} to go, about ${plural(daysTo(i.cost - b), 'day')}`}${i.price ? ` · costs about ${U.money(i.price)}` : ''}</span>
          ${ok ? '' : `<i class="rbar"><i style="width:${pct.toFixed(1)}%"></i></i>`}
          ${i.price && sv.money >= i.price ? '<span class="s" style="display:block;color:var(--good)">Your drink savings would cover this</span>' : ''}
        </button>
        ${ok ? `<button class="btn sm" data-act="rwClaim" data-id="${i.id}">Claim</button>` : ''}
      </div>`;
    };
    const claims = r.claims.slice().reverse();
    return `
    <a class="back" href="#/home">${I.back} Today</a>
    <h1 style="margin:4px 0 4px">Rewards</h1>
    <p class="muted">Spend your points on real treats you choose.</p>

    <div class="card" style="margin-top:16px">
      <div class="big num" style="font-family:var(--round);font-weight:var(--head-weight);font-size:44px;line-height:1">${fmt(b)}</div>
      <div style="font-weight:700;margin-top:4px">points to spend</div>
      <p class="small muted" style="margin-top:8px">Lately you earn about ${fmt(pace())} points a day. A full day of all 5 is about 145. Spending points doesn't lower your level.</p>
    </div>

    ${g ? `<section class="sec"><div class="sec-head"><h2>Saving for</h2></div>
      <div class="card"><div style="font-weight:700;font-size:18px">${U.esc(g.name)}</div>
        ${g.cost <= b ? `<p class="small" style="margin-top:4px">You have enough points. Claim it, then really have it.</p><button class="btn block" style="margin-top:12px" data-act="rwClaim" data-id="${g.id}">Claim ${U.esc(g.name)}</button>`
        : `<p class="small muted" style="margin-top:4px">${fmt(b)} of ${fmt(g.cost)} points · about ${plural(daysTo(g.cost - b), 'day')} to go at your pace</p><i class="rbar big"><i style="width:${Math.min(100, b / g.cost * 100).toFixed(1)}%"></i></i>`}
      </div></section>` : ''}

    <section class="sec">
      <div class="sec-head"><h2>Your rewards</h2><button data-act="rwEdit">Add</button></div>
      ${r.items.length ? `<div class="list">${r.items.slice().sort((a, c) => a.cost - c.cost).map(row).join('')}</div>
        ${!g ? '<p class="fine" style="margin-top:8px">Tap "Save for" on one reward to see it on Today.</p>' : ''}`
      : `<div class="card"><p class="small muted">Add a few rewards at different sizes: something small for a good day, something medium for a good week, and something big to work towards.</p>
        <button class="btn block" style="margin-top:12px" data-act="rwStarter">Add 3 suggested rewards</button>
        <button class="btn block secondary" style="margin-top:8px" data-act="rwEdit">Add my own</button></div>`}
    </section>

    ${claims.length ? `<section class="sec"><div class="sec-head"><h2>Treats you've had</h2><span class="small muted">${claims.length}</span></div>
      <div class="list">${claims.slice(0, 20).map(c => `<div class="item compact"><span class="grow"><span class="t" style="display:block">${U.esc(c.name)}</span><span class="s" style="display:block">${U.pretty(c.date)} · ${fmt(c.cost)} points</span></span></div>`).join('')}</div></section>` : ''}

    <section class="sec">
      <div class="note-card"><b>How to make it work</b>Pick rewards you really want, and not alcohol. Only claim a reward when you have the points, and then actually have it soon. Keep one reward you are saving for, so you can see it getting closer.</div>
    </section>`;
  };

  /* ---------- actions ---------- */
  const uid = () => U.uid();
  App.act.rwStarter = () => {
    const r = R();
    r.items.push(
      { id: uid(), name: IDEAS.small[0], cost: 150 },
      { id: uid(), name: IDEAS.medium[1], cost: 750, goal: true },
      { id: uid(), name: IDEAS.big[0], cost: 3000 }
    );
    Store.save(); App.refresh();
    UI.toast('Added 3 rewards. Tap any to change it.');
  };
  App.act.rwGoal = el => {
    const r = R(), it = r.items.find(i => i.id === el.dataset.id); if (!it) return;
    const on = !it.goal;
    r.items.forEach(i => { i.goal = false; });
    it.goal = on;
    Store.save(); App.refresh();
  };
  App.act.rwEdit = el => {
    const r = R(), id = el && el.dataset && el.dataset.id, it = id && r.items.find(i => i.id === id);
    let cost = it ? it.cost : 150;
    const body = UI.sheet(`<h2>${it ? 'Edit reward' : 'Add a reward'}</h2>
      <div class="stack" style="margin-top:14px">
        <label class="field"><span>Reward</span><input class="input" id="rw-name" maxlength="60" value="${it ? U.esc(it.name) : ''}" placeholder="e.g. A new book"></label>
        <div><div class="label" style="margin-top:0">Size</div>
          <div class="seg" id="rw-tier">${TIERS.map(t => `<button data-c="${t.cost}" class="${tierOf(cost) === t.id ? 'on' : ''}">${t.name}</button>`).join('')}</div>
          <p class="fine" id="rw-about" style="margin-top:6px"></p></div>
        <label class="field"><span>Points</span><input class="input" id="rw-cost" type="number" inputmode="numeric" min="10" max="100000" step="10" value="${cost}"></label>
        <label class="field"><span>What it costs in money (optional)</span><input class="input" id="rw-price" type="number" inputmode="decimal" min="0" max="100000" step="1" value="${it && it.price ? it.price : ''}" placeholder="e.g. 30"></label>
        <div id="rw-ideas"></div>
        <button class="btn block" id="rw-save">Save</button>
        ${it ? '<button class="btn block danger" id="rw-del">Delete</button>' : ''}
        <button class="link-btn" data-act="closeSheet">Cancel</button>
      </div>`);
    const costIn = body.querySelector('#rw-cost');
    const sync = () => {
      const c = +costIn.value || 0, t = tierOf(c);
      body.querySelectorAll('#rw-tier button').forEach(b => b.classList.toggle('on', tierOf(+b.dataset.c) === t));
      body.querySelector('#rw-about').textContent = c ? `${c.toLocaleString()} points is about ${plural(daysTo(c), 'day')} of points at your pace.` : '';
      body.querySelector('#rw-ideas').innerHTML = it ? '' : `<div class="label" style="margin-top:0">Ideas</div><div class="chips">${IDEAS[t].map(n => `<button class="chip wrapchip" data-idea="${U.esc(n)}">${n}</button>`).join('')}</div>`;
    };
    body.querySelector('#rw-tier').onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; costIn.value = b.dataset.c; sync(); };
    costIn.oninput = sync;
    body.querySelector('#rw-ideas').onclick = e => { const b = e.target.closest('[data-idea]'); if (b) body.querySelector('#rw-name').value = b.dataset.idea; };
    sync();
    body.querySelector('#rw-save').onclick = () => {
      const name = body.querySelector('#rw-name').value.trim(), c = Math.round(+costIn.value), price = +body.querySelector('#rw-price').value || 0;
      if (!name) return UI.toast('Write the reward first');
      if (!(c >= 10)) return UI.toast('Set at least 10 points');
      if (/\b(wine|beer|drink|alcohol|bottle|cocktail|spirits?)\b/i.test(name) && !/alcohol-free|non-alcoholic|0%/i.test(name)) {
        if (!confirm('This looks like an alcohol reward. Rewards work best when they are not alcohol. Save it anyway?')) return;
      }
      if (it) Object.assign(it, { name, cost: c, price });
      else r.items.push({ id: uid(), name, cost: c, price, goal: !r.items.some(i => i.goal) });
      UI.closeSheet(); Store.save(); App.refresh();
    };
    const del = body.querySelector('#rw-del');
    if (del) del.onclick = () => { if (!confirm('Delete this reward?')) return; r.items = r.items.filter(i => i.id !== id); UI.closeSheet(); Store.save(); App.refresh(); };
  };
  App.act.rwClaim = el => {
    const r = R(), it = r.items.find(i => i.id === el.dataset.id); if (!it) return;
    const b = balance();
    if (it.cost > b) return UI.toast(`You need ${fmt(it.cost - b)} more points`);
    const body = UI.sheet(`<div class="center"><h2>Claim this reward?</h2>
      <p style="font-size:20px;font-weight:700;margin-top:8px">${U.esc(it.name)}</p>
      <p class="muted" style="margin-top:6px">${fmt(it.cost)} points. You'll have ${fmt(b - it.cost)} left. Your level stays the same.</p></div>
      <button class="btn block" style="margin-top:18px" id="rw-yes">Claim it</button>
      <button class="link-btn" style="width:100%;margin-top:4px" data-act="closeSheet">Not yet</button>`);
    body.querySelector('#rw-yes').onclick = () => {
      r.spent += it.cost;
      r.claims.push({ id: it.id, name: it.name, cost: it.cost, date: U.today(), ts: Date.now() });
      it.goal = false;
      UI.closeSheet();
      U.buzz([30, 50, 30, 50, 60]);
      if (UI.confetti && S().settings.motion !== false) UI.confetti();
      App.commit();
      UI.toast(`Enjoy it: ${it.name}. You earned it.`);
      if (r.items.length > 1) setTimeout(() => UI.toast('Pick your next reward to save for.'), 2600);
    };
  };
})();
