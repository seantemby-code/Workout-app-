/* Today (daily checklist) + Profile */
(() => {
  const S = () => Store.state, q = Store.q;
  const QUAL = ['', 'Rough', 'Restless', 'Okay', 'Good', 'Great'];
  const initial = () => U.esc((S().profile.name || 'S')[0].toUpperCase());

  /* friendly but clear: greetings vary, but always say something literal */
  const GREETINGS = {
    morning: ['Good morning, {n}', 'Morning, {n}', 'Hi {n}, good morning', 'Welcome back, {n}'],
    afternoon: ['Good afternoon, {n}', 'Hi {n}', 'Welcome back, {n}', 'Afternoon, {n}'],
    evening: ['Good evening, {n}', 'Hi {n}', 'Welcome back, {n}', 'Evening, {n}'],
    night: ['Hi {n}, it\'s late', 'Good evening, {n}', 'Hi {n}']
  };
  function greeting(h) {
    const band = h < 5 || h >= 22 ? 'night' : h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening';
    const list = GREETINGS[band], name = S().profile.name || 'there';
    return list[U.hash(U.today() + band) % list.length].replace('{n}', U.esc(name));
  }
  const SHORT = { move: 'movement', sleep: 'sleep log', veg: 'fruit & veg', sip: 'alcohol check-in', mood: 'mood check-in' };
  const NEXT = { move: 'log some movement (a 10-minute walk counts)', sleep: 'log your sleep', veg: 'log some fruit or veg', sip: 'check in on alcohol', mood: 'check in on your mood' };
  const joinList = a => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`;
  function todayLine(quests) {
    const todo = quests.filter(x => !x.done);
    if (!todo.length) return `All ${quests.length} done today. Well done!`;
    if (todo.length === quests.length) return `You have ${todo.length} things to do today. Start with any one.`;
    return `${todo.length} ${todo.length === 1 ? 'thing' : 'things'} left today: ${joinList(todo.map(x => SHORT[x.id] || x.label.toLowerCase()))}.`;
  }
  function streakLine(st) {
    const n = st.count, best = q.bestXpStreak();
    if (!n) return best > 0 ? 'Your streak starts again today' : 'Start your streak today';
    if (st.atRisk) return `${n}-day streak · yesterday used your rest day`;
    return n >= best ? `${n}-day streak · your best so far` : `${n}-day streak · your best is ${best}`;
  }
  /* a kind, honest setback note with one clear next step */
  function setbackLine(st, quests) {
    const best = q.bestXpStreak();
    if (st.count || !best) return '';
    const next = quests.find(x => !x.done);
    return `Your streak restarted. That's okay, your best of ${best} days still counts.${next ? ` Next step: ${NEXT[next.id] || next.label.toLowerCase()}.` : ''}`;
  }
  function mood(done, h, slept, total = 5) {
    if (done === total) return 'cool';
    if ((h < 11 && !slept) || h >= 22) return 'sleepy';
    if (done >= 4) return 'beaming';
    if (done >= 2) return 'happy';
    return 'calm';
  }
  function cheers() {
    const qs = Game.questsFor(), done = qs.filter(x => x.done).length, next = qs.find(x => !x.done), t = q.totals();
    return [
      `You've done ${done} of ${qs.length} today.`,
      next ? `Next step: ${NEXT[next.id] || next.label.toLowerCase()}.` : 'Everything on today\'s list is done.',
      `You've done ${t.workouts} workout${t.workouts === 1 ? '' : 's'} in total.`,
      `Your best streak is ${q.bestXpStreak()} days.`,
      `You've had ${t.dry} alcohol-free day${t.dry === 1 ? '' : 's'} so far.`
    ];
  }
  let prevDone = null;

  /* one stop on today's line: marker, tappable label (goes to details), one control on the right */
  const stop = (n, href, title, sub, done, control, just, opt) => `<div class="stop${done ? ' done' : ''}${just ? ' just' : ''}${opt ? ' optional' : ''}">
      <span class="mark" data-n="0${n}" aria-hidden="true"></span>
      <a class="grow" href="${href}"><span class="t">${title}</span><span class="s">${opt && !done ? 'Optional today · ' : ''}${sub}</span></a>
      ${control}</div>`;
  const doneTag = '<span class="done-tag">Done</span>';
  const check = () => `<span class="check-done" role="img" aria-label="Done">${Art.sunCheck()}</span>`;
  const stepper = (act, val, label) => `<div class="stepper" role="group" aria-label="${label}"><button data-act="${act}" data-d="-1" aria-label="One less">−</button><b>${val}</b><button data-act="${act}" data-d="1" aria-label="One more">+</button></div>`;
  const chev = () => I.right.replace('<svg', '<svg class="chev"');

  App.views.home = () => {
    const s = S(), lv = Game.level(), st = q.xpStreak();
    const allQ = Game.questsAll(), quests = allQ.filter(x => !x.optional), Q = Object.fromEntries(allQ.map(x => [x.id, x]));
    const minDay = q.minDay(), P = App.purpose;
    const now = new Date(), h = now.getHours();
    const dateStr = now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
    const doneCount = quests.filter(x => x.done).length;
    const t = U.today(), sl = q.sleepOn(t), f = q.fuel(), dr = s.drinks[t], md = s.moods[t], mw = q.moveWeek(), total = quests.length;
    const sg = s.settings;
    const recent = q.sleepRecent(7), avgSleep = U.avg(recent.map(x => x.hours));
    const drinksWk = q.drinksWeek();
    const just = id => !!(prevDone && Q[id].done && !prevDone.has(id));
    const left = total - doneCount, perfect = left === 0;
    const todo = quests.filter(x => !x.done);
    const resetDone = (s.resets || []).some(x => x.date === t && x.kind.indexOf('overload') !== 0);
    const focus = App.weekFocus();
    const best = q.bestXpStreak(), sqN = Math.min(10, Math.max(best, st.count, 1));
    const setback = setbackLine(st, quests);
    const wh = App.wayHome, whDone = wh && wh.doneToday(), whDue = wh && wh.due();
    prevDone = new Set(allQ.filter(x => x.done).map(x => x.id));

    return `
    <header class="t-head">
      <div class="t-top"><span class="brand">SOLSTICE</span><a class="avatar" href="#/me" aria-label="Profile and settings">${initial()}</a></div>
      <div class="t-date">${U.esc(dateStr)}</div>
      ${perfect
        ? `<div class="t-count"><h1 style="max-width:none">All ${total} done</h1></div>`
        : `<div class="t-count"><span class="n" aria-hidden="true">${left}</span><h1><span class="sr">${left} </span><span class="only-light">${left === 1 ? 'stop' : 'stops'} left</span><span class="only-dark">Left today</span></h1></div>`}
      <div class="t-sub">${greeting(h)}. ${minDay ? 'Minimum day: two things, that\'s all. ' : ''}${perfect ? 'Everything on today\'s list is done. Well done!' : left === total ? 'Start with any one.' : `Left: ${joinList(todo.map(x => SHORT[x.id] || x.label.toLowerCase()))}.`}</div>
    </header>
    <div class="t-strip">
      <span class="sq" role="img" aria-label="${st.count}-day streak, best ${best}">${Array.from({ length: sqN }, (_, i) => `<i class="${i < Math.min(st.count, sqN) ? 'on' : ''}"></i>`).join('')}</span>
      <span>${streakLine(st)}</span>
      <span>Level ${lv.level}</span>
    </div>
    ${setback ? `<p class="t-note">${setback}</p>` : ''}
    ${P.todayTop()}
    ${P.todayPlan()}

    <div class="stops" aria-label="Today's list">
      ${stop(1, '#/move', 'Move', App.moveSummary(mw), Q.move.done,
        Q.move.done ? doneTag : '<button class="btn sm" data-act="logMove">Log</button>', just('move'), Q.move.optional)}
      ${stop(2, '#/sleep', 'Sleep',
        sl ? `Woke ${sl.wake} · ${q.onSchedule(sl) ? 'on schedule' : `aim for ${sg.wakeTarget}`} · ${U.hm(sl.hours)}` : 'How did you sleep last night?', Q.sleep.done,
        Q.sleep.done ? doneTag : '<button class="btn sm secondary" data-act="logSleep">Log</button>', just('sleep'), Q.sleep.optional)}
      ${stop(3, '#/fuel', 'Fruit &amp; veg', Q.veg.done ? `${f.veg} servings · goal met` : `${f.veg} of ${sg.vegGoal} servings`, Q.veg.done,
        stepper('veg', f.veg, 'Servings of fruit and veg'), just('veg'), Q.veg.optional)}
      ${stop(4, '#/sip', 'Alcohol',
        dr === undefined ? (q.plannedDry() ? 'Planned alcohol-free day' : 'Not checked in yet') : dr === 0 ? 'Alcohol-free today' : `${dr} drink${dr === 1 ? '' : 's'} today`, Q.sip.done,
        dr === undefined ? '<button class="btn sm secondary" data-act="checkIn">Check in</button>' : doneTag, just('sip'))}
      ${stop(5, '#/mood', 'Mood',
        md ? `${App.MOODS[md.mood]} · stress: ${App.STRESS[md.stress].toLowerCase()}${md.note ? ' · note added' : ''}` : 'How are you feeling today?', Q.mood.done,
        md ? doneTag : '<button class="btn sm secondary" data-act="logMood">Check in</button>', just('mood'))}
    </div>

    ${wh && whDue && !whDone ? `<a class="wh-block" href="#/wayhome"><span class="time">${U.esc(wh.finish())}</span><span class="grow"><span class="t">Way home</span><span class="s">Your plan for the trip home from work</span></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M4 12h15M13 5l7 7-7 7"/></svg></a>` : ''}
    <p class="fine" style="margin:12px 0 0">${minDay && !perfect ? 'Minimum day: do both for a 25 XP bonus, and your streak is safe. ' : ''}${perfect ? `Level ${lv.level} · ${lv.need - lv.into} XP to level ${lv.level + 1}.` : `Finish all ${total} for a 50 XP bonus. Earn 50 XP a day for your streak; you get one free rest day a week${st.restThisWeek ? ' (used)' : ''}. ${lv.need - lv.into} XP to level ${lv.level + 1}.`}</p>

    ${P.todayMid()}
    ${App.reviewDue() ? `<section class="sec"><a class="card row" href="#/review" style="gap:12px"><span class="grow"><span style="display:block;font-weight:700">Your week in review</span><span class="small muted" style="display:block">2 minutes: see your wins and plan next week. +30 XP</span></span>${chev()}</a></section>` : ''}
    ${focus ? `<section class="sec"><div class="note-card"><b>This week's focus</b>${U.esc(focus)}</div></section>` : ''}

    <section class="sec">
      <div class="sec-head"><h2>This week</h2><a href="#/progress">See progress</a></div>
      <a class="card inline-stats" href="#/progress">
        <div><b>${mw.minutes}/${mw.goal}</b><span>Active min</span></div>
        <div><b>${recent.length ? U.hm(avgSleep).replace(' ', '') : '–'}</b><span>Avg sleep</span></div>
        <div><b style="${drinksWk > sg.drinkLimit ? 'color:var(--drink)' : ''}">${+drinksWk.toFixed(1)}/${sg.drinkLimit}</b><span>Drinks</span></div>
      </a>
    </section>

    ${h >= 15 && dr === undefined && s.plans.length ? `<section class="sec"><div class="note-card"><b>Tonight's plan</b>${s.plans.map(p => `If ${U.esc(p.when)}, then I'll ${U.esc(p.then)}.`).join('<br>')}</div></section>` : ''}
    ${App.delayCard ? App.delayCard() : ''}
    <section class="sec">
      <div class="sec-head"><h2>Help right now</h2></div>
      <div class="list">
        ${wh && !(whDue && !whDone) ? `<a class="item compact" href="#/wayhome"><span class="grow"><span class="t" style="display:block">Way home</span><span class="s" style="display:block">${whDone ? 'Logged for today' : 'Your plan for the trip home from work'}</span></span>${whDone ? check() : chev()}</a>` : ''}
        ${h >= 16 ? `<div class="item compact"><span class="grow"><span class="t" style="display:block">Evening reset</span><span class="s" style="display:block">${resetDone ? 'Done today. Well done.' : App.eveningPick() ? `From your list: ${U.esc(App.eveningPick())}` : '10 minutes to unwind instead of a drink'}</span></span>${resetDone ? check() : '<button class="btn sm secondary" data-act="reset">Start</button>'}</div>` : ''}
        <button class="item compact" data-act="overload"><span class="grow"><span class="t" style="display:block">Feeling overloaded?</span><span class="s" style="display:block">Quick ways to calm down</span></span>${chev()}</button>
        <button class="item compact" data-act="urge"><span class="grow"><span class="t" style="display:block">Having a craving?</span><span class="s" style="display:block">Find a swap, breathe, or wait 20 minutes</span></span>${chev()}</button>
        <button class="item compact" data-act="minDay"><span class="grow"><span class="t" style="display:block">${minDay ? 'Minimum day is on' : 'Low-energy day?'}</span><span class="s" style="display:block">${minDay ? 'Two things today. Tap to change' : 'Shrink today\'s list to two things'}</span></span>${minDay ? check() : chev()}</button>
      </div>
    </section>

    ${P.todayBottom()}
    ${!sg.remindersOn && !sg.remPromptDismissed ? `<section class="sec">
      <div class="card row">
        <div class="grow"><div class="t" style="font-weight:600">Turn on reminders</div><div class="small muted">A gentle nudge when it's time to log. Skips anything you've already done.</div></div>
        <button class="btn sm" data-act="reminders">Set up</button>
        <button class="icon-btn" data-act="remDismiss" aria-label="Dismiss">${I.close}</button>
      </div></section>` : ''}
    `;
  };

  /* once-a-day "perfect day" moment */
  App.views.home.mount = () => {
    const s = S(), t = U.today();
    if (Game.questsFor().every(x => x.done) && s.perfectDay !== t) {
      s.perfectDay = t; Store.save();
      const tab = document.querySelector('#tabbar a[data-tab="home"]');
      if (tab) { tab.classList.add('spin'); setTimeout(() => tab.classList.remove('spin'), 1300); }
      if (s.settings.sound) { U.beep(523, .14); setTimeout(() => U.beep(659, .14), 140); setTimeout(() => U.beep(784, .14), 280); setTimeout(() => U.beep(1046, .3), 420); }
      U.buzz([30, 50, 30, 50, 60]);
    }
  };
  App.act.buddy = el => {
    el.classList.remove('wiggle'); void el.offsetWidth; el.classList.add('wiggle');
    setTimeout(() => el.classList.remove('wiggle'), 700);
    const c = cheers(); UI.toast(c[Math.floor(Math.random() * c.length)]);
  };

  /* quick start from Today: uses the Workout tab's last choices */
  App.act.quickStart = () => {
    const rt = Train.generate({ focus: App.ui.focus, minutes: App.ui.minutes });
    App.temp = rt;
    Player.start(rt);
  };

  /* ---------- Profile ---------- */
  App.views.me = () => {
    const s = S(), lv = Game.level(), t = q.totals(), st = s.settings;
    const unlocked = Object.keys(s.achievements).length;
    const num = (k, label, min, max, step = 1) => `<label class="field"><span>${label}</span><input class="input" type="number" inputmode="decimal" data-setting="${k}" min="${min}" max="${max}" step="${step}" value="${st[k]}"></label>`;
    return `
    <a class="back" href="#/home">${I.back} Today</a>
    <header class="page-head" style="margin-top:0">
      <div><h1>${U.esc(s.profile.name || 'Profile')}</h1><div class="muted" style="margin-top:2px">Level ${lv.level} · ${s.profile.xp.toLocaleString()} XP · best streak ${q.bestXpStreak()} days</div></div>
      <span class="avatar">${initial()}</span>
    </header>

    <div class="stats four">
      <div class="stat"><div class="k">Active weeks</div><div class="v">${t.activeWeeks}</div></div>
      <div class="stat"><div class="k">Nights logged</div><div class="v">${t.nights}</div></div>
      <div class="stat"><div class="k">Healthy meals</div><div class="v">${t.wholesome}</div></div>
      <div class="stat"><div class="k">Alcohol-free days</div><div class="v">${t.dry}</div></div>
    </div>

    <section class="sec">
      <div class="sec-head"><h2>Badges</h2><span class="small muted">${unlocked} of ${Game.ACH.length}</span></div>
      <div class="card"><div class="badges">${Game.ACH.map(a => `<div class="badge ${s.achievements[a.id] ? '' : 'locked'}">${Art.medal(a.c, I[a.icon])}<div class="n">${a.name}</div><div class="dsc">${a.desc}</div></div>`).join('')}</div></div>
    </section>

    <section class="sec">
      <h2 style="margin-bottom:10px">What this is for</h2>
      <div class="list">
        <button class="item compact" data-act="editWhy"><span class="grow"><span class="t" style="display:block">Your why</span><span class="s" style="display:block;white-space:normal">${s.profile.why ? U.esc(s.profile.why) : 'One sentence on why you\'re doing this'}</span></span>${I.right.replace('<svg', '<svg class="chev"')}</button>
        <a class="item compact" href="#/month"><span class="grow"><span class="t" style="display:block">Is it working?</span><span class="s" style="display:block">Monthly check-in, your first month against now, savings</span></span>${I.right.replace('<svg', '<svg class="chev"')}</a>
        <button class="item compact" data-act="saveGoal"><span class="grow"><span class="t" style="display:block">Savings goal</span><span class="s" style="display:block">${st.saveGoal ? `${U.esc(st.saveGoal.name)} · ${U.money(st.saveGoal.amount)}` : 'Name what your drinks money goes towards'}</span></span>${I.right.replace('<svg', '<svg class="chev"')}</button>
        <button class="item compact" data-act="eveningList"><span class="grow"><span class="t" style="display:block">Evening list</span><span class="s" style="display:block">${(s.eveningList || []).length ? `${(s.eveningList || []).length} things you want evenings to be for` : 'Things you want your evenings to be for'}</span></span>${I.right.replace('<svg', '<svg class="chev"')}</button>
      </div>
    </section>

    <section class="sec">
      <h2 style="margin-bottom:10px">Goals</h2>
      <div class="card stack">
        <label class="field"><span>Name</span><input class="input" data-setting="name" maxlength="24" value="${U.esc(s.profile.name)}"></label>
        <div><div class="label">Fitness level</div><div class="seg">${Object.entries(LEVELS).map(([k, v]) => `<button class="${st.level === k ? 'on' : ''}" data-act="setLevel" data-v="${k}">${v.name}</button>`).join('')}</div></div>
        <div class="grid2">${num('moveGoal', 'Active minutes a week', 30, 600, 10)}${num('strengthGoal', 'Strength days a week', 0, 7)}</div>
        <div class="grid2"><label class="field"><span>Wake-up time</span><input class="input" type="time" data-setting="wakeTarget" value="${st.wakeTarget}"></label>${num('sleepGoal', 'Sleep (hours)', 5, 11, 0.5)}</div>
        <div class="grid2">${num('vegGoal', 'Fruit &amp; veg a day', 1, 12)}${num('drinkLimit', 'Drinks a week (max)', 0, 60)}</div>
        <div class="grid2">${num('dayLimit', 'Drinks a day (max)', 0, 20)}${num('baselineDrinks', 'Drinks a week before', 0, 100)}</div>
        <div class="grid2">${num('drinkPrice', 'Price per drink', 0, 100, 0.5)}<span></span></div>
        <p class="fine">Australian guidelines: no more than 10 standard drinks a week and 4 on any day.${st.drinkPlan && !st.drinkPlan.done ? ` A step-down plan is running: your weekly limit moves towards ${st.drinkPlan.to}. Change it on the Alcohol page.` : ''}</p>
        <label class="field"><span>Currency</span><select class="input" data-setting="currency">${['USD', 'AUD', 'GBP', 'EUR', 'CAD', 'NZD'].map(c => `<option ${st.currency === c ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
      </div>
    </section>

    <section class="sec">
      <h2 style="margin-bottom:10px">Settings</h2>
      <div class="list">
        <button class="item compact" data-act="reminders"><span class="grow"><span class="t" style="display:block">Reminders</span><span class="s" style="display:block">${st.remindersOn ? `${Reminders.DEFS.filter(d => Reminders.cfg(d.id).on).length} on` : 'Off'}</span></span>${I.right.replace('<svg', '<svg class="chev"')}</button>
        <div class="item compact"><span class="grow"><span class="t" style="display:block">Vibration</span><span class="s" style="display:block">Gentle buzz for timers and reminders</span></span><button class="switch ${st.vibrate !== false ? 'on' : ''}" data-act="toggleSetting" data-k="vibrate" role="switch" aria-checked="${st.vibrate !== false}" aria-label="Vibration"></button></div>
        <div class="item compact"><span class="grow"><span class="t" style="display:block">Sounds</span><span class="s" style="display:block">Beeps and chimes</span></span><button class="switch ${st.sound ? 'on' : ''}" data-act="toggleSetting" data-k="sound" role="switch" aria-checked="${!!st.sound}" aria-label="Sounds"></button></div>
        <div class="item compact"><span class="grow"><span class="t" style="display:block">Spoken workout cues</span><span class="s" style="display:block">Says each exercise and rest aloud</span></span><button class="switch ${st.voice ? 'on' : ''}" data-act="toggleSetting" data-k="voice" role="switch" aria-checked="${!!st.voice}" aria-label="Spoken workout cues"></button></div>
        <div class="item compact"><span class="grow"><span class="t" style="display:block">Discreet notifications</span><span class="s" style="display:block">Nothing about drinking on your lock screen</span></span><button class="switch ${st.discreet ? 'on' : ''}" data-act="toggleSetting" data-k="discreet" role="switch" aria-checked="${!!st.discreet}" aria-label="Discreet notifications"></button></div>
        <div class="item compact"><span class="grow"><span class="t" style="display:block">Animations</span><span class="s" style="display:block">Popping ticks and small movements</span></span><button class="switch ${st.motion !== false ? 'on' : ''}" data-act="toggleSetting" data-k="motion" role="switch" aria-checked="${st.motion !== false}" aria-label="Animations"></button></div>
      </div>
    </section>

    <section class="sec">
      <h2 style="margin-bottom:10px">Your data</h2>
      <div class="card">
        <p class="small muted">Everything is stored on this phone only. Export a backup now and then, or to move to a new phone. ${s.lastBackup ? `Last backup: ${U.pretty(U.key(new Date(s.lastBackup)))}.` : 'No backup made yet.'}</p>
        <div class="row wrap" style="margin-top:12px;gap:8px">
          <button class="btn sm secondary" data-act="export">Export backup</button>
          <label class="btn sm secondary" style="cursor:pointer">Import backup<input type="file" accept="application/json" id="import-file" hidden></label>
          <button class="btn sm danger" data-act="resetAll">Erase everything</button>
        </div>
      </div>
      <p class="fine center" style="margin-top:20px">Solstice · not medical advice</p>
    </section>`;
  };
  App.views.me.mount = () => {
    document.querySelectorAll('[data-setting]').forEach(inp => inp.onchange = () => {
      const k = inp.dataset.setting, s = S();
      if (k === 'name') s.profile.name = inp.value.trim();
      else if (k === 'currency') s.settings.currency = inp.value;
      else if (k === 'wakeTarget') { if (inp.value) s.settings.wakeTarget = inp.value; }
      else { const v = parseFloat(inp.value); if (!isNaN(v)) s.settings[k] = U.clamp(v, +inp.min, +inp.max); }
      // a manual change to the weekly limit also moves the step-down plan to that level
      if (k === 'drinkLimit' && s.settings.drinkPlan && !s.settings.drinkPlan.done) s.settings.drinkPlan.level = s.settings.drinkLimit;
      Store.save(); UI.toast('Saved'); App.refresh();
    });
    const f = document.getElementById('import-file');
    if (f) f.onchange = async () => {
      try {
        const data = JSON.parse(await f.files[0].text());
        const why = Store.problem(data);
        if (why) throw new Error(why);
        if (!confirm('Replace all current data with this backup?')) return;
        Store.replace(data); UI.toast('Backup restored'); App.refresh();
      } catch (e) { alert('That file can\'t be used as a Solstice backup. Your current data has not been changed.'); }
      f.value = '';
    };
  };

  App.act.toggleSound = () => { S().settings.sound = !S().settings.sound; Store.save(); App.refresh(); };
  App.act.toggleSetting = el => {
    const k = el.dataset.k, st = S().settings;
    st[k] = ['sound', 'voice', 'discreet'].includes(k) ? !st[k] : st[k] === false; // the rest default to on
    Store.save(); App.refresh();
    if (k === 'vibrate' && st.vibrate) U.buzz(40);
    if (k === 'discreet') Reminders.sync();
  };
  App.act.export = () => {
    const blob = new Blob([JSON.stringify(S(), null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `solstice-backup-${U.today()}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    S().lastBackup = Date.now(); Store.save(); App.refresh();
  };
  App.act.resetAll = () => {
    if (!confirm('Erase all workouts, logs, points and badges? This can\'t be undone.')) return;
    Store.reset(); location.hash = '#/home'; location.reload();
  };
})();
