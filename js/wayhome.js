/* Way Home: a plan for the walk / public-transport trip from work,
   when the craving to stop at the bottle shop is strongest.
   Built on: stimulus control (a route that avoids the cue), if-then plans,
   HALT (eat before you leave), a "third space" switch-off ritual
   (reflect, rest, reset) and urge surfing. */
(() => {
  const S = () => Store.state, q = Store.q;
  const WEEKDAYS = [1, 2, 3, 4, 5];
  const HOME_PLANS = ['Shower and comfy clothes', 'An alcohol-free drink in my favourite glass', 'Cook dinner straight away', 'Call or text someone', 'Go for a short walk', 'Something absorbing: a game, build or project'];
  const STOP_REASONS = ['Tired', 'Hungry', 'Stressed', 'Habit', 'Bored', 'Celebrating', 'Something else'];
  const ROUTE_IDEAS = ['Use a different station exit', 'Walk on the other side of the street', 'Stay on for one more stop', 'Take a different street home', 'Leave your card at home, bring only your transit pass'];

  const cfg = () => {
    const s = S();
    if (!s.wayHome) s.wayHome = { setup: false, finish: '17:00', route: '', reasons: [], contactName: '', contactPhone: '', listen: '' };
    return s.wayHome;
  };
  const trips = () => S().trips || (S().trips = []);
  const today = () => U.today();
  const todayTrip = () => trips().find(t => t.date === today());
  /* this trip's progress lives in memory + saved, so leaving the page keeps it */
  const draft = () => {
    const s = S(), t = today();
    if (!s.wayDraft || s.wayDraft.date !== t) s.wayDraft = { date: t, ate: false, route: false, listened: false, plan: '', win: '', halt: [] };
    return s.wayDraft;
  };
  const chev = () => I.right.replace('<svg', '<svg class="chev"');
  const tel = p => String(p || '').replace(/[^\d+]/g, '');

  /* helpers other screens use */
  App.wayHome = {
    due() { // show on Today on weekdays, from an hour before finish until late evening, until the trip is logged
      const c = cfg(), d = new Date(), mins = d.getHours() * 60 + d.getMinutes();
      if (!WEEKDAYS.includes(d.getDay()) || todayTrip()) return false;
      return mins >= U.toMin(c.finish) - 60 && mins <= 23 * 60;
    },
    doneToday: () => !!todayTrip(),
    safeCount: () => trips().filter(t => t.ok).length,
    finish: () => cfg().finish
  };

  /* ---------- the page ---------- */
  App.views.wayhome = () => {
    const c = cfg(), d = draft(), t = todayTrip(), pace = App.tonight.on();
    const safe = trips().filter(x => x.ok).length;
    const week = U.weekDays(), wk = trips().filter(x => week.includes(x.date));
    const sv = q.savings();
    const step = (done, title, body, control) => `<div class="item" style="align-items:flex-start">
        <span class="check-done" style="opacity:${done ? 1 : .25};margin-top:4px" aria-hidden="true">${Art.sunCheck()}</span>
        <span class="grow"><span class="t" style="display:block">${title}</span><span class="s" style="display:block;white-space:normal">${body}</span>${control ? `<span style="display:block;margin-top:8px">${control}</span>` : ''}</span></div>`;
    const tick = (k, label) => `<button class="btn sm ${d[k] ? 'secondary' : ''}" data-act="wayTick" data-k="${k}" aria-pressed="${!!d[k]}">${d[k] ? 'Done' : label}</button>`;
    if (!c.setup) return `
      <a class="back" href="#/home">${I.back} Today</a>
      <h1 style="margin:4px 0 8px">Way home</h1>
      <p class="muted">${pace ? 'A plan for the trip from work: decide tonight\'s number before the shop, and buy only that.' : 'A plan for the trip from work, when the urge to stop at the bottle shop is strongest.'} It takes 2 minutes to set up.</p>
      <button class="btn block" style="margin-top:18px" data-act="waySetup">Set up Way home</button>`;
    return `
    <a class="back" href="#/home">${I.back} Today</a>
    <header class="page-head" style="margin-top:0">
      <div><h1>Way home</h1><div class="muted" style="margin-top:2px">${safe} trip${safe === 1 ? '' : 's'} ${pace ? 'to plan' : 'home without stopping'} · ${wk.filter(x => x.ok).length} this week</div></div>
      <button class="icon-btn" data-act="waySetup" aria-label="Edit Way home settings">${I.edit}</button>
    </header>

    ${t ? `<div class="card" style="margin-bottom:16px"><div class="row"><span class="check-done">${Art.sunCheck()}</span><span class="grow"><b>${t.ok ? (t.pace ? 'You stuck to tonight\'s number.' : 'You got home without stopping today.') : 'Today is logged.'}</b><span class="small muted" style="display:block">${t.ok ? 'Well done. That counts.' : 'Thanks for being honest. Tomorrow\'s plan is below.'}</span></span></div></div>` : ''}

    ${App.coping && App.coping.todayChange() ? `<div class="note-card" style="margin-bottom:12px"><b>Today's change</b>${U.esc(App.coping.todayChange())}</div>` : ''}
    ${pace ? `${t ? '' : App.tonight.block()}<button class="btn block" style="background:var(--hot);border-color:var(--hot);color:var(--on-hot);min-height:58px;font-size:18px" data-act="tnShop">I'm at the shop</button>` : `<button class="btn block" style="background:var(--hot);border-color:var(--hot);color:var(--on-hot);min-height:58px;font-size:18px" data-act="waySos">I'm near the bottle shop</button>
    <p class="fine center" style="margin-top:6px">Tap this the moment the urge starts. It helps you walk past.</p>`}

    <section class="sec">
      <h2 style="margin-bottom:10px">Before you leave work</h2>
      <div class="list">
        ${App.coping ? step(!!d.bodyChecked, 'Check your body', 'Tap any that are true right now. Each one comes with a fix.', App.coping.haltChips('way-halt', d.halt || (d.halt = []))) : ''}
        ${step(d.ate, 'Eat something', 'Being hungry makes cravings much stronger. A piece of fruit, a muesli bar or some nuts is enough.', tick('ate', 'I ate something'))}
        ${step(!!d.plan, 'Pick tonight\'s plan', d.plan ? `When I get home, I'll: <b>${U.esc(d.plan)}</b>` : 'Decide what you\'ll do as soon as you walk in the door.', `<span class="chips">${HOME_PLANS.map(p => `<button class="chip wrapchip ${d.plan === p ? 'on' : ''}" data-act="wayPlan" data-v="${U.esc(p)}">${p}</button>`).join('')}</span>`)}
      </div>
    </section>

    <section class="sec">
      <h2 style="margin-bottom:10px">On the way</h2>
      <div class="list">
        ${pace ? '' : step(d.route, 'Take your route', c.route ? U.esc(c.route) : 'Choose a route that doesn\'t go past the shop.', tick('route', 'I\'m on my way'))}
        ${step(d.listened, 'Switch off from work', c.listen ? `Put on ${U.esc(c.listen)}. That's your signal that work is over.` : 'Put on music or a podcast. That\'s your signal that work is over.', `${tick('listened', 'It\'s on')} <button class="btn sm secondary" data-act="urgeBreathe">Breathe for 3 minutes</button>`)}
        ${step(!!d.win, 'One good thing from today', 'Optional. Something that went well, however small.', `<input class="input" id="way-win" maxlength="80" placeholder="e.g. Finished the report" value="${U.esc(d.win)}" aria-label="One good thing from today">`)}
      </div>
    </section>

    <section class="sec">
      <h2 style="margin-bottom:10px">When you get home</h2>
      ${t ? '' : pace ? App.tonight.buttons() : `<button class="btn block" data-act="wayHome">I'm home. I didn't stop</button>
      <button class="link-btn" style="width:100%;margin-top:4px" data-act="wayStopped">I stopped at the shop</button>`}
      ${insight()}
    </section>

    <section class="sec">
      <div class="note-card"><b>Why this works</b>${pace ? 'It\'s easier to choose an amount before the shop than after a drink or two, and you can\'t top up from a bottle you didn\'t buy. Eating first takes the edge off too.' : 'Avoiding the shop takes away the cue. Eating first and having a plan for when you walk in the door make the craving weaker. Most cravings fade within 15 to 20 minutes, which is usually enough to get you home.'}${sv.money >= 1 ? ` So far you've saved ${U.money(sv.money)} on drinks.` : ''}</div>
    </section>`;
  };
  App.views.wayhome.mount = () => {
    const d = draft();
    if (App.coping) App.coping.bindHalt(document, 'way-halt', d.halt || (d.halt = []), sel => { d.bodyChecked = sel.length > 0; Store.save(); });
    const w = document.getElementById('way-win');
    if (w) w.onchange = () => { draft().win = w.value.trim(); Store.save(); App.refresh(); };
  };

  function insight() {
    const stops = trips().filter(t => !t.ok);
    if (stops.length < 2) return '';
    const byDay = {}, byWhy = {};
    const DAYNAME = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    stops.forEach(t => { const d = DAYNAME[U.parse(t.date).getDay()]; byDay[d] = (byDay[d] || 0) + 1; (t.why || []).forEach(w => { byWhy[w] = (byWhy[w] || 0) + 1; }); });
    const day = Object.entries(byDay).sort((a, b) => b[1] - a[1])[0];
    const why = Object.entries(byWhy).sort((a, b) => b[1] - a[1])[0];
    return `<div class="note-card" style="margin-top:14px"><b>Your pattern</b>${stops.length} trips didn't go to plan. ${day[1] > 1 ? `It happens most on ${day[0]}s. ${q.dryOk() ? 'Consider planning that day as alcohol-free and taking' : 'Take'} extra care on the way home.` : ''} ${why ? `The most common reason was <strong>${why[0].toLowerCase()}</strong>.` : ''}</div>`;
  }

  /* ---------- setup ---------- */
  App.act.waySetup = () => {
    const c = cfg();
    const body = UI.sheet(`<h2>Set up Way home</h2><p class="muted">You can change any of this later.</p>
      <div class="stack" style="margin-top:16px">
        <label class="field"><span>What time do you usually leave work?</span><input class="input" type="time" id="wh-finish" value="${c.finish}"></label>
        <label class="field"><span>A route that avoids the bottle shop (optional)</span><input class="input" id="wh-route" maxlength="100" value="${U.esc(c.route)}" placeholder="e.g. Use the north exit at Central, walk down King St"></label>
        <div class="chips">${ROUTE_IDEAS.map(r => `<button class="chip wrapchip" data-route="${U.esc(r)}">${r}</button>`).join('')}</div>
        <label class="field"><span>Your reasons (up to 3)</span>
          <input class="input" id="wh-r1" maxlength="80" value="${U.esc(c.reasons[0] || '')}" placeholder="e.g. Wake up with a clear head">
          <input class="input" id="wh-r2" maxlength="80" value="${U.esc(c.reasons[1] || '')}" placeholder="e.g. Sleep better">
          <input class="input" id="wh-r3" maxlength="80" value="${U.esc(c.reasons[2] || '')}" placeholder="e.g. Save money for a trip"></label>
        <label class="field"><span>What you'll listen to on the way (optional)</span><input class="input" id="wh-listen" maxlength="60" value="${U.esc(c.listen)}" placeholder="e.g. my walking playlist"></label>
        <div class="grid2">
          <label class="field"><span>Someone to call (optional)</span><input class="input" id="wh-cname" maxlength="30" value="${U.esc(c.contactName)}" placeholder="Name"></label>
          <label class="field"><span>Their number</span><input class="input" id="wh-cphone" type="tel" maxlength="20" value="${U.esc(c.contactPhone)}" placeholder="04xx xxx xxx"></label>
        </div>
        <p class="fine">Stays on your phone only. You'll get a reminder at your leaving time on weekdays (if reminders are on).</p>
        <button class="btn block" id="wh-save">Save</button>
      </div>`);
    body.querySelectorAll('[data-route]').forEach(b => b.onclick = () => { body.querySelector('#wh-route').value = b.dataset.route; });
    body.querySelector('#wh-save').onclick = () => {
      const v = id => body.querySelector(id).value.trim();
      Object.assign(c, {
        setup: true, finish: v('#wh-finish') || '17:00', route: v('#wh-route'),
        reasons: [v('#wh-r1'), v('#wh-r2'), v('#wh-r3')].filter(Boolean),
        listen: v('#wh-listen'), contactName: v('#wh-cname'), contactPhone: v('#wh-cphone')
      });
      try { const r = Reminders.cfg('wayhome'); r.time = c.finish; delete (S().reminderLog || {}).wayhome; Reminders.sync(); } catch (e) { }
      UI.closeSheet();
      Game.award('wayhome:setup', 15, 'Way home set up');
      App.commit();
      if (App.route().name !== 'wayhome') App.go('wayhome');
    };
  };

  /* ---------- steps ---------- */
  App.act.wayTick = el => { const d = draft(); d[el.dataset.k] = !d[el.dataset.k]; Store.save(); App.refresh(); };
  App.act.wayPlan = el => { const d = draft(); d.plan = d.plan === el.dataset.v ? '' : el.dataset.v; Store.save(); App.refresh(); };
  App.act.wayHome = () => {
    const d = draft();
    trips().push({ date: today(), ok: true, ts: Date.now(), plan: d.plan, win: d.win });
    if (S().mode === 'ready') Game.award(`tripcheck:${today()}`, 5, 'Honest check-in');
    else Game.award(`trip:${today()}`, 30, 'Home without stopping');
    if (d.plan) UI.toast(`Now: ${d.plan.toLowerCase()}.`);
    App.commit();
  };
  App.act.wayStopped = () => {
    const why = new Set();
    const body = UI.sheet(`<h2>Thanks for being honest</h2><p class="muted">One stop doesn't undo your progress. Knowing what got in the way helps you plan for next time.</p>
      <div class="label">What got in the way? (optional)</div>
      <div class="chips" id="ws-why">${STOP_REASONS.map(r => `<button class="chip" data-v="${r}" aria-pressed="false">${r}</button>`).join('')}</div>
      <div class="note-card" style="margin-top:16px"><b>For next time</b>Eat before you leave, and tap "I'm near the bottle shop" as soon as the urge starts.</div>
      <button class="btn block" style="margin-top:16px" id="ws-save">Save</button>
      <button class="link-btn" style="width:100%;margin-top:4px" data-act="closeSheet">Cancel</button>`);
    body.querySelectorAll('#ws-why button').forEach(b => b.onclick = () => { const v = b.dataset.v; why.has(v) ? why.delete(v) : why.add(v); b.classList.toggle('on', why.has(v)); b.setAttribute('aria-pressed', why.has(v)); });
    body.querySelector('#ws-save').onclick = () => {
      trips().push({ date: today(), ok: false, ts: Date.now(), why: [...why] });
      Game.award(`tripcheck:${today()}`, 5, 'Honest check-in');
      UI.closeSheet(); App.commit();
      if (S().drinks[today()] === undefined) setTimeout(() => App.act.checkIn && App.act.checkIn(), 300);
    };
  };

  /* ---------- the moment of the urge ---------- */
  let sosTimer = null;
  App.act.waySos = () => {
    const c = cfg(), sv = q.savings(), started = Date.now(), total = 90;
    const phone = tel(c.contactPhone);
    const body = UI.sheet(`<div class="center">
      <h2>You can walk past</h2>
      <p class="muted">The urge will peak and then fade. Keep walking while you breathe.</p>
      <div class="breath" style="width:150px;height:150px"><div><div id="sos-t" class="num" style="font-size:30px;font-weight:800">1:30</div><div class="small muted" id="sos-b">Breathe in</div></div></div>
      </div>
      ${App.coping ? `<div class="label">How strong is the urge? (optional)</div>${App.coping.scale('sos-before', 0)}` : ''}
      ${App.coping ? App.coping.sosAnswers() : ''}
      ${c.reasons.length ? `<div class="label">Your reasons</div><div class="list">${c.reasons.map(r => `<div class="item compact"><span class="t">${U.esc(r)}</span></div>`).join('')}</div>` : ''}
      ${sv.money >= 1 || draft().plan ? `<div class="note-card" style="margin-top:12px">${sv.money >= 1 ? `You've saved ${U.money(sv.money)} on drinks so far. ` : ''}${draft().plan ? `Tonight's plan: ${U.esc(draft().plan.toLowerCase())}.` : ''}</div>` : ''}
      ${phone ? `<div class="grid2" style="margin-top:12px"><a class="btn secondary" href="tel:${phone}">${I.phone} Call ${U.esc(c.contactName || 'them')}</a><a class="btn secondary" href="sms:${phone}">Text ${U.esc(c.contactName || 'them')}</a></div>` : ''}
      <button class="btn block" style="margin-top:14px" id="sos-past">I walked past</button>
      <p class="fine center" style="margin-top:10px">Need to talk to someone now? National Alcohol and Other Drug Hotline: <a href="tel:1800250015" style="color:var(--water)">1800 250 015</a> (24/7, Australia).</p>
    `, { onClose: () => { clearInterval(sosTimer); sosTimer = null; } });
    U.buzz(40);
    let before = 0;
    if (App.coping) App.coping.bindScale(body, 'sos-before', v => { before = v; });
    clearInterval(sosTimer);
    sosTimer = setInterval(() => {
      const el = (Date.now() - started) / 1000, rem = Math.max(0, total - el);
      const t = document.getElementById('sos-t'); if (!t) return;
      t.textContent = rem > 0 ? U.mmss(Math.ceil(rem)) : 'Well done';
      const ph = el % 8;
      document.getElementById('sos-b').textContent = rem > 0 ? (ph < 3.6 ? 'Breathe in' : ph < 4.4 ? 'Hold' : 'Breathe out') : 'Keep going home';
      if (rem <= 0) { U.buzz([40, 60, 40]); clearInterval(sosTimer); }
    }, 250);
    body.querySelector('#sos-past').onclick = () => {
      clearInterval(sosTimer);
      (S().sosWins || (S().sosWins = [])).push({ date: today(), ts: Date.now() });
      UI.closeSheet();
      Game.award(`sos:${today()}`, 25, 'Walked past the shop');
      App.commit();
      const d = draft();
      if (App.coping && before) App.coping.askAfter({ ts: Date.now(), date: today(), before, halt: d.halt || [], mins: Math.max(1, Math.round((Date.now() - started) / 60e3)), source: 'wayhome' }, 'You walked past');
    };
  };
})();
