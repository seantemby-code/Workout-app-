/* Purpose: the "where am I heading, and is it working?" layer.
   - your why, shown where it helps
   - a step-down plan for drinks, and goal suggestions from your last four weeks
   - a monthly check-in and an "Is it working?" page, with a savings goal
   - a heads-up before the evenings that are usually hard
   - a minimum day for low-capacity days
   - one thing that matters each day, and your own evening list
   - longer trends (4 weeks / 3 months) and past weekly reviews
   - catching up on yesterday, backup nudges, and a notice if saved data was recovered */
(() => {
  const S = () => Store.state, q = Store.q;
  const esc = U.esc;
  const chev = () => I.right.replace('<svg', '<svg class="chev"');
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const fmt = n => +(+n).toFixed(1);
  const yesterday = () => U.addDays(U.today(), -1);
  const DAYNAME = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const ageDays = () => Math.floor((Date.now() - (S().profile.createdAt || Date.now())) / 864e5);
  const section = html => `<section class="sec">${html}</section>`;

  /* ================= YOUR WHY ================= */
  const WHY_IDEAS = ['Wake up with a clear head', 'Have more energy for the people I love', 'Feel in control of my evenings', 'Be healthy for the long run', 'Save money for something that matters'];
  const why = () => (S().profile.why || '').trim();
  const whyLine = () => why() ? `<button class="why-line" data-act="editWhy" aria-label="Your why: ${esc(why())}. Tap to edit"><b>Your why</b>${esc(why())}</button>` : '';
  const whyNote = (lead = 'Remember why you\'re doing this') => why() ? `<div class="note-card" style="margin-top:14px"><b>${lead}</b>${esc(why())}</div>` : '';

  App.act.editWhy = () => {
    const body = UI.sheet(`<h2>Your why</h2>
      <p class="muted">One sentence on what all of this is for. It shows on Today, in your weekly review, and when things get hard.</p>
      <label class="field" style="margin-top:16px"><span>I'm doing this so that…</span><textarea class="input" id="why-text" rows="3" maxlength="140" placeholder="e.g. I wake up clear-headed and have energy for my kids" style="padding:10px 12px;min-height:84px;resize:vertical">${esc(why())}</textarea></label>
      <div class="label">Ideas</div>
      <div class="chips">${WHY_IDEAS.map(w => `<button class="chip wrapchip" data-v="${esc(w)}">${w}</button>`).join('')}</div>
      <button class="btn block" style="margin-top:20px" id="why-save">Save</button>`);
    body.querySelectorAll('.chip').forEach(b => b.onclick = () => { body.querySelector('#why-text').value = b.dataset.v; });
    body.querySelector('#why-save').onclick = () => {
      S().profile.why = body.querySelector('#why-text').value.trim();
      UI.closeSheet();
      if (why()) Game.award('why:set', 10, 'Your why is set');
      App.commit();
    };
  };
  App.act.whyLater = () => { S().settings.whyDismissed = true; Store.save(); App.refresh(); };

  /* ================= STEP-DOWN PLAN FOR DRINKS ================= */
  /* The weekly limit steps down every N weeks, but only after a week you stayed within it.
     A harder week holds the limit where it is: no penalty, no jump. */
  const plan = () => S().settings.drinkPlan;
  function planTick() {
    const sg = S().settings, p = plan();
    if (!p || p.done) return;
    const wk = U.weekStart();
    let changed = false, guard = 0;
    while (wk >= p.nextAt && !p.done && guard++ < 60) {
      const prev = U.addDays(p.nextAt, -7), days = U.weekDays(prev);
      const logged = days.filter(d => S().drinks[d] !== undefined).length;
      const ok = logged >= 5 && q.drinksWeek(prev) <= p.level;
      const before = p.level;
      if (ok) p.level = Math.max(p.to, fmt(p.level - p.step));
      p.log.push({ week: p.nextAt, from: before, level: p.level, held: !ok });
      p.log = p.log.slice(-30);
      p.nextAt = U.addDays(p.nextAt, 7 * p.every);
      if (p.level <= p.to) p.done = true;
      changed = true;
    }
    if (changed) { sg.drinkLimit = p.level; Store.save(); }
  }
  /* what happened to the limit at the start of this week, if anything */
  function planNote() {
    const p = plan(); if (!p) return '';
    const e = p.log[p.log.length - 1];
    if (!e || e.week !== U.weekStart()) return '';
    if (e.held) return `Your weekly limit stays at ${e.level} this week. Last week went over or wasn't fully logged, so the plan is holding here.`;
    return `New week: your limit stepped down from ${e.from} to ${e.level}.${p.done ? ' That\'s your target. Well done.' : ''}`;
  }
  function planCard() {
    const p = plan(), sg = S().settings;
    if (!p) return `<div class="label" style="margin-top:0">Step-down plan</div>
      <p class="small muted">Lower your weekly limit a little at a time, instead of all at once. It only steps down after a week you stayed within it.</p>
      <button class="btn sm secondary" style="margin-top:10px" data-act="drinkPlan">Set up a step-down plan</button>`;
    const pct = p.from > p.to ? U.clamp((p.from - p.level) / (p.from - p.to), 0, 1) : 1;
    return `<div class="sec-head" style="margin:0 0 8px"><div class="label" style="margin:0">Step-down plan</div><button data-act="drinkPlan">Edit</button></div>
      <p class="small"><b>${p.from} → ${p.to} drinks a week</b>, down ${p.step} every ${p.every === 1 ? 'week' : `${p.every} weeks`}.</p>
      <div class="bar" style="--c:var(--good);margin-top:8px"><i style="width:${pct * 100}%"></i></div>
      <p class="small muted" style="margin-top:8px">${p.done ? `You've reached your target of ${p.to} a week.` : `Now: ${sg.drinkLimit} a week. Next step: ${U.pretty(p.nextAt)}, if this week stays within your limit.`}</p>`;
  }
  App.act.drinkPlan = el => {
    const sg = S().settings, p = plan();
    const preFrom = el && el.dataset && el.dataset.from ? +el.dataset.from : null;
    let step = p ? p.step : 1, every = p ? p.every : 2;
    const from0 = preFrom ?? (p ? p.level : Math.max(sg.drinkLimit, Math.min(sg.baselineDrinks, 40)));
    const to0 = p ? p.to : (preFrom ? sg.drinkLimit : Math.min(sg.drinkLimit, 10));
    const body = UI.sheet(`<h2>Step-down plan</h2>
      <p class="muted">Start from a limit you can keep now, and pick where you want to get to.</p>
      <div class="grid2" style="margin-top:16px">
        <label class="field"><span>Start at (a week)</span><input class="input" id="dp-from" type="number" inputmode="decimal" min="1" max="100" value="${from0}"></label>
        <label class="field"><span>Target (a week)</span><input class="input" id="dp-to" type="number" inputmode="decimal" min="0" max="100" value="${to0}"></label>
      </div>
      <div class="label">Step down by</div>
      <div class="seg" id="dp-step">${[1, 2].map(v => `<button data-v="${v}" class="${v === step ? 'on' : ''}">${plural(v, 'drink')}</button>`).join('')}</div>
      <div class="label">Every</div>
      <div class="seg" id="dp-every">${[1, 2, 4].map(v => `<button data-v="${v}" class="${v === every ? 'on' : ''}">${v === 1 ? 'Week' : `${v} weeks`}</button>`).join('')}</div>
      <p class="small" id="dp-preview" style="margin-top:14px" aria-live="polite"></p>
      <p class="fine" style="margin-top:8px">The limit only steps down after a week you stayed within it and logged at least 5 days. If you drink heavily every day, talk to a doctor before cutting back.</p>
      <button class="btn block" style="margin-top:16px" id="dp-save">${p ? 'Update plan' : 'Start plan'}</button>
      ${p ? '<button class="link-btn" style="width:100%;margin-top:4px" id="dp-stop">Stop the plan (keep my current limit)</button>' : ''}`);
    const val = id => parseFloat(body.querySelector(id).value);
    const preview = () => {
      const f = val('#dp-from'), t = val('#dp-to'), out = body.querySelector('#dp-preview');
      if (isNaN(f) || isNaN(t) || t >= f) { out.textContent = 'The target needs to be lower than the starting limit.'; return false; }
      const weeks = Math.ceil((f - t) / step) * every;
      out.textContent = `If every week goes to plan, you reach ${t} a week in about ${plural(weeks, 'week')} (${U.pretty(U.addDays(U.weekStart(), weeks * 7))}).`;
      return true;
    };
    const seg = (sel, cb) => body.querySelectorAll(sel + ' button').forEach(b => b.onclick = () => { body.querySelectorAll(sel + ' button').forEach(x => x.classList.toggle('on', x === b)); cb(+b.dataset.v); preview(); });
    seg('#dp-step', v => step = v); seg('#dp-every', v => every = v);
    body.querySelectorAll('input').forEach(i => i.oninput = preview);
    preview();
    body.querySelector('#dp-save').onclick = () => {
      if (!preview()) return;
      const f = U.clamp(val('#dp-from'), 1, 100), t = U.clamp(val('#dp-to'), 0, 99), wk = U.weekStart();
      sg.drinkPlan = { from: f, to: t, step, every, level: f, startedAt: wk, nextAt: U.addDays(wk, 7 * every), log: [], done: false };
      sg.drinkLimit = f;
      UI.closeSheet();
      Game.award('drinkplan:first', 15, 'Step-down plan started');
      App.commit();
    };
    const stop = body.querySelector('#dp-stop');
    if (stop) stop.onclick = () => { sg.drinkPlan = null; Store.save(); UI.closeSheet(); App.refresh(); UI.toast(`Plan stopped. Your limit stays at ${sg.drinkLimit}.`); };
  };

  /* ---- goal suggestions from the last four full weeks ---- */
  function suggestions() {
    const s = S(), sg = s.settings, out = [];
    const weeks = [1, 2, 3, 4].map(i => U.addDays(U.weekStart(), -7 * i));
    if ((s.profile.createdAt || Date.now()) > U.parse(weeks[3]).getTime()) return out; // need four full weeks of history
    const round10 = n => Math.round(n / 10) * 10;

    const mins = weeks.map(w => q.moveWeek(w).minutes), avgMin = U.avg(mins);
    if (mins.every(m => m >= sg.moveGoal) && sg.moveGoal < 300) out.push({ k: 'moveGoal', v: sg.moveGoal + 30, text: `You met your ${sg.moveGoal} active minutes in each of the last 4 weeks.`, label: `Raise to ${sg.moveGoal + 30}` });
    else if (avgMin > 0 && mins.every(m => m < sg.moveGoal) && avgMin < sg.moveGoal * 0.6) {
      const v = Math.max(30, round10(avgMin * 1.25));
      if (v < sg.moveGoal) out.push({ k: 'moveGoal', v, text: `You averaged ${Math.round(avgMin)} active minutes a week against a goal of ${sg.moveGoal}. A goal you can reach works better than one you can't.`, label: `Set to ${v} for now` });
    }

    const days = U.lastDays(28, U.addDays(U.weekStart(), -1)), logged = days.filter(d => s.fuel[d]);
    const hit = days.filter(d => q.fuel(d).veg >= sg.vegGoal).length;
    if (hit >= 24 && sg.vegGoal < 10) out.push({ k: 'vegGoal', v: sg.vegGoal + 1, text: `You hit ${sg.vegGoal} servings of fruit and veg on ${hit} of the last 28 days.`, label: `Raise to ${sg.vegGoal + 1}` });
    else if (logged.length >= 14 && hit <= 3 && sg.vegGoal > 2) {
      const v = Math.max(2, Math.round(U.avg(logged.map(d => q.fuel(d).veg))) + 1);
      if (v < sg.vegGoal) out.push({ k: 'vegGoal', v, text: `You reached ${sg.vegGoal} servings on ${plural(hit, 'day')} of the last 28. Aim for one more than your usual, then build up.`, label: `Set to ${v} for now` });
    }

    if (!plan() || plan().done) {
      const valid = weeks.filter(w => U.weekDays(w).filter(d => s.drinks[d] !== undefined).length >= 5);
      const tots = valid.map(w => q.drinksWeek(w)), avgD = U.avg(tots);
      if (valid.length === 4 && tots.every(t => t <= sg.drinkLimit) && sg.drinkLimit > 0) {
        const v = Math.max(0, Math.min(sg.drinkLimit - 1, Math.ceil(avgD)));
        out.push({ k: 'drinkLimit', v, text: `You stayed within ${sg.drinkLimit} drinks in each of the last 4 weeks (average ${fmt(avgD)}).`, label: `Lower to ${v}` });
      } else if (valid.length >= 3 && tots.filter(t => t > sg.drinkLimit).length >= 3) {
        out.push({ act: 'drinkPlan', from: Math.ceil(avgD), text: `Your last weeks averaged ${fmt(avgD)} drinks against a limit of ${sg.drinkLimit}. Stepping down from where you are now is more realistic than one big jump.`, label: `Plan: ${Math.ceil(avgD)} → ${sg.drinkLimit}` });
      }
    }
    return out;
  }
  const suggestCard = () => {
    const list = suggestions();
    if (!list.length) return '';
    return section(`<h2 style="margin-bottom:10px">Adjust your goals?</h2><div class="list">${list.map(x => `<div class="item" style="flex-wrap:wrap;row-gap:8px"><span class="grow small" style="white-space:normal;flex-basis:100%">${x.text}</span>
      ${x.act ? `<button class="btn sm secondary" data-act="${x.act}" data-from="${x.from}">${x.label}</button>` : `<button class="btn sm secondary" data-act="applySuggest" data-k="${x.k}" data-v="${x.v}">${x.label}</button>`}</div>`).join('')}</div>
      <p class="fine" style="margin-top:8px">Based on your last four full weeks. You can change any goal in your profile.</p>`);
  };
  App.act.applySuggest = el => {
    const k = el.dataset.k, v = +el.dataset.v;
    if (!['moveGoal', 'vegGoal', 'drinkLimit'].includes(k) || isNaN(v)) return;
    S().settings[k] = v; Store.save(); UI.toast('Goal updated'); App.refresh();
  };

  /* ================= MONTHLY CHECK-IN + "IS IT WORKING?" ================= */
  const QS = [
    { k: 'energy', name: 'Energy', q: 'How is your energy most days?' },
    { k: 'sleep', name: 'Sleep', q: 'How well are you sleeping?' },
    { k: 'mood', name: 'Mood', q: 'How have you felt overall?' },
    { k: 'control', name: 'In control', q: 'How in control of your drinking do you feel?' }
  ];
  const checkins = () => S().checkins || (S().checkins = []);
  const lastCheckin = () => checkins()[checkins().length - 1];
  const daysSince = c => Math.floor((U.parse(U.today()) - U.parse(c.date)) / 864e5);
  const checkinDue = () => S().profile.onboarded && (!lastCheckin() || daysSince(lastCheckin()) >= 30);

  App.act.checkin = () => {
    const first = !checkins().length, ans = {};
    const body = UI.sheet(`<h2>${first ? 'Your starting point' : 'Monthly check-in'}</h2>
      <p class="muted">${first ? 'Four quick ratings. In a month you\'ll see what has changed.' : 'Four quick ratings, to compare with where you started.'}</p>
      ${QS.map(x => `<div class="label">${x.q}</div><div class="rating" data-k="${x.k}">${[1, 2, 3, 4, 5].map(i => `<button data-v="${i}" aria-pressed="false" aria-label="${i} out of 5">${i}</button>`).join('')}</div>`).join('')}
      <p class="fine" style="margin-top:8px">1 is poor, 5 is great.</p>
      <button class="btn block" style="margin-top:16px" id="ck-save" disabled>Save</button>`);
    body.querySelectorAll('.rating').forEach(r => r.onclick = e => {
      const b = e.target.closest('[data-v]'); if (!b) return;
      ans[r.dataset.k] = +b.dataset.v;
      r.querySelectorAll('button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
      body.querySelector('#ck-save').disabled = QS.some(x => !ans[x.k]);
    });
    body.querySelector('#ck-save').onclick = () => {
      const t = U.today();
      S().checkins = checkins().filter(c => c.date !== t);
      S().checkins.push({ ts: Date.now(), date: t, ...ans });
      UI.closeSheet();
      Game.award(`checkin:${t}`, 20, first ? 'Starting point saved' : 'Monthly check-in');
      App.commit();
      App.go('month');
    };
  };

  /* averages over a list of days, scaled to "per week" where that reads better */
  function windowStats(days) {
    const s = S();
    const dl = days.filter(d => s.drinks[d] !== undefined);
    const nights = days.map(q.sleepOn).filter(Boolean);
    const moods = days.map(d => (s.moods[d] || {}).mood).filter(Boolean);
    return {
      drinks: dl.length >= 5 ? U.sum(dl.map(d => s.drinks[d])) / dl.length * 7 : null,
      dry: dl.length >= 5 ? dl.filter(d => s.drinks[d] === 0).length / dl.length * 7 : null,
      minutes: U.sum(days.map(q.moveMinutes)) / days.length * 7,
      sleep: nights.length >= 3 ? U.avg(nights.map(n => n.hours)) : null,
      onSch: nights.length >= 3 ? nights.filter(q.onSchedule).length / nights.length * 100 : null,
      mood: moods.length >= 3 ? U.avg(moods) : null
    };
  }
  function savingsBlock() {
    const sv = q.savings(), g = S().settings.saveGoal;
    if (!g) return `<p class="small">You've saved <b>${U.money(sv.money)}</b> on drinks so far.</p>
      <p class="small muted" style="margin-top:6px">Name something you want that money to go towards. It makes the saving real.</p>
      <button class="btn sm secondary" style="margin-top:10px" data-act="saveGoal">Set a savings goal</button>`;
    const pct = g.amount > 0 ? Math.min(sv.money / g.amount, 1) : 0, reached = sv.money >= g.amount;
    return `<div class="sec-head" style="margin:0 0 8px"><div class="label" style="margin:0">Saving for: ${esc(g.name)}</div><button data-act="saveGoal">Edit</button></div>
      <div class="bar" style="--c:var(--good)"><i style="width:${pct * 100}%"></i></div>
      <p class="small" style="margin-top:8px">${reached ? `<b>You've saved ${U.money(sv.money)}.</b> That covers ${esc(g.name)} (${U.money(g.amount)}).` : `<b>${U.money(sv.money)}</b> of ${U.money(g.amount)} · ${U.money(g.amount - sv.money)} to go`}</p>
      <p class="fine" style="margin-top:6px">Counted from the drinks you haven't had, against ${S().settings.baselineDrinks} a week before you started.</p>`;
  }
  App.act.saveGoal = () => {
    const g = S().settings.saveGoal || { name: '', amount: '' };
    const body = UI.sheet(`<h2>Savings goal</h2><p class="muted">What would you like the money you're not spending on drinks to go towards?</p>
      <div class="stack" style="margin-top:16px">
        <label class="field"><span>What for?</span><input class="input" id="sg-name" maxlength="40" placeholder="e.g. A weekend away" value="${esc(g.name)}"></label>
        <label class="field"><span>How much? (${S().settings.currency})</span><input class="input" id="sg-amt" type="number" inputmode="decimal" min="1" max="1000000" value="${g.amount}"></label>
        <button class="btn block" id="sg-save">Save</button>
        ${S().settings.saveGoal ? '<button class="link-btn" style="width:100%" id="sg-clear">Remove goal</button>' : ''}
      </div>`);
    body.querySelector('#sg-save').onclick = () => {
      const name = body.querySelector('#sg-name').value.trim(), amount = parseFloat(body.querySelector('#sg-amt').value);
      if (!name || !(amount > 0)) return UI.toast('Add a name and an amount');
      S().settings.saveGoal = { name, amount }; Store.save(); UI.closeSheet(); App.refresh();
    };
    const clr = body.querySelector('#sg-clear');
    if (clr) clr.onclick = () => { S().settings.saveGoal = null; Store.save(); UI.closeSheet(); App.refresh(); };
  };

  App.views.month = () => {
    const s = S(), list = checkins(), first = list[0], last = lastCheckin();
    const age = ageDays(), start = U.key(new Date(s.profile.createdAt || Date.now()));
    const now = windowStats(U.lastDays(30));
    const then = age >= 45 ? windowStats(Array.from({ length: 30 }, (_, i) => U.addDays(start, i))) : null;
    const arrow = (a, b, goodUp = true) => a === null || b === null || Math.abs(b - a) < 0.05 ? '' : ((b > a) === goodUp ? ' <span style="color:var(--good);font-weight:700">better</span>' : ' <span class="muted">lower than at the start</span>');
    const cmp = (label, a, b, f, goodUp = true) => `<div class="cmp"><span class="grow">${label}</span>${then ? `<span class="muted">${a === null ? '–' : f(a)}</span><span aria-hidden="true">→</span>` : ''}<b>${b === null ? '–' : f(b)}</b>${then ? `<span class="small">${arrow(a, b, goodUp)}</span>` : ''}</div>`;
    const base = s.settings.baselineDrinks;
    return `
    <a class="back" href="#/progress">${I.back} Progress</a>
    <h1 style="margin:4px 0 4px">Is it working?</h1>
    <div class="muted" style="margin-bottom:16px">A step back from the daily list, to see what has changed.</div>
    ${whyLine()}

    <section class="sec">
      <div class="sec-head"><h2>How you feel</h2>${last ? `<span class="small muted">${daysSince(last) === 0 ? 'Checked in today' : `${plural(daysSince(last), 'day')} ago`}</span>` : ''}</div>
      <div class="card">
        ${!first ? `<p class="small muted">Rate four things now. Next month you can see what has changed.</p>`
        : QS.map(x => `<div class="cmp"><span class="grow">${x.name}</span>${list.length > 1 ? `<span class="muted">${first[x.k]}</span><span aria-hidden="true">→</span>` : ''}<b>${last[x.k]}<small>/5</small></b>${list.length > 1 && last[x.k] !== first[x.k] ? `<span class="small" style="${last[x.k] > first[x.k] ? 'color:var(--good);font-weight:700' : 'color:var(--muted)'}">${last[x.k] > first[x.k] ? '+' : ''}${last[x.k] - first[x.k]}</span>` : ''}</div>`).join('')}
        ${first && list.length === 1 ? `<p class="fine" style="margin-top:10px">Your starting point, from ${U.pretty(first.date)}. Check in again in ${plural(Math.max(0, 30 - daysSince(first)), 'day')} to compare.</p>` : ''}
        ${list.length > 1 ? `<p class="fine" style="margin-top:10px">${U.pretty(first.date)} → ${U.pretty(last.date)}</p>` : ''}
        ${checkinDue() ? `<button class="btn block" style="margin-top:14px" data-act="checkin">${first ? 'Check in now · +20 XP' : 'Set your starting point · +20 XP'}</button>` : ''}
      </div>
    </section>

    <section class="sec">
      <div class="sec-head"><h2>From your logs</h2><span class="small muted">${then ? 'First month → latest' : 'Last 30 days'}</span></div>
      <div class="card">
        ${cmp('Drinks a week', then ? then.drinks : null, now.drinks, fmt, false)}
        ${cmp('Alcohol-free days a week', then ? then.dry : null, now.dry, fmt)}
        ${cmp('Active minutes a week', then ? then.minutes : null, now.minutes, v => Math.round(v))}
        ${cmp('Average sleep', then ? then.sleep : null, now.sleep, v => U.hm(v))}
        ${cmp('Mornings on schedule', then ? then.onSch : null, now.onSch, v => Math.round(v) + '%')}
        ${cmp('Average mood', then ? then.mood : null, now.mood, v => v.toFixed(1) + '/5')}
        <p class="fine" style="margin-top:10px">${now.drinks !== null && base ? `Before you started you drank about ${base} a week. Over the last 30 days it's ${fmt(now.drinks)}. ` : ''}${then ? '' : 'Once you have about six weeks of logs, this compares your first month with your latest.'} A dash means not enough was logged.</p>
      </div>
    </section>

    <section class="sec"><h2 style="margin-bottom:10px">Money</h2><div class="card">${savingsBlock()}</div></section>

    <section class="sec"><div class="list"><a class="item compact" href="#/trends"><span class="grow"><span class="t" style="display:block">Trends</span><span class="s" style="display:block">Week by week, for the last 4 weeks or 3 months</span></span>${chev()}</a></div></section>

    ${list.length > 1 ? section(`<h2 style="margin-bottom:10px">Past check-ins</h2><div class="list">${list.slice().reverse().map(c => `<div class="item compact"><span class="grow"><span class="t" style="display:block">${U.pretty(c.date)}</span><span class="s" style="display:block">${QS.map(x => `${x.name} ${c[x.k]}`).join(' · ')}</span></span></div>`).join('')}</div>`) : ''}`;
  };

  /* ================= TRENDS ================= */
  function weekStats(wk) {
    const s = S(), days = U.weekDays(wk);
    const nights = days.map(q.sleepOn).filter(Boolean);
    const moods = days.map(d => (s.moods[d] || {}).mood).filter(Boolean);
    return {
      wk, minutes: U.sum(days.map(q.moveMinutes)), drinks: q.drinksWeek(wk),
      logged: days.filter(d => s.drinks[d] !== undefined).length, dry: days.filter(d => s.drinks[d] === 0).length,
      sleep: nights.length ? U.avg(nights.map(n => n.hours)) : 0, mood: moods.length ? U.avg(moods) : 0,
      veg: days.filter(d => q.fuel(d).veg >= s.settings.vegGoal).length
    };
  }
  App.views.trends = () => {
    const s = S(), sg = s.settings, n = App.ui.trend === 13 ? 13 : 4;
    const weeks = Array.from({ length: n }, (_, i) => weekStats(U.addDays(U.weekStart(), -7 * (n - 1 - i))));
    const dm = k => { const d = U.parse(k); return `${d.getDate()}/${d.getMonth() + 1}`; };
    const labels = weeks.map((w, i) => n === 4 || i % 4 === 0 || i === n - 1 ? dm(w.wk) : '');
    const ch = (title, note, get, opts = {}, text = v => v || undefined) => `<section class="sec"><div class="sec-head"><h2>${title}</h2><span class="small muted">${note}</span></div>
      <div class="card">${UI.chart(weeks.map(w => ({ key: w.wk, v: get(w), text: n === 4 ? text(get(w)) : undefined })), { height: 90, labels, label: `${title}, last ${n} weeks`, ...opts })}</div></section>`;
    const reviews = Object.entries(s.reviews).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 26);
    return `
    <a class="back" href="#/progress">${I.back} Progress</a>
    <h1 style="margin:4px 0 4px">Trends</h1>
    <div class="muted" style="margin-bottom:16px">One bar per week (Monday to Sunday). The last bar is this week so far.</div>
    <div class="seg">
      <button class="${n === 4 ? 'on' : ''}" data-act="setUi" data-k="trend" data-v="4" data-num="1">4 weeks</button>
      <button class="${n === 13 ? 'on' : ''}" data-act="setUi" data-k="trend" data-v="13" data-num="1">3 months</button>
    </div>
    ${ch('Drinks', `limit ${sg.drinkLimit} a week`, w => w.drinks, { color: 'var(--drink)', max: Math.max(sg.drinkLimit + 2, ...weeks.map(w => w.drinks)), goal: sg.drinkLimit || undefined, goalLabel: sg.drinkLimit }, v => v ? fmt(v) : undefined)}
    ${ch('Alcohol-free days', 'out of 7', w => w.dry, { color: 'var(--good)', max: 7 })}
    ${ch('Active minutes', `goal ${sg.moveGoal}`, w => w.minutes, { color: 'var(--move)', max: Math.max(sg.moveGoal + 30, ...weeks.map(w => w.minutes)), goal: sg.moveGoal, goalLabel: sg.moveGoal })}
    ${ch('Average sleep', `goal ${sg.sleepGoal}h`, w => w.sleep, { color: 'var(--sleep)', max: Math.max(10, sg.sleepGoal + 2), goal: sg.sleepGoal, goalLabel: sg.sleepGoal + 'h' }, v => v ? v.toFixed(1) : undefined)}
    ${ch('Mood', 'average out of 5', w => w.mood, { color: 'var(--rose)', max: 5 }, v => v ? v.toFixed(1) : undefined)}
    ${ch('Fruit &amp; veg goal', 'days out of 7', w => w.veg, { color: 'var(--food)', max: 7 })}

    <section class="sec">
      <h2 style="margin-bottom:10px">Past weekly reviews</h2>
      ${reviews.length ? `<div class="list">${reviews.map(([wk, r]) => { const w = weekStats(wk); return `<div class="item compact"><span class="grow"><span class="t" style="display:block">Week of ${U.pretty(wk)}</span><span class="s" style="display:block">${fmt(w.drinks)} drinks · ${plural(w.dry, 'alcohol-free day')} · ${w.minutes} active min</span>${r.focus ? `<span class="s" style="display:block;color:var(--text);margin-top:4px;white-space:normal">Focus: ${esc(r.focus)}</span>` : ''}</span></div>`; }).join('')}</div>`
      : '<div class="card empty">No weekly reviews yet. The first one appears on Sunday evening.</div>'}
    </section>
    <section class="sec"><div class="list"><a class="item compact" href="#/month"><span class="grow"><span class="t" style="display:block">Is it working?</span><span class="s" style="display:block">Your first month against your latest</span></span>${chev()}</a></div></section>`;
  };

  /* ================= HEADS-UP FOR TONIGHT ================= */
  function forecast() {
    const s = S(), sg = s.settings, t = U.today(), dow = U.parse(t).getDay();
    if (s.drinks[t] !== undefined) return null;
    const past = U.lastDays(56, yesterday()).filter(d => s.drinks[d] !== undefined);
    const same = past.filter(d => U.parse(d).getDay() === dow);
    const reasons = []; let strong = false;
    if (same.length >= 3 && past.length >= 14) {
      const a = U.avg(same.map(d => s.drinks[d])), all = U.avg(past.map(d => s.drinks[d]));
      if (a >= 2 && a >= all * 1.4) { reasons.push(`${DAYNAME[dow]}s are one of your heavier days: about ${fmt(a)} drinks, against ${fmt(all)} on an average day`); strong = true; }
    }
    const stops = (s.trips || []).filter(x => !x.ok && U.parse(x.date).getDay() === dow).length;
    if (stops >= 2) { reasons.push(`You've stopped at the shop on ${stops} ${DAYNAME[dow]}s`); strong = true; }
    const sl = q.sleepOn(t);
    if (sl && (sl.hours < sg.sleepGoal - 1.5 || sl.quality <= 2)) reasons.push(`You had a short or rough night (${U.hm(sl.hours)}), and tired evenings are harder`);
    const md = s.moods[t];
    if (md && md.stress >= 3) reasons.push('You logged a stressed day');
    const tot = q.drinksWeek(), left = sg.drinkLimit - tot;
    if (tot > 0 && left <= 1) reasons.push(left <= 0 ? `You're at your weekly limit of ${sg.drinkLimit}` : `You have ${fmt(left)} drink left in this week's limit`);
    if (!(strong || reasons.length >= 2)) return null;
    return { reasons };
  }
  function forecastCard() {
    const f = forecast(); if (!f) return '';
    const s = S(), p = s.plans[0];
    const planLine = q.plannedDry() ? 'Today is a planned alcohol-free day.' : p ? `Your plan: if ${esc(p.when)}, then I'll ${esc(p.then)}.` : 'Decide now what you\'ll do instead, while it\'s easy.';
    return section(`<div class="note-card"><b>Heads up for tonight</b>
      <ul class="plain">${f.reasons.map(r => `<li>${r}.</li>`).join('')}</ul>
      <p style="margin-top:8px">${planLine}</p>
      ${why() ? `<p class="small muted" style="margin-top:6px">Your why: ${esc(why())}</p>` : ''}
      <div class="row wrap" style="gap:8px;margin-top:10px">${p || q.plannedDry() ? '' : '<button class="btn sm" data-act="addPlan">Make a plan</button>'}<button class="btn sm secondary" data-act="reset">Evening reset</button></div></div>`);
  }

  /* ================= MINIMUM DAY ================= */
  App.act.minDay = () => {
    const t = U.today(), on = q.minDay(t), used = q.minDaysWeek();
    UI.sheet(`<h2>Minimum day</h2>
      <p class="muted">For days when you're sick, overloaded or travelling. Today's list shrinks to two things: an <b>alcohol check-in</b> and a <b>mood check-in</b>. Do both and your streak is safe.</p>
      <p class="muted" style="margin-top:10px">Everything else stays on the list as optional, and reminders for it stay quiet. You can use this twice a week.</p>
      ${on ? '<button class="btn block" style="margin-top:18px" data-act="minDayOff">Back to the full list</button>'
        : used >= 2 ? `<div class="note-card" style="margin-top:16px">You've used both minimum days this week. A free rest day still protects your streak once a week.</div>`
        : `<button class="btn block" style="margin-top:18px" data-act="minDayOn">Make today a minimum day</button><p class="fine center" style="margin-top:8px">${used} of 2 used this week</p>`}
      <button class="link-btn" style="width:100%;margin-top:4px" data-act="closeSheet">Close</button>`);
  };
  App.act.minDayOn = () => { if (q.minDaysWeek() >= 2) return; (S().minDays || (S().minDays = {}))[U.today()] = true; UI.closeSheet(); App.commit(); UI.toast('Minimum day. Two things, that\'s all.'); };
  App.act.minDayOff = () => {
    const t = U.today();
    if (S().awards[`quest:${t}:all`]) { UI.closeSheet(); return UI.toast('Today\'s minimum list is already done, so it stays a minimum day.'); }
    delete S().minDays[t]; UI.closeSheet(); App.commit();
  };

  /* ================= ONE THING THAT MATTERS + EVENING LIST ================= */
  const dayPlans = () => S().dayPlan || (S().dayPlan = {});
  function dayPlanRow() {
    const t = U.today(), tm = U.addDays(t, 1), p = dayPlans()[t], next = dayPlans()[tm], evening = new Date().getHours() >= 18;
    const today = p
      ? `<div class="one-thing${p.done ? ' done' : ''}"><span class="grow"><span class="k">Today's one thing</span><button class="v" data-act="setDayPlan" data-day="today" aria-label="Edit today's one thing">${esc(p.text)}</button></span>${p.done ? '<span class="done-tag">Done</span>' : '<button class="btn sm secondary" data-act="dayPlanDone">Done</button>'}</div>`
      : `<button class="one-thing empty" data-act="setDayPlan" data-day="today"><span class="grow"><span class="k">Today's one thing</span><span class="v muted">Pick the one thing that matters today</span></span>${chev()}</button>`;
    const tomorrow = !evening ? '' : next
      ? `<button class="one-thing sub" data-act="setDayPlan" data-day="tomorrow"><span class="grow"><span class="k">Tomorrow</span><span class="v">${esc(next.text)}</span></span>${chev()}</button>`
      : `<button class="one-thing sub empty" data-act="setDayPlan" data-day="tomorrow"><span class="grow"><span class="k">Tomorrow</span><span class="v muted">Choose tomorrow's one thing tonight</span></span>${chev()}</button>`;
    return today + tomorrow;
  }
  App.act.setDayPlan = el => {
    const tmr = el.dataset.day === 'tomorrow', day = tmr ? U.addDays(U.today(), 1) : U.today(), cur = dayPlans()[day];
    const body = UI.sheet(`<h2>${tmr ? 'Tomorrow\'s' : 'Today\'s'} one thing</h2>
      <p class="muted">Not a to-do list. The one thing that would make ${tmr ? 'tomorrow' : 'today'} count: work, family, home, anything.</p>
      <label class="field" style="margin-top:16px"><span>The one thing</span><input class="input" id="dp-text" maxlength="80" placeholder="e.g. Call Mum, finish the quote, book the dentist" value="${esc(cur ? cur.text : '')}"></label>
      <button class="btn block" style="margin-top:16px" id="dp-ok">Save</button>
      ${cur ? '<button class="link-btn" style="width:100%;margin-top:4px" id="dp-clear">Remove</button>' : ''}`);
    body.querySelector('#dp-ok').onclick = () => {
      const text = body.querySelector('#dp-text').value.trim();
      if (!text) return UI.toast('Write one thing first');
      dayPlans()[day] = { text, done: cur ? !!cur.done : false };
      UI.closeSheet();
      Game.award(`dayplan:${day}`, 5, tmr ? 'Tomorrow planned' : 'One thing chosen');
      App.commit();
    };
    const clr = body.querySelector('#dp-clear');
    if (clr) clr.onclick = () => { delete dayPlans()[day]; Store.save(); UI.closeSheet(); App.refresh(); };
  };
  App.act.dayPlanDone = () => {
    const t = U.today(), p = dayPlans()[t]; if (!p) return;
    p.done = true;
    Game.award(`dayplan-done:${t}`, 10, 'Your one thing is done');
    App.commit();
  };

  const eveningList = () => S().eveningList || (S().eveningList = []);
  App.eveningOptions = () => eveningList().map(e => ({ id: 'mine-' + e.id, name: e.text, desc: 'From your evening list', icon: 'star', c: 'var(--warn)' }));
  App.eveningPick = () => { const l = eveningList(); return l.length ? l[U.hash(U.today() + 'eve') % l.length].text : ''; };
  App.act.eveningList = () => {
    const html = () => `<h2>Your evening list</h2>
      <p class="muted">Things you'd like your evenings to be for. They show up in Evening reset and when a craving hits, so there's something to do instead.</p>
      <div class="row" style="gap:8px;margin-top:16px"><input class="input grow" id="ev-text" maxlength="60" placeholder="e.g. Guitar, a long walk, call a friend" aria-label="Add to your evening list"><button class="btn sm" id="ev-add">Add</button></div>
      ${eveningList().length ? `<div class="list" style="margin-top:14px">${eveningList().map(e => `<div class="item compact"><span class="grow" style="white-space:normal">${esc(e.text)}</span><button class="icon-btn" data-del="${e.id}" aria-label="Remove ${esc(e.text)}">${I.trash}</button></div>`).join('')}</div>`
        : '<div class="note-card" style="margin-top:14px">Nothing yet. Add two or three things you enjoy or have been meaning to start.</div>'}
      <button class="btn block secondary" style="margin-top:16px" data-act="closeSheet">Done</button>`;
    const draw = () => {
      const body = document.querySelector('#sheet-root .sheet-body') ? UI.sheetBody() : UI.sheet('');
      body.innerHTML = html();
      const add = () => {
        const text = body.querySelector('#ev-text').value.trim(); if (!text) return;
        eveningList().push({ id: U.uid(), text });
        Game.award('evening:first', 10, 'Evening list started');
        Game.evaluate(); Store.save(); draw();
      };
      body.querySelector('#ev-add').onclick = add;
      body.querySelector('#ev-text').onkeydown = e => { if (e.key === 'Enter') add(); };
      body.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { S().eveningList = eveningList().filter(e => e.id !== b.dataset.del); Store.save(); draw(); });
    };
    UI.sheet('', { onClose: () => App.refresh() });
    draw();
  };

  /* ================= CATCHING UP ON YESTERDAY ================= */
  function catchUpCard() {
    const s = S(), t = U.today(), y = yesterday();
    if (s.catchSkip === t || (s.profile.createdAt || Date.now()) >= U.parse(t).getTime()) return '';
    const todo = Game.questsFor(y).filter(x => !x.done);
    if (!todo.length) return '';
    const f = q.fuel(y);
    const row = (title, control) => `<div class="item compact"><span class="grow"><span class="t" style="display:block">${title}</span></span>${control}</div>`;
    const rows = {
      move: () => row('Movement', '<button class="btn sm secondary" data-act="logMove" data-day="yesterday">Log</button>'),
      sleep: () => row('Sleep (the night before)', '<button class="btn sm secondary" data-act="logSleep" data-day="yesterday">Log</button>'),
      veg: () => row(`Fruit &amp; veg · ${f.veg} of ${s.settings.vegGoal}`, `<div class="stepper" role="group" aria-label="Yesterday's servings of fruit and veg"><button data-act="veg" data-d="-1" data-day="yesterday" aria-label="One less">−</button><b>${f.veg}</b><button data-act="veg" data-d="1" data-day="yesterday" aria-label="One more">+</button></div>`),
      sip: () => row('Alcohol', '<span class="row" style="gap:6px"><button class="btn sm secondary" data-act="dry" data-day="yesterday">None</button><button class="btn sm secondary" data-act="sipYesterday">Log drinks</button></span>'),
      mood: () => row('Mood', '<button class="btn sm secondary" data-act="logMood" data-day="yesterday">Check in</button>')
    };
    return section(`<div class="sec-head"><h2>Yesterday</h2><button data-act="catchSkip">Skip</button></div>
      <div class="list">${todo.map(x => rows[x.id]()).join('')}</div>
      <p class="fine" style="margin-top:8px">${plural(todo.length, 'thing')} not logged for ${U.pretty(y)}. Points count towards yesterday, so a late log can still save your streak.</p>`);
  }
  App.act.catchSkip = () => { S().catchSkip = U.today(); Store.save(); App.refresh(); };
  App.act.sipYesterday = () => { App.ui.sipDay = 'yesterday'; App.go('sip'); };

  /* ================= BACKUPS + RECOVERY NOTICE ================= */
  const backupDue = () => ageDays() >= 14 && Date.now() - Math.max(S().lastBackup || 0, S().backupSnooze || 0) > 30 * 864e5;
  App.act.backupLater = () => { S().backupSnooze = Date.now(); Store.save(); App.refresh(); };
  let noticeSeen = false;
  App.act.noticeOk = () => { noticeSeen = true; App.refresh(); };
  function recoveryNotice() {
    if (!Store.recovered || noticeSeen) return '';
    const text = Store.recovered === 'backup'
      ? 'Your saved data was damaged, so Solstice restored the copy from the last day it opened properly. Anything logged since then may be missing.'
      : 'Your saved data couldn\'t be read, so Solstice started fresh. The unreadable copy has been kept on this phone. If you have an exported backup, import it in your profile.';
    return section(`<div class="note-card"><b>About your data</b>${text}<div style="margin-top:10px"><button class="btn sm secondary" data-act="noticeOk">OK</button></div></div>`);
  }

  /* ================= TODAY: where each piece appears ================= */
  App.purpose = {
    whyLine, whyNote, planCard, planNote, suggestCard, savingsBlock, forecast, suggestions, planTick, checkinDue,
    /* directly under the header */
    todayTop: () => whyLine() + recoveryNotice(),
    /* just above the five stops */
    todayPlan: () => dayPlanRow(),
    /* under the stops */
    todayMid() {
      const first = !checkins().length, note = planNote();
      return catchUpCard() + forecastCard()
        + (note ? section(`<div class="note-card"><b>Step-down plan</b>${note}</div>`) : '')
        + (checkinDue() && (first || ageDays() >= 1) ? section(`<a class="card row" href="#/month" style="gap:12px"><span class="grow"><span style="display:block;font-weight:700">${first ? 'Set your starting point' : 'Monthly check-in'}</span><span class="small muted" style="display:block">${first ? '1 minute. So you can see later what has changed. +20 XP' : '1 minute: is it working? +20 XP'}</span></span>${chev()}</a>`) : '');
    },
    /* near the bottom */
    todayBottom() {
      const s = S();
      return (!why() && !s.settings.whyDismissed ? section(`<div class="card row"><div class="grow"><div class="t" style="font-weight:600">What is this all for?</div><div class="small muted">Add one sentence on why you're doing this. It helps most on the hard days.</div></div><button class="btn sm" data-act="editWhy">Add</button><button class="icon-btn" data-act="whyLater" aria-label="Dismiss">${I.close}</button></div>`) : '')
        + (backupDue() ? section(`<div class="card row"><div class="grow"><div class="t" style="font-weight:600">Back up your data</div><div class="small muted">Everything lives on this phone only. ${s.lastBackup ? `Last backup: ${U.pretty(U.key(new Date(s.lastBackup)))}.` : 'You haven\'t made a backup yet.'}</div></div><button class="btn sm" data-act="export">Export</button><button class="icon-btn" data-act="backupLater" aria-label="Remind me later">${I.close}</button></div>`) : '');
    }
  };

  /* run on every render: cheap, and it catches a new week even if the app stayed open */
  App.tick = () => { try { planTick(); } catch (e) { console.warn('plan tick failed', e); } };
})();
