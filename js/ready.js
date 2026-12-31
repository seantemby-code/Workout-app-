/* Getting ready + step-down plan, for people who should see a doctor before cutting down.
   S().mode: 'normal' = own goals
             'ready'  = no limits, no alcohol-free goals, no points for not drinking; points for logging, cards, seeing a GP
             'plan'   = weekly max steps down using numbers agreed with a GP (S().gpPlan)
   The app never suggests a pace: every number in the plan is typed in by the person.
   Limits are read through q.limit(), q.dayLimit() and q.dryOk() in store.js. */
(() => {
  const S = () => Store.state, q = Store.q;
  const R = () => S().ready || (S().ready = {});
  const chev = () => I.right.replace('<svg', '<svg class="chev"');
  const f1 = n => +(+n).toFixed(1);
  const LAST = { week: 'In the last week', month: 'In the last month', longer: 'Longer ago', unsure: 'I can\'t remember' };
  const FELT = { fine: 'Physically fine', bad: 'Shaky, sweaty, sick or very anxious', unsure: 'Not sure' };
  const loggedDays = () => U.lastDays(14).filter(d => S().drinks[d] !== undefined);
  const usual = () => R().perDay ? f1(R().perDay * R().days) : 0;

  const steps = () => {
    const r = R(), n = Math.min(7, loggedDays().length);
    return [
      { done: !!(S().safety && S().safety.answers), t: 'Answer the safety questions', s: 'Four quick questions', act: 'evSafety' },
      { done: !!r.perDay, t: 'Note what\'s usual for you', s: usual() ? `About ${usual()} standard drinks a week` : 'So your GP has a starting point', act: 'rdUsual' },
      { done: !!r.booked, t: 'Book a GP', s: r.booked ? 'Booked. That was a big step.' : 'Tap once it\'s booked. +30 XP', act: 'rdBooked' },
      { done: n >= 7, t: 'Log 7 days', s: `${n} of 7 so far. Any number counts, +10 XP each`, act: 'go', to: 'sip' }
    ];
  };

  App.ready = {
    /* short card for Today, Alcohol and Evening cards */
    card() {
      if (S().mode !== 'ready') return '';
      const st = steps(), next = st.find(x => !x.done);
      return `<section class="sec"><a class="card row" href="#/ready" style="gap:12px"><span class="grow"><span style="display:block;font-weight:700">Getting ready · ${st.filter(x => x.done).length} of ${st.length}</span><span class="small muted" style="display:block">${next ? `Next: ${next.t.toLowerCase().replace('gp', 'GP')}.` : 'All set for your GP visit.'} Don't stop drinking suddenly.</span></span>${chev()}</a></section>`;
    },
    /* after any day is logged */
    logged(day, n) {
      if (S().mode === 'ready') Game.award(`rlog:${day}`, 10, 'Logged honestly');
      if (n === 0 && S().mode !== 'normal') askFelt(day);
    },
    start() {
      S().mode = 'ready'; Store.save();
    }
  };

  /* a day without a drink is the moment withdrawal would show: ask, and act on it */
  function askFelt(day) {
    const body = UI.sheet(`<h2>How did your body feel without a drink?</h2><p class="muted">This helps your GP, and helps keep you safe.</p>
      <div class="stack" style="margin-top:16px">${Object.entries(FELT).map(([k, t]) => `<button class="btn block secondary" data-f="${k}">${t}</button>`).join('')}</div>`);
    body.querySelectorAll('[data-f]').forEach(b => b.onclick = () => {
      (S().dryFelt || (S().dryFelt = {}))[day] = b.dataset.f; Store.save();
      if (b.dataset.f === 'bad') warn(); else { UI.closeSheet(); UI.toast('Saved'); }
      App.refresh();
    });
  }
  function warn() {
    UI.sheet(`<h2>Get medical advice today</h2><p style="margin-top:8px">Those can be signs of alcohol withdrawal. Don't push through it alone. Contact a GP, or call healthdirect on <a href="tel:1800022222" style="font-weight:700;text-decoration:underline">1800 022 222</a> (24/7, Australia).</p>
      ${App.evenings.helpLinks()}<button class="btn block" style="margin-top:16px" data-act="closeSheet">OK</button>`);
  }

  /* ---------- Getting ready page ---------- */
  App.views.ready = () => {
    if (S().mode === 'plan') return planPage();
    if (S().mode !== 'ready') return `<a class="back" href="#/sip">${I.back} Alcohol</a><h1 style="margin:4px 0 8px">Getting ready</h1>
      <p class="muted">For seeing a doctor before you cut down. It pauses your drink limits and alcohol-free goals, and gives points for logging and trying evening cards. When you have a plan, you enter it and your weekly max steps down.</p>
      <button class="btn block" style="margin-top:18px" data-act="rdStart">Turn on Getting ready</button>`;
    return `<a class="back" href="#/sip">${I.back} Alcohol</a>
    <h1 style="margin:4px 0 4px">Getting ready</h1>
    <p class="muted">No limits to hit yet. The goal is to see a GP with good information.</p>
    <section class="sec"><div class="list">${steps().map(x => `<button class="item" data-act="${x.act}"${x.to ? ` data-to="${x.to}"` : ''}><span class="check-done" style="opacity:${x.done ? 1 : .25}" role="img" aria-label="${x.done ? 'Done' : 'To do'}">${Art.sunCheck()}</span><span class="grow"><span class="t" style="display:block">${x.t}</span><span class="s" style="display:block">${x.s}</span></span>${chev()}</button>`).join('')}</div></section>
    <section class="sec"><a class="btn block" href="#/gpsummary">See my GP summary</a>
      <button class="btn block secondary" style="margin-top:8px" data-act="rdPlan">I've seen a GP</button></section>
    <section class="sec"><h2 style="margin-bottom:10px">Until then</h2>
      <div class="note-card">Don't stop suddenly. If you get shaky, sweaty or sick after drinking less, get medical advice that day.</div>${App.evenings.helpLinks()}</section>
    <section class="sec"><div class="list">${App.evenings.link()}</div></section>`;
  };
  App.act.rdStart = () => { App.ready.start(); App.commit(); };
  App.act.rdBooked = () => {
    const r = R(); r.booked = !r.booked; Store.save();
    if (r.booked) Game.award('gp:booked', 30, 'GP booked');
    App.commit();
  };

  App.act.rdUsual = () => {
    const r = R(), pick = { last: r.last || '', felt: r.felt || '' };
    const chips = (k, o) => `<div class="chips" data-k="${k}">${Object.entries(o).map(([v, t]) => `<button class="chip wrapchip ${pick[k] === v ? 'on' : ''}" data-v="${v}" aria-pressed="${pick[k] === v}">${t}</button>`).join('')}</div>`;
    const body = UI.sheet(`<h2>What's usual for you?</h2><p class="muted">Count standard drinks: 100ml of wine is one, so a typical glass is about 1.5.</p>
      <div class="grid2" style="margin-top:14px"><label class="field"><span>On a day you drink</span><input class="input" id="rd-per" type="number" inputmode="decimal" min="0.5" max="60" step="0.5" value="${r.perDay || ''}"></label>
      <label class="field"><span>Days a week</span><input class="input" id="rd-days" type="number" inputmode="numeric" min="1" max="7" value="${r.days || ''}"></label></div>
      <div class="label">Last time you went a day without a drink</div>${chips('last', LAST)}
      <div class="label">How did your body feel that day?</div>${chips('felt', FELT)}
      <button class="btn block" style="margin-top:20px" id="rd-save">Save</button>`);
    body.querySelectorAll('[data-k] button').forEach(b => b.onclick = () => {
      const k = b.parentNode.dataset.k; pick[k] = b.dataset.v;
      b.parentNode.querySelectorAll('button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
    });
    body.querySelector('#rd-save').onclick = () => {
      const per = parseFloat(body.querySelector('#rd-per').value), days = parseInt(body.querySelector('#rd-days').value, 10);
      if (!(per > 0 && per <= 60) || !(days >= 1 && days <= 7)) return UI.toast('Fill in both numbers');
      Object.assign(r, { perDay: per, days }, pick);
      S().settings.baselineDrinks = f1(per * days);
      Store.save(); UI.closeSheet(); App.commit();
      if (pick.felt === 'bad') warn();
    };
  };

  /* ---------- GP summary ---------- */
  function summary() {
    const s = S(), r = R(), days = U.lastDays(14), log = days.filter(d => s.drinks[d] !== undefined);
    const drank = log.filter(d => s.drinks[d] > 0), none = log.filter(d => s.drinks[d] === 0);
    const out = [];
    out.push(['Why I\'m here', ['I want to cut down on alcohol and would like help doing it safely.']]);
    out.push(['Usual drinking', [r.perDay ? `${r.perDay} standard drinks on a drinking day, ${r.days} days a week (about ${usual()} a week)` : 'Not filled in yet']]);
    out.push(['Last 14 days', log.length ? [
      `${log.length} of 14 days logged, ${f1(U.sum(log.map(d => s.drinks[d])))} standard drinks in total`,
      drank.length ? `Average on a drinking day: ${f1(U.avg(drank.map(d => s.drinks[d])))}. Highest: ${Math.max(...drank.map(d => s.drinks[d]))}` : 'No drinking days logged',
      `Days without alcohol: ${none.length}`
    ] : ['Nothing logged yet']]);
    const felt = none.filter(d => (s.dryFelt || {})[d]).map(d => `${U.pretty(d)}: ${FELT[s.dryFelt[d]].toLowerCase()}`);
    out.push(['Days without a drink', [r.last ? `Last one before I started logging: ${LAST[r.last].toLowerCase()}${r.felt ? `. Felt: ${FELT[r.felt].toLowerCase()}` : ''}` : 'Not filled in yet', ...felt]]);
    const a = s.safety && s.safety.answers;
    out.push(['Safety questions', a ? App.evenings.ASK.map((t, i) => `${t} ${a[i] ? 'YES' : 'No'}`) : ['Not answered yet']]);
    const tr = q.triggers(30).slice(0, 3).map(([t, n]) => `${(TRIGGERS.find(x => x.id === t) || {}).name || t} (${n})`);
    if (tr.length) out.push(['What leads to a drink (last 30 days)', [tr.join(', ')]]);
    out.push(['Questions to ask', ['Is it safe for me to cut down at home?', 'How fast should I go, and what weekly numbers should I aim for?', 'Are alcohol-free days OK for me yet?', 'Would medicine for cravings suit me?', 'Do I need any blood tests or vitamins?']]);
    return out;
  }
  App.views.gpsummary = () => `<a class="back" href="#/ready">${I.back} Getting ready</a>
    <h1 style="margin:4px 0 4px">GP summary</h1><p class="muted">Made ${U.pretty(U.today())} from my own logs. Show this screen, or send it to yourself.</p>
    <div class="card" style="margin-top:16px">${summary().map(([h, l]) => `<div class="gp-sec"><h3>${h}</h3>${l.map(x => `<p class="small">${U.esc(x)}</p>`).join('')}</div>`).join('')}
      <div class="gp-sec"><h3>Day by day</h3>${UI.chart(U.lastDays(7).map(d => ({ key: d, v: S().drinks[d] || 0, text: S().drinks[d] === undefined ? '?' : S().drinks[d] })), { height: 90, color: 'var(--text)' })}<p class="fine">Last 7 days, standard drinks. ? means not logged.</p></div></div>
    <button class="btn block" style="margin-top:16px" data-act="rdCopy">${navigator.share ? 'Share' : 'Copy as text'}</button>
    <p class="fine" style="margin-top:8px">Nothing leaves this phone unless you send it.</p>`;
  App.act.rdCopy = async () => {
    const text = `GP summary, ${U.pretty(U.today())}\n\n` + summary().map(([h, l]) => `${h}\n${l.map(x => `- ${x}`).join('\n')}`).join('\n\n');
    try {
      if (navigator.share) await navigator.share({ text });
      else { await navigator.clipboard.writeText(text); UI.toast('Copied'); }
    } catch (e) { if (e.name !== 'AbortError') UI.toast('That didn\'t work. You can show this screen instead.'); }
  };

  /* ---------- after the GP ---------- */
  App.act.rdPlan = () => {
    const body = UI.sheet(`<h2>What did they say?</h2><p class="muted">Pick what matches your advice.</p><div class="stack" style="margin-top:16px">
      <button class="btn block" id="rd-step">I have a step-down plan</button>
      <button class="btn block secondary" id="rd-own">I can set my own goal</button>
      <button class="btn block secondary" data-act="closeSheet">I haven't been yet</button></div>`);
    body.querySelector('#rd-step').onclick = () => editPlan();
    body.querySelector('#rd-own').onclick = () => {
      body.innerHTML = `<h2>Your own goal</h2><label class="field" style="margin-top:14px"><span>Drinks a week (max)</span><input class="input" id="rd-max" type="number" inputmode="numeric" min="0" max="200"></label>
        ${agree('A doctor said I can set my own goal')}<button class="btn block" style="margin-top:16px" id="rd-ok">Save</button>`;
      body.querySelector('#rd-ok').onclick = () => {
        const v = parseInt(body.querySelector('#rd-max').value, 10);
        if (!(v >= 0 && v <= 200)) return UI.toast('Add a weekly number');
        if (!body.querySelector('#rd-agree').checked) return UI.toast('Tick the box first');
        S().settings.drinkLimit = v; leave('normal');
        UI.toast('Saved. Daily max and alcohol-free days are back on too.');
      };
    };
  };
  const agree = t => `<label class="row" style="margin-top:16px;min-height:44px"><input type="checkbox" id="rd-agree" style="width:24px;height:24px;flex:none"><span class="small" style="font-weight:700">${t}</span></label>`;
  function leave(mode) {
    S().mode = mode;
    if (S().safety) S().safety.cleared = true;
    Store.save(); UI.closeSheet(); App.commit();
  }

  function editPlan() {
    const p = S().gpPlan || {};
    const fld = (id, t, v) => `<label class="field"><span>${t}</span><input class="input" id="${id}" type="number" inputmode="numeric" min="0" max="200" value="${v ?? ''}"></label>`;
    const body = UI.sheet(`<h2>Your step-down plan</h2><p class="muted">Use the numbers you agreed with your GP. The app doesn't suggest any.</p>
      <div class="stack" style="margin-top:14px">
        <div class="grid2">${fld('pl-from', 'First week, max drinks', p.from)}${fld('pl-to', 'Final goal a week', p.to)}</div>
        <div class="grid2">${fld('pl-step', 'Go down by', p.step)}<label class="field"><span>How often</span><select class="input" id="pl-every">${[1, 2, 3, 4].map(n => `<option value="${n}" ${p.every === n ? 'selected' : ''}>${n === 1 ? 'Every week' : `Every ${n} weeks`}</option>`).join('')}</select></label></div>
        <div class="grid2">${fld('pl-day', 'Daily max (optional)', p.dayMax || '')}<label class="field"><span>Alcohol-free days</span><select class="input" id="pl-dry"><option value="0">Not yet</option><option value="1" ${p.dry ? 'selected' : ''}>OK for me</option></select></label></div>
      </div>${agree('I agreed these numbers with a GP or alcohol service')}
      <button class="btn block" style="margin-top:16px" id="pl-ok">${p.from ? 'Save and restart from this week' : 'Start this week'}</button>`);
    body.querySelector('#pl-ok').onclick = () => {
      const v = id => parseInt(body.querySelector('#' + id).value, 10);
      const from = v('pl-from'), to = v('pl-to'), step = v('pl-step');
      if (!(from > 0 && from <= 200) || !(to >= 0) || !(step > 0)) return UI.toast('Fill in the first week, goal and step');
      if (to > from) return UI.toast('The goal should be lower than the first week');
      if (!body.querySelector('#rd-agree').checked) return UI.toast('Tick the box first');
      S().gpPlan = { start: U.weekStart(), from, to, step, every: v('pl-every'), dayMax: v('pl-day') || 0, dry: v('pl-dry') === 1, holds: [] };
      Game.award('gp:plan', 50, 'Plan started');
      leave('plan'); App.go('ready');
    };
  }
  App.act.rdEdit = () => editPlan();
  App.act.rdReady = () => { if (!confirm('Go back to Getting ready? This pauses your plan.')) return; App.ready.start(); App.commit(); };
  App.act.rdHold = () => {
    const h = S().gpPlan.holds, w = U.addDays(U.weekStart(), 7), i = h.indexOf(w);
    i < 0 ? h.push(w) : h.splice(i, 1);
    App.commit(); UI.toast(i < 0 ? 'Next week stays at this level' : 'Back to the original steps');
  };

  function planPage() {
    const p = S().gpPlan, wk = U.weekStart(), next = U.addDays(wk, 7), held = p.holds.includes(next);
    const rows = [];
    for (let w = p.start, i = 0; i < 60; i++, w = U.addDays(w, 7)) { rows.push({ w, n: q.limit(w) }); if (q.limit(w) <= p.to && w >= wk) break; }
    const drank = q.drinksWeek();
    return `<a class="back" href="#/sip">${I.back} Alcohol</a>
    <h1 style="margin:4px 0 4px">Your step-down plan</h1>
    <p class="muted">This week: no more than ${q.limit()}. Logged so far: ${f1(drank)}.</p>
    <section class="sec"><div class="card ladder">${rows.map(r => `<div class="${r.w === wk ? 'now' : ''}"><span>${r.w === wk ? 'This week' : U.parse(r.w).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}</span><span class="track"><i style="width:${r.n / p.from * 100}%"></i></span><b>${r.n}</b></div>`).join('')}</div></section>
    <section class="sec">
      ${q.limit() > p.to ? `<button class="btn block secondary" data-act="rdHold">${held ? 'Undo: go back to the original steps' : 'Stay at this level next week'}</button><p class="fine" style="margin-top:6px">Going slower is fine. If it keeps feeling too fast, tell your GP. Never speed up on your own.</p>` : '<p>You\'ve reached the goal you set. That took real work.</p>'}
      <a class="btn block secondary" style="margin-top:12px" href="#/gpsummary">GP summary for my next visit</a>
      <button class="link-btn" style="width:100%;margin-top:4px" data-act="rdPlan">Change the plan</button>
      <button class="link-btn" style="width:100%" data-act="rdReady">Pause and go back to Getting ready</button></section>
    <section class="sec">${App.evenings.helpLinks()}</section>`;
  }
})();
