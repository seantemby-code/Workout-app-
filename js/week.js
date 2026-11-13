/* Movement (weekly goal + activity log), mood check-in, weekly review */
(() => {
  const S = () => Store.state, q = Store.q;
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const chev = () => I.right.replace('<svg', '<svg class="chev"');
  const ACTIVITIES = [
    { id: 'walk', name: 'Walk' }, { id: 'run', name: 'Run' }, { id: 'cycle', name: 'Cycle' }, { id: 'swim', name: 'Swim' },
    { id: 'strength', name: 'Weights / gym', strength: true }, { id: 'yoga', name: 'Yoga / stretch' }, { id: 'sport', name: 'Sport' }, { id: 'other', name: 'Other' }
  ];
  const actName = id => (ACTIVITIES.find(a => a.id === id) || { name: 'Activity' }).name;
  const MOODS = ['', 'Low', 'Meh', 'Okay', 'Good', 'Great'];
  const STRESS = ['', 'Calm', 'A little', 'Stressed', 'Very'];
  App.MOODS = MOODS; App.STRESS = STRESS;
  const avg1 = a => a.length ? U.avg(a).toFixed(1) : '–';

  /* ================= MOVEMENT ================= */
  App.moveSummary = (mw = q.moveWeek()) => mw.met
    ? 'Weekly goal met. Rest days are fine'
    : `${mw.minutes}/${mw.goal} min this week · strength ${mw.strengthDays}/${mw.sGoal}`;

  App.views.move = () => {
    const s = S(), mw = q.moveWeek(), week = U.weekDays();
    const maxM = Math.max(30, ...week.map(q.moveMinutes));
    const items = [
      ...s.workouts.filter(w => week.includes(w.date)).map(w => ({ date: w.date, ts: w.ts, t: w.name, m: Math.max(1, Math.round(w.duration / 60)), strength: q.isStrength(w) })),
      ...s.activities.filter(a => week.includes(a.date)).map(a => ({ date: a.date, ts: a.ts, t: actName(a.type), m: a.minutes, strength: a.strength, id: a.id }))
    ].sort((a, b) => b.ts - a.ts);
    return `
    <a class="back" href="#/progress">${I.back} Progress</a>
    <h1 style="margin:4px 0 4px">Movement</h1>
    <div class="muted" style="margin-bottom:16px">Weekly goal: ${mw.goal} active minutes and ${plural(mw.sGoal, 'strength day')}</div>
    <div class="grid2"><button class="btn block" data-act="logMove">Log activity</button><a class="btn block secondary" href="#/train">Workouts</a></div>

    <section class="sec">
      <div class="sec-head"><h2>This week</h2><span class="small ${mw.met ? '' : 'muted'}" style="${mw.met ? 'color:var(--good);font-weight:700' : ''}">${mw.met ? 'Goal met' : ''}</span></div>
      <div class="card">
        <div class="label" style="margin-top:0">Active minutes · ${mw.minutes} of ${mw.goal}</div>
        <div class="bar" style="--c:var(--move)"><i style="width:${Math.min(mw.minutes / mw.goal, 1) * 100}%"></i></div>
        <div class="label">Strength days · ${mw.strengthDays} of ${mw.sGoal}</div>
        <div class="bar" style="--c:var(--move)"><i style="width:${Math.min(mw.strengthDays / Math.max(1, mw.sGoal), 1) * 100}%"></i></div>
        <div style="margin-top:16px">${UI.chart(week.map(d => { const m = q.moveMinutes(d); return { key: d, v: m, text: m || undefined, color: q.strengthOn(d) ? 'var(--sleep)' : null, faded: d > U.today() }; }), { color: 'var(--move)', height: 90, max: maxM })}</div>
        <p class="fine" style="margin-top:8px"><span class="dot" style="--c:var(--sleep);display:inline-block;vertical-align:middle"></span> Strength days</p>
      </div>
    </section>

    <section class="sec">
      <h2 style="margin-bottom:10px">Logged this week</h2>
      ${items.length ? `<div class="list">${items.map(i => `<div class="item compact"><span class="grow"><span class="t" style="display:block">${U.esc(i.t)}${i.strength ? ' · strength' : ''}</span><span class="s" style="display:block">${U.ago(i.date)} · ${i.m} min</span></span>
        ${i.id ? `<button class="icon-btn" data-act="delMove" data-id="${i.id}" aria-label="Delete">${I.trash}</button>` : ''}</div>`).join('')}</div>`
        : `<div class="card empty">Nothing yet this week. A 10-minute walk counts.</div>`}
    </section>

    <section class="sec"><div class="note-card"><b>Why weekly?</b>Australian guidelines ask for 2½ to 5 hours of moderate activity a week, plus muscle strengthening on 2 days. Walking counts, and rest days are part of the plan.</div></section>`;
  };

  App.act.logMove = el => {
    let type = 'walk', minutes = 20;
    const late = !!(el && el.dataset && el.dataset.day === 'yesterday'), day = late ? U.addDays(U.today(), -1) : U.today();
    const body = UI.sheet(`<h2>Log activity</h2><p class="muted">${late ? `Yesterday (${U.pretty(day)})` : 'Today'}. Anything that gets you a little out of breath counts.</p>
      <div class="label">What did you do?</div>
      <div class="chips" id="mv-type">${ACTIVITIES.map(a => `<button class="chip ${a.id === type ? 'on' : ''}" data-v="${a.id}">${a.name}</button>`).join('')}</div>
      <div class="label">How long?</div>
      <div class="chips" id="mv-min">${[10, 15, 20, 30, 45, 60, 90].map(m => `<button class="chip ${m === minutes ? 'on' : ''}" data-v="${m}">${m} min</button>`).join('')}</div>
      <button class="btn block" style="margin-top:20px" id="mv-save">Save</button>
      <button class="link-btn" style="width:100%;margin-top:4px" data-act="goTrain">Start a guided workout instead</button>`);
    const pick = (sel, cb) => body.querySelector(sel).onclick = e => {
      const b = e.target.closest('[data-v]'); if (!b) return;
      body.querySelectorAll(sel + ' .chip').forEach(x => x.classList.toggle('on', x === b)); cb(b.dataset.v);
    };
    pick('#mv-type', v => type = v);
    pick('#mv-min', v => minutes = +v);
    body.querySelector('#mv-save').onclick = () => {
      const s = S(), t = day, a = { id: U.uid(), date: t, ts: Date.now(), type, minutes, strength: !!(ACTIVITIES.find(x => x.id === type) || {}).strength };
      s.activities.push(a);
      UI.closeSheet();
      if (minutes >= 10 && q.activitiesOn(t).length <= 3) Game.award(`act:${a.id}`, 10, `${actName(type)} logged`, null, t);
      App.commit();
    };
  };
  App.act.goTrain = () => { UI.closeSheet(); App.go('train'); };
  App.act.delMove = el => { if (!confirm('Delete this activity?')) return; S().activities = S().activities.filter(a => a.id !== el.dataset.id); Store.save(); App.refresh(); };

  /* ================= MOOD ================= */
  App.act.logMood = el => {
    const late = !!(el && el.dataset && el.dataset.day === 'yesterday'), day = late ? U.addDays(U.today(), -1) : U.today();
    const cur = S().moods[day] || {};
    let mood = cur.mood || 0, stress = cur.stress || 0;
    const body = UI.sheet(`<h2>${late ? 'How were you feeling yesterday?' : 'How are you feeling?'}</h2><p class="muted">Two taps, plus a note if you want one. Over time you'll see what lifts your mood, and what leads to a drink.</p>
      <div class="label">Mood</div>
      <div class="rating" id="md-mood" style="--c:var(--rose)">${[1, 2, 3, 4, 5].map(i => `<button data-v="${i}" class="${i === mood ? 'on' : ''}" aria-pressed="${i === mood}">${MOODS[i]}</button>`).join('')}</div>
      <div class="label">Stress</div>
      <div class="rating" id="md-stress" style="--c:var(--sleep)">${[1, 2, 3, 4].map(i => `<button data-v="${i}" class="${i === stress ? 'on' : ''}" aria-pressed="${i === stress}">${STRESS[i]}</button>`).join('')}</div>
      <label class="field" style="margin-top:16px"><span>Note (optional)</span><textarea class="input" id="md-note" rows="3" maxlength="280" placeholder="Anything behind today's mood or stress? For example: deadline at work, slept badly." style="padding:10px 12px;min-height:84px;resize:vertical">${U.esc(cur.note || '')}</textarea></label>
      <button class="btn block" style="margin-top:20px" id="md-save" ${mood && stress ? '' : 'disabled'}>Save</button>`);
    const upd = () => body.querySelector('#md-save').disabled = !(mood && stress);
    const pick = (sel, cb) => body.querySelector(sel).onclick = e => {
      const b = e.target.closest('[data-v]'); if (!b) return;
      body.querySelectorAll(sel + ' button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); cb(+b.dataset.v); upd();
    };
    pick('#md-mood', v => mood = v);
    pick('#md-stress', v => stress = v);
    body.querySelector('#md-save').onclick = () => {
      const note = body.querySelector('#md-note').value.trim();
      S().moods[day] = { mood, stress, ts: Date.now(), ...(note ? { note } : {}) };
      UI.closeSheet();
      App.commit();
      if (!late && stress >= 3 && new Date().getHours() >= 12) setTimeout(() => UI.toast('Tough day. If the evening pulls at you, try a swap from "Having a craving?"'), 2200);
    };
  };

  /* compare two groups of days on a value; null until both have 3+ days */
  function compare(days, inA, val) {
    const a = [], b = [];
    days.forEach(d => { const v = val(d); if (v === undefined || v === null) return; (inA(d) ? a : b).push(v); });
    return a.length >= 3 && b.length >= 3 ? { a: U.avg(a), b: U.avg(b) } : null;
  }

  App.views.mood = () => {
    const s = S(), days = U.lastDays(7), all = U.lastDays(60);
    const m = d => (s.moods[d] || {}).mood, st = d => (s.moods[d] || {}).stress;
    const recent = days.map(m).filter(Boolean), recentS = days.map(st).filter(Boolean);
    const moved = compare(all, d => q.moveMinutes(d) >= 20, m);
    const stressDrinks = compare(all.filter(d => s.drinks[d] !== undefined), d => st(d) >= 3, d => st(d) ? s.drinks[d] : undefined);
    const afterDry = compare(all.filter(d => s.drinks[U.addDays(d, -1)] !== undefined), d => s.drinks[U.addDays(d, -1)] === 0, m);
    const row = (title, c, fmt, aLabel, bLabel, empty) => `<div><div class="label" style="margin:0 0 4px">${title}</div>${c
      ? `<div class="inline-stats"><div><b>${fmt(c.a)}</b><span>${aLabel}</span></div><div><b>${fmt(c.b)}</b><span>${bLabel}</span></div></div>`
      : `<p class="small muted">${empty}</p>`}</div>`;
    return `
    <a class="back" href="#/progress">${I.back} Progress</a>
    <h1 style="margin:4px 0 16px">Mood</h1>
    <button class="btn block" data-act="logMood">${s.moods[U.today()] ? 'Update today' : 'Check in now'}</button>

    <section class="sec">
      <h2 style="margin-bottom:10px">Last 7 days</h2>
      <div class="card">
        ${UI.chart(days.map(d => ({ key: d, v: m(d) || 0, text: m(d) ? MOODS[m(d)][0] : undefined })), { color: 'var(--rose)', max: 5, height: 90 })}
        <div class="divider"></div>
        <div class="inline-stats"><div><b>${avg1(recent)}</b><span>Mood /5</span></div><div><b>${avg1(recentS)}</b><span>Stress /4</span></div></div>
      </div>
    </section>

    <section class="sec">
      <h2 style="margin-bottom:10px">What we've noticed</h2>
      <div class="card stack" style="gap:14px">
        ${row('Mood on days you moved 20+ minutes', moved, v => v.toFixed(1), 'Moved', 'Didn\'t', 'Check in on a few active and quiet days to compare.')}
        ${row('Drinks on stressed days', stressDrinks, v => v.toFixed(1), 'Stressed', 'Calmer', 'Check in on mood and drinks for a couple of weeks to see if stress leads to a drink.')}
        ${row('Mood the day after', afterDry, v => v.toFixed(1), 'No alcohol', 'Drinking', 'Log a few alcohol-free and drinking evenings to compare the next day.')}
      </div>
    </section>

    <section class="sec"><div class="note-card"><b>Did you know?</b>Walking, yoga and strength training all reduced symptoms of depression in a large 2024 review of trials. Moving is one of the best "swaps" for a stressful evening.</div></section>

    ${Object.keys(s.moods).length ? `<section class="sec"><h2 style="margin-bottom:10px">History</h2><div class="list">
      ${Object.keys(s.moods).sort().reverse().slice(0, 14).map(d => `<div class="item compact"><span class="grow"><span class="t" style="display:block">${MOODS[s.moods[d].mood]} · ${STRESS[s.moods[d].stress] === 'Very' ? 'very stressed' : STRESS[s.moods[d].stress].toLowerCase()}</span><span class="s" style="display:block">${U.pretty(d)}</span>${s.moods[d].note ? `<span class="s mood-note" style="display:block;color:var(--text);margin-top:4px">“${U.esc(s.moods[d].note)}”</span>` : ''}</span></div>`).join('')}
    </div></section>` : ''}`;
  };

  /* ================= WEEKLY REVIEW ================= */
  /* Sundays review the current week; other days review the week just gone */
  App.reviewWeek = () => { const t = U.today(); return U.parse(t).getDay() === 0 ? U.weekStart(t) : U.weekStart(U.addDays(t, -7)); };
  App.reviewDue = () => {
    const t = U.today(), dow = U.parse(t).getDay(), h = new Date().getHours();
    return ((dow === 0 && h >= 16) || dow === 1) && !S().reviews[App.reviewWeek()];
  };
  App.weekFocus = () => { const r = Object.values(S().reviews).filter(r => r.focus && Date.now() - r.ts < 8 * 864e5).sort((a, b) => b.ts - a.ts)[0]; return r && r.focus; };

  App.views.review = () => {
    const s = S(), sg = s.settings, wk = App.reviewWeek(), days = U.weekDays(wk);
    const done = s.reviews[wk];
    const mw = q.moveWeek(wk), drinks = q.drinksWeek(wk);
    const dry = days.filter(d => s.drinks[d] === 0).length, logged = days.filter(d => s.drinks[d] !== undefined).length;
    const kept = days.filter(d => s.drinks[d] === 0 && q.plannedDry(d)).length, planned = days.filter(d => q.plannedDry(d) && d <= U.today()).length;
    const nights = days.map(q.sleepOn).filter(Boolean), onSch = nights.filter(q.onSchedule).length;
    const moods = days.map(d => s.moods[d]).filter(Boolean);
    const wins = [];
    if (mw.met) wins.push('You met the movement guideline');
    else if (mw.minutes >= mw.goal / 2) wins.push(`${mw.minutes} active minutes, over halfway`);
    if (drinks <= sg.drinkLimit && logged >= 5) wins.push(`Within your drinks goal (${+drinks.toFixed(1)} of ${sg.drinkLimit})`);
    if (dry) wins.push(`${plural(dry, 'alcohol-free day')}${planned ? `, ${kept} of ${planned} planned` : ''}`);
    if (nights.length && onSch >= Math.ceil(nights.length / 2)) wins.push(`Woke on schedule ${onSch} of ${nights.length} mornings`);
    if (!wins.length) wins.push('You showed up and looked at your week. That\'s where change starts');
    const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0], DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const stat = (k, v, sub) => `<div class="stat"><div class="k">${k}</div><div class="v">${v}</div>${sub ? `<div class="small muted" style="margin-top:2px">${sub}</div>` : ''}</div>`;
    return `
    <a class="back" href="#/home">${I.back} Today</a>
    <h1 style="margin:4px 0 4px">Your week</h1>
    <div class="muted" style="margin-bottom:16px">${U.pretty(days[0])} to ${U.pretty(days[6])}</div>
    ${App.purpose.whyLine()}

    <div class="stats">
      ${stat('Active minutes', `${mw.minutes}<small>/ ${mw.goal}</small>`, `Strength ${mw.strengthDays} of ${mw.sGoal}`)}
      ${stat('Drinks', `${+drinks.toFixed(1)}<small>/ ${sg.drinkLimit}</small>`, `${plural(dry, 'alcohol-free day')}`)}
      ${stat('On-schedule mornings', `${onSch}<small>/ ${nights.length}</small>`, nights.length ? `Avg ${U.hm(U.avg(nights.map(n => n.hours)))}` : 'No nights logged')}
      ${stat('Mood', moods.length ? `${U.avg(moods.map(m => m.mood)).toFixed(1)}<small>/ 5</small>` : '–', moods.length ? `Stress ${U.avg(moods.map(m => m.stress)).toFixed(1)} / 4` : 'No check-ins')}
    </div>

    <section class="sec">
      <h2 style="margin-bottom:10px">Wins</h2>
      <div class="list">${wins.map(w => `<div class="item compact">${Art.badge(I.check, 'var(--good)', false, true)}<span class="grow small" style="white-space:normal">${w}.</span></div>`).join('')}</div>
    </section>

    ${App.purpose.suggestCard()}

    <section class="sec">
      <h2 style="margin-bottom:10px">Plan next week</h2>
      <div class="card">
        <div class="label" style="margin-top:0">Alcohol-free days</div>
        <div class="chips">${DAY_ORDER.map(d => { const on = (sg.afDays || []).includes(d); return `<button class="chip ${on ? 'on' : ''}" data-act="afDay" data-d="${d}" aria-pressed="${on}">${DAY_SHORT[d]}</button>`; }).join('')}</div>
        <label class="field" style="margin-top:16px"><span>One thing to focus on</span><input class="input" id="rv-focus" maxlength="80" placeholder="e.g. Walk at lunch on Tuesday and Thursday" value="${U.esc(done ? done.focus || '' : App.ui.reviewFocus || '')}"></label>
        <p class="fine" style="margin-top:8px">A new week is a good time to set goals. People are more likely to act on goals at the start of a week.</p>
      </div>
    </section>

    <button class="btn block" style="margin-top:20px" data-act="finishReview">${done ? 'Update plan' : 'Finish review · +30 XP'}</button>`;
  };
  App.views.review.mount = () => {
    const f = document.getElementById('rv-focus');
    if (f) f.oninput = () => { App.ui.reviewFocus = f.value; };
  };
  App.act.finishReview = () => {
    const s = S(), wk = App.reviewWeek(), focus = (document.getElementById('rv-focus') || {}).value || '';
    s.reviews[wk] = { ts: Date.now(), focus: focus.trim() };
    App.ui.reviewFocus = '';
    Game.award(`review:${wk}`, 30, 'Week reviewed');
    Game.evaluate(); Store.save();
    App.go('home');
  };
})();
