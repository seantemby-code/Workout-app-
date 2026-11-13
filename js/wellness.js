/* Progress tab + detail pages (sleep, eating, alcohol) + quick-log sheets */
(() => {
  const S = () => Store.state, q = Store.q;
  const QUAL = ['', 'Rough', 'Poor', 'Okay', 'Good', 'Great'];
  const chev = () => I.right.replace('<svg', '<svg class="chev"');
  const tipOfDay = (arr, salt = '') => arr[U.hash(U.today() + salt) % arr.length];
  const sleepHours = (bed, wake) => { const m = (U.toMin(wake) - U.toMin(bed) + 1440) % 1440; return (m || 1440) / 60; };
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

  /* ================= PROGRESS ================= */
  App.views.progress = () => {
    const s = S(), sg = s.settings, days = U.lastDays(7), week = U.weekDays();
    const mw = q.moveWeek();
    const recent = q.sleepRecent(7), avg = U.avg(recent.map(x => x.hours));
    const onSch = recent.filter(q.onSchedule).length;
    const moods = days.map(d => (s.moods[d] || {}).mood).filter(Boolean);
    const vegDays = days.filter(d => q.fuel(d).veg >= sg.vegGoal).length;
    const drinks = q.drinksWeek(), sv = q.savings(), dry = q.dryStreak();
    const maxD = Math.max(4, ...week.map(d => s.drinks[d] || 0));
    const hist = s.workouts.slice(-5).reverse();
    const head = (icon, color, title) => `<div class="head">${Art.badge(icon, color, false, true)}<h3 class="grow">${title}</h3>${chev()}</div>`;
    return `
    <header class="page-head">
      <div><h1>Progress</h1><div class="muted" style="margin-top:2px">The last 7 days</div></div>
      <a class="avatar" href="#/me" aria-label="Profile and settings">${U.esc((s.profile.name || 'S')[0].toUpperCase())}</a>
    </header>
    <div class="grid2" style="margin-bottom:14px"><a class="btn sm secondary" href="#/trends">Trends</a><a class="btn sm secondary" href="#/month">Is it working?</a></div>

    <a class="card pcard" href="#/move">
      ${head(I.dumbbell, 'var(--move)', 'Movement')}
      <div class="big">${mw.minutes}<small>of ${mw.goal} active min this week</small></div>
      <div class="note">${mw.met ? 'Weekly goal met' : `Strength ${mw.strengthDays} of ${mw.sGoal} days`} · walks count</div>
      ${UI.chart(days.map(d => { const m = q.moveMinutes(d); return { key: d, v: m, text: m || undefined, color: q.strengthOn(d) ? 'var(--sleep)' : null }; }), { color: 'var(--move)', height: 80 })}
    </a>

    <a class="card pcard" href="#/sleep">
      ${head(I.sleep, 'var(--sleep)', 'Sleep')}
      <div class="big">${recent.length ? U.hm(avg) : '–'}<small>average</small></div>
      <div class="note">${recent.length ? `Woke on schedule ${onSch} of ${recent.length} mornings (${sg.wakeTarget})` : 'Log a night to see your sleep here'}</div>
      ${UI.chart(days.map(d => { const e = q.sleepOn(d); return { key: d, v: e ? e.hours : 0 }; }), { color: 'var(--sleep)', height: 80, max: Math.max(10, sg.sleepGoal + 2), goal: sg.sleepGoal, goalLabel: sg.sleepGoal + 'h' })}
    </a>

    <a class="card pcard" href="#/fuel">
      ${head(I.apple, 'var(--food)', 'Eating')}
      <div class="big">${vegDays}<small>of 7 days on fruit &amp; veg goal</small></div>
      <div class="note">${plural(q.fuel().meals.length, 'meal')} logged today</div>
      ${UI.chart(days.map(d => ({ key: d, v: q.fuelScore(d) })), { color: 'var(--food)', height: 80, max: 100 })}
    </a>

    <a class="card pcard" href="#/sip">
      ${head(I.glassW, 'var(--drink)', 'Alcohol')}
      <div class="big" style="${drinks > sg.drinkLimit ? 'color:var(--drink)' : ''}">${drinks}<small>of ${sg.drinkLimit} drinks this week</small></div>
      <div class="note">${plural(dry, 'day')} alcohol-free in a row · ${U.money(sv.money)} saved so far</div>
      ${UI.chart(week.map(d => { const v = s.drinks[d]; return { key: d, v: v === 0 ? maxD * 0.06 : v || 0, color: v === 0 ? 'var(--good)' : null, faded: d > U.today() }; }), { color: 'var(--drink)', height: 80, max: maxD })}
    </a>

    <a class="card pcard" href="#/mood">
      ${head(I.heart, 'var(--rose)', 'Mood')}
      <div class="big">${moods.length ? U.avg(moods).toFixed(1) : '–'}<small>average out of 5</small></div>
      <div class="note">${moods.length ? `${plural(moods.length, 'check-in')} this week` : 'Check in to see how mood links to sleep, movement and drinks'}</div>
      ${UI.chart(days.map(d => ({ key: d, v: (s.moods[d] || {}).mood || 0 })), { color: 'var(--rose)', height: 80, max: 5 })}
    </a>

    ${hist.length ? `<section class="sec"><h2 style="margin-bottom:10px">Recent workouts</h2><div class="list">
      ${hist.map(w => `<div class="item compact"><span class="grow"><span class="t" style="display:block">${U.esc(w.name)}</span><span class="s" style="display:block">${U.ago(w.date)} · ${Math.max(1, Math.round(w.duration / 60))} min · ${w.sets} sets</span></span><span class="small muted">+${w.xp} XP</span></div>`).join('')}
    </div></section>` : ''}`;
  };

  /* ================= SLEEP ================= */
  App.views.sleep = () => {
    const s = S(), goal = s.settings.sleepGoal, days = U.lastDays(7);
    const recent = q.sleepRecent(7), avg = U.avg(recent.map(x => x.hours));
    const beds = recent.map(x => (U.toMin(x.bed) - 720 + 1440) % 1440);
    const mean = U.avg(beds), sd = beds.length > 1 ? Math.sqrt(U.avg(beds.map(b => (b - mean) ** 2))) : 0;
    const wakes = recent.map(q.wakeOff), wsd = wakes.length > 1 ? Math.sqrt(U.avg(wakes.map(w => (w - U.avg(wakes)) ** 2))) : 0;
    const onSch = recent.filter(q.onSchedule).length;
    return `
    <a class="back" href="#/progress">${I.back} Progress</a>
    <h1 style="margin:4px 0 4px">Sleep</h1>
    <div class="muted" style="margin-bottom:16px">Main goal: wake up around ${s.settings.wakeTarget}, every day (±${s.settings.wakeWindow} min)</div>
    <button class="btn block" data-act="logSleep">Log sleep</button>

    <section class="sec">
      <h2 style="margin-bottom:10px">Last 7 nights</h2>
      <div class="card">
        ${UI.chart(days.map(d => { const e = q.sleepOn(d); return { key: d, v: e ? e.hours : 0, text: e ? e.hours.toFixed(1) : undefined }; }), { color: 'var(--sleep)', max: Math.max(10, goal + 2), goal, goalLabel: goal + 'h' })}
        <div class="divider"></div>
        <div class="inline-stats">
          <div><b>${recent.length ? `${onSch}/${recent.length}` : '–'}</b><span>On schedule</span></div>
          <div><b>${recent.length > 1 ? `±${Math.round(wsd)}m` : '–'}</b><span>Wake time varies</span></div>
          <div><b>${recent.length ? U.hm(avg).replace(' ', '') : '–'}</b><span>Average</span></div>
        </div>
        <div class="inline-stats" style="margin-top:12px">
          <div><b>${recent.length > 1 ? `±${Math.round(sd)}m` : '–'}</b><span>Bedtime varies</span></div>
          <div><b>${recent.length ? U.avg(recent.map(x => x.quality)).toFixed(1) : '–'}</b><span>Quality /5</span></div>
        </div>
      </div>
    </section>

    <section class="sec"><div class="note-card"><b>Why wake time?</b>In a study of 60,000 people, a regular sleep schedule predicted a longer life better than total hours did. A fixed wake-up time, weekends included, is the easiest way to get there.</div></section>
    <section class="sec"><div class="note-card"><b>Tip</b>${tipOfDay(SLEEP_TIPS)}</div></section>

    ${s.sleep.length ? `<section class="sec"><h2 style="margin-bottom:10px">History</h2><div class="list">
      ${s.sleep.slice(-14).reverse().map(e => `<div class="item compact"><span class="grow"><span class="t" style="display:block">${U.hm(e.hours)} · ${QUAL[e.quality] || ''}${q.onSchedule(e) ? ' · <span style="color:var(--good)">on schedule</span>' : ''}</span><span class="s" style="display:block">${U.pretty(e.date)} · ${e.bed} to ${e.wake}</span></span>
        <button class="icon-btn" data-act="delSleep" data-id="${e.id}" aria-label="Delete night of ${U.pretty(e.date)}">${I.trash}</button></div>`).join('')}</div></section>` : ''}`;
  };

  App.act.logSleep = el => {
    const s = S(), ref = s.sleep[s.sleep.length - 1] || { bed: '23:00', wake: '07:00' };
    const startDate = el && el.dataset && el.dataset.day === 'yesterday' ? U.addDays(U.today(), -1) : U.today();
    let quality = 4;
    const body = UI.sheet(`<h2>Log sleep</h2><p class="muted">Last night, or pick another date.</p>
      <div class="stack" style="margin-top:16px">
        <div class="grid2">
          <label class="field"><span>Went to sleep</span><input class="input" type="time" id="sl-bed" value="${ref.bed}"></label>
          <label class="field"><span>Woke up</span><input class="input" type="time" id="sl-wake" value="${ref.wake}"></label>
        </div>
        <div><div class="label">How did you sleep?</div>
          <div class="rating" id="sl-q" style="--c:var(--sleep)">${[1, 2, 3, 4, 5].map(i => `<button data-q="${i}" class="${i === quality ? 'on' : ''}" aria-pressed="${i === quality}">${QUAL[i]}</button>`).join('')}</div></div>
        <label class="field"><span>Morning of</span><input class="input" type="date" id="sl-date" value="${startDate}" max="${U.today()}"></label>
        <button class="btn block" id="sl-save">Save</button>
      </div>`);
    body.querySelectorAll('[data-q]').forEach(b => b.onclick = () => {
      quality = +b.dataset.q;
      body.querySelectorAll('[data-q]').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
    });
    body.querySelector('#sl-save').onclick = () => {
      const date = body.querySelector('#sl-date').value || U.today();
      const bed = body.querySelector('#sl-bed').value, wake = body.querySelector('#sl-wake').value;
      if (!bed || !wake) return UI.toast('Add both times');
      if (date > U.today()) return UI.toast('That date is in the future');
      const hours = sleepHours(bed, wake);
      s.sleep = s.sleep.filter(x => x.date !== date);
      s.sleep.push({ id: U.uid(), date, bed, wake, hours, quality });
      s.sleep.sort((a, b) => a.date.localeCompare(b.date));
      UI.closeSheet();
      Game.award(`sleep:${date}`, 15, 'Sleep logged', null, date);
      if (q.onSchedule({ wake })) Game.award(`wakeon:${date}`, 15, 'Woke on schedule', null, date);
      if (hours >= s.settings.sleepGoal - 0.25) Game.award(`sleepgoal:${date}`, 5, 'Sleep goal met', null, date);
      App.commit();
    };
  };
  App.act.delSleep = el => { if (!confirm('Delete this night?')) return; S().sleep = S().sleep.filter(x => x.id !== el.dataset.id); Store.save(); App.refresh(); };

  /* ================= EATING ================= */
  const RATINGS = { wholesome: { name: 'Healthy', c: 'var(--food)', xp: 10 }, balanced: { name: 'Mixed', c: 'var(--warn)', xp: 6 }, treat: { name: 'Treat', c: 'var(--drink)', xp: 3 } };
  const mealType = () => { const h = new Date().getHours(); return h < 11 ? 'Breakfast' : h < 15 ? 'Lunch' : h < 17 ? 'Snack' : 'Dinner'; };
  const stepper = (act, val, label) => `<div class="stepper" role="group" aria-label="${label}"><button data-act="${act}" data-d="-1" aria-label="One less">−</button><b>${val}</b><button data-act="${act}" data-d="1" aria-label="One more">+</button></div>`;

  App.views.fuel = () => {
    const s = S(), f = q.fuel(), sg = s.settings, days = U.lastDays(7);
    return `
    <a class="back" href="#/progress">${I.back} Progress</a>
    <h1 style="margin:4px 0 16px">Eating</h1>
    <div class="list">
      <div class="item">${Art.badge(I.apple, 'var(--food)')}<span class="grow"><span class="t" style="display:block">Fruit &amp; veg</span><span class="s" style="display:block">${f.veg} of ${sg.vegGoal} servings</span></span>${stepper('veg', f.veg, 'Servings of fruit and veg')}</div>
    </div>

    <section class="sec">
      <div class="sec-head"><h2>Meals today</h2><button data-act="addMeal">Add</button></div>
      ${f.meals.length ? `<div class="list">${f.meals.map(m => `<div class="item compact"><span class="dot" style="--c:${RATINGS[m.rating].c}"></span>
        <span class="grow"><span class="t" style="display:block">${U.esc(m.name)}</span><span class="s" style="display:block">${m.type} · ${RATINGS[m.rating].name}</span></span>
        <button class="icon-btn" data-act="delMeal" data-id="${m.id}" aria-label="Delete ${U.esc(m.name)}">${I.trash}</button></div>`).join('')}</div>`
      : `<div class="card empty">No meals logged yet today.<br><button class="btn sm secondary" style="margin-top:12px" data-act="addMeal">Add a meal</button></div>`}
    </section>

    <section class="sec">
      <h2 style="margin-bottom:10px">Daily score</h2>
      <div class="card">${UI.chart(days.map(d => { const sc = q.fuelScore(d); return { key: d, v: sc, text: sc || undefined }; }), { max: 100, color: 'var(--food)' })}
        <p class="fine" style="margin-top:10px">Out of 100, from fruit &amp; veg and healthy meals.</p></div>
    </section>

    <section class="sec"><div class="note-card"><b>Tip</b>${tipOfDay(FUEL_TIPS)}</div></section>`;
  };

  function setWater(n) {
    const s = S(), f = q.fuel(U.today(), true);
    n = U.clamp(n, 0, 30);
    for (let i = f.water + 1; i <= Math.min(n, s.settings.waterGoal); i++) Game.award(`water:${U.today()}:${i}`, 2, 'Water');
    f.water = n;
    App.commit();
  }
  function setVeg(n, day = U.today()) {
    const s = S(), f = q.fuel(day, true);
    n = U.clamp(n, 0, 30);
    for (let i = f.veg + 1; i <= Math.min(n, s.settings.vegGoal); i++) Game.award(`veg:${day}:${i}`, 3, 'Fruit & veg', null, day);
    f.veg = n;
    App.commit();
  }
  App.act.water = el => setWater(q.fuel().water + +el.dataset.d);
  App.act.veg = el => { const day = el.dataset.day === 'yesterday' ? U.addDays(U.today(), -1) : U.today(); setVeg(q.fuel(day).veg + +el.dataset.d, day); };
  App.act.addMeal = () => {
    let type = mealType(), rating = 'wholesome';
    const body = UI.sheet(`<h2>Add a meal</h2>
      <div class="stack" style="margin-top:16px">
        <label class="field"><span>What did you eat?</span><input class="input" id="meal-name" maxlength="60" placeholder="e.g. Chicken salad"></label>
        <div><div class="label">Meal</div><div class="seg" id="meal-type">${['Breakfast', 'Lunch', 'Dinner', 'Snack'].map(t => `<button data-v="${t}" class="${t === type ? 'on' : ''}">${t}</button>`).join('')}</div></div>
        <div><div class="label">How healthy was it?</div><div class="rating" id="meal-rate">${Object.entries(RATINGS).map(([k, v]) => `<button data-v="${k}" style="--c:${v.c}" class="${k === rating ? 'on' : ''}" aria-pressed="${k === rating}">${v.name}</button>`).join('')}</div>
          <p class="fine" style="margin-top:8px">Honest logging earns points too, even for treats.</p></div>
        <button class="btn block" id="meal-save">Add meal</button>
      </div>`);
    body.querySelectorAll('#meal-type button').forEach(b => b.onclick = () => { type = b.dataset.v; body.querySelectorAll('#meal-type button').forEach(x => x.classList.toggle('on', x === b)); });
    body.querySelectorAll('#meal-rate button').forEach(b => b.onclick = () => { rating = b.dataset.v; body.querySelectorAll('#meal-rate button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); });
    body.querySelector('#meal-save').onclick = () => {
      const inp = body.querySelector('#meal-name'), name = inp.value.trim();
      if (!name) { inp.focus(); return UI.toast('Add a name for the meal'); }
      const f = q.fuel(U.today(), true);
      const m = { id: U.uid(), name, type, rating, ts: Date.now() };
      f.meals.push(m);
      UI.closeSheet();
      if (f.meals.length <= 6) Game.award(`meal:${m.id}`, RATINGS[rating].xp, 'Meal logged');
      App.commit();
    };
  };
  App.act.delMeal = el => { const f = q.fuel(U.today(), true); f.meals = f.meals.filter(m => m.id !== el.dataset.id); Store.save(); App.refresh(); };

  /* ================= ALCOHOL ================= */
  const fmtD = n => +(+n).toFixed(1);
  const stdTxt = n => `standard drink${n === 1 ? '' : 's'}`;
  const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0], DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const needById = id => NEEDS.find(n => n.id === id);
  const trigName = id => (TRIGGERS.find(t => t.id === id) || {}).name || id;
  const planLine = p => `If <strong>${U.esc(p.when)}</strong>, then I'll <strong>${U.esc(p.then)}</strong>.`;
  const pourChips = act => `<div class="chips" style="justify-content:center;margin-top:14px">${WINE_POURS.map(p =>
    `<button class="chip" data-act="${act}" data-d="${p.std}" aria-label="Add ${p.name.toLowerCase()} of wine, ${p.ml}ml, about ${p.std} standard drinks">+ ${p.name} <span class="muted">${p.std}</span></button>`).join('')}</div>
    <p class="center fine" style="margin-top:6px">Wine at about 13%. 100ml is one standard drink.</p>`;
  const whyChips = (sel, day) => `<div class="chips">${TRIGGERS.map(t =>
    `<button class="chip ${sel.includes(t.id) ? 'on' : ''}" data-act="why" data-t="${t.id}"${day ? ` data-day="${day}"` : ''} aria-pressed="${sel.includes(t.id)}">${t.name}</button>`).join('')}</div>`;

  /* gentle nudge the first time a day goes over the daily max */
  function checkDayLimit(day, before, after) {
    const lim = S().settings.dayLimit;
    if (lim > 0 && before <= lim && after > lim) UI.toast(`That's over your ${lim}-a-day max. Try an alcohol-free drink next.`);
  }

  /* "wait 20 minutes" craving timer, shown on Today and Alcohol */
  App.delayCard = () => {
    const s = S(), until = s.delayUntil, now = Date.now();
    if (!until || now > until + 3 * 3600e3) return '';
    const left = Math.ceil((until - now) / 60e3);
    return `<section class="sec"><div class="card">
      <div class="row" style="gap:12px">${Art.badge(I.clock, 'var(--water)')}
        <div class="grow"><div style="font-weight:600">${left > 0 ? `Waiting out a craving · ${plural(left, 'min')} left` : '20 minutes are up. How\'s the craving?'}</div>
        <div class="small muted">${left > 0 ? 'Most cravings fade on their own. Do something else for now.' : 'If it has passed, that\'s a win.'}</div></div></div>
      <div class="row" style="gap:8px;margin-top:12px"><button class="btn sm" data-act="urgeDone">It's passed</button>${left > 0 ? '' : '<button class="btn sm secondary" data-act="urge">Still there</button>'}</div>
    </div></section>`;
  };
  let delayToasted = 0;
  setInterval(() => {
    const s = S(), view = App.route().name, until = s.delayUntil;
    if (!until || document.getElementById('sheet-root').innerHTML) return;
    if (Date.now() >= until && delayToasted !== until) { delayToasted = until; UI.toast('20 minutes are up. How\'s the craving?'); U.buzz([40, 60, 40]); }
    if (view === 'home' || view === 'sip') App.refresh();
  }, 30e3);

  App.views.sip = () => {
    const s = S(), sg = s.settings, yest = App.ui.sipDay === 'yesterday';
    const dayKey = yest ? U.addDays(U.today(), -1) : U.today();
    const val = s.drinks[dayKey];
    const week = U.weekDays(), tot = q.drinksWeek(), lim = sg.drinkLimit;
    const maxD = Math.max(4, ...week.map(d => s.drinks[d] || 0));
    const sv = q.savings(), streak = q.dryStreak();
    const why = s.drinkWhy[dayKey] || [];
    const planned = q.plannedDry(dayKey);
    const sb = q.sleepByDrinks(), trig = q.triggers(30).slice(0, 3);
    const topNeed = trig.length && needById(trig[0][0]);
    return `
    <a class="back" href="#/progress">${I.back} Progress</a>
    <h1 style="margin:4px 0 4px">Alcohol</h1>
    <div class="muted" style="margin-bottom:16px">Goal: no more than ${plural(lim, 'drink')} a week${sg.dayLimit ? `, ${sg.dayLimit} a day` : ''}</div>

    <div class="card">
      <div class="seg">
        <button class="${!yest ? 'on' : ''}" data-act="setUi" data-k="sipDay" data-v="today">Today</button>
        <button class="${yest ? 'on' : ''}" data-act="setUi" data-k="sipDay" data-v="yesterday">Yesterday</button>
      </div>
      ${planned && val === undefined ? `<p class="center small" style="margin-top:12px;color:var(--good);font-weight:600">Planned alcohol-free day</p>` : ''}
      <div class="counter" style="margin-top:18px">
        <button class="round-btn" data-act="drink" data-d="-1" aria-label="One fewer drink">−</button>
        <div class="big" aria-live="polite">${val === undefined ? '–' : fmtD(val)}</div>
        <button class="round-btn" data-act="drink" data-d="1" aria-label="One more drink">+</button>
      </div>
      <p class="center muted small">${val === undefined ? 'Not logged yet' : val === 0 ? 'Alcohol-free' : stdTxt(val)}</p>
      ${pourChips('drink')}
      ${val === 0 ? '' : `<button class="btn block tint" style="--c:var(--good);margin-top:14px" data-act="dry" data-day="${yest ? 'yesterday' : 'today'}">I didn't drink ${yest ? 'yesterday' : 'today'}</button>`}
      ${val > 0 ? `<div class="divider"></div>
        ${val > sg.dayLimit && sg.dayLimit ? `<p class="small" style="margin-bottom:10px">A heavier ${yest ? 'night' : 'day'}. No judgement: noticing what led to it is how you plan for next time.${s.profile.why ? ` Your why still stands: <b>${U.esc(s.profile.why)}</b>` : ''}</p>` : ''}
        <div class="label" style="margin-top:0">What was going on?</div>${whyChips(why, yest ? 'yesterday' : 'today')}` : ''}
    </div>

    <section class="sec">
      <div class="sec-head"><h2>This week</h2><span class="small" style="color:${tot > lim ? 'var(--drink)' : 'var(--muted)'}">${fmtD(tot)} of ${lim}</span></div>
      <div class="card">
        <div class="bar" style="--c:${tot > lim ? 'var(--drink)' : 'var(--good)'}"><i style="width:${lim ? Math.min(tot / lim, 1) * 100 : tot ? 100 : 0}%"></i></div>
        <p class="small muted" style="margin-top:8px">${tot > lim ? `You've had ${plural(fmtD(tot), 'drink')} this week, ${fmtD(tot - lim)} over your goal of ${lim}. Next step: plan an alcohol-free evening tonight.` : lim - tot === 0 ? 'You\'ve reached your goal for the week.' : `${plural(fmtD(lim - tot), 'drink')} left this week.`}</p>
        ${UI.chart(week.map(d => { const v = s.drinks[d]; return { key: d, v: v === 0 ? maxD * 0.06 : v || 0, text: v === undefined ? undefined : fmtD(v), color: v === 0 ? 'var(--good)' : null, faded: d > U.today() }; }), { max: maxD, color: 'var(--drink)', height: 90 })}
      </div>
    </section>

    <section class="sec">
      <div class="stats">
        <div class="stat"><div class="k">Alcohol-free streak</div><div class="v">${streak}<small>${streak === 1 ? 'day' : 'days'}</small></div></div>
        <div class="stat"><div class="k">Best streak</div><div class="v">${q.bestDryStreak()}<small>days</small></div></div>
        <div class="stat"><div class="k">Saved this week</div><div class="v">${U.money(sv.weekMoney)}</div></div>
        <div class="stat"><div class="k">Saved in total</div><div class="v">${U.money(sv.money)}</div></div>
      </div>
    </section>

    <section class="sec"><div class="card">${App.purpose.savingsBlock()}</div></section>

    ${App.delayCard()}
    <section class="sec">
      <div class="list">
        <button class="item compact" data-act="reset">${Art.badge(I.moonFill, 'var(--sleep)')}<span class="grow"><span class="t" style="display:block">Evening reset</span><span class="s" style="display:block">10 minutes to unwind instead of a drink</span></span>${chev()}</button>
        <button class="item compact" data-act="overload">${Art.badge(I.sun, 'var(--warn)')}<span class="grow"><span class="t" style="display:block">Feeling overloaded?</span><span class="s" style="display:block">Quick ways to calm down</span></span>${chev()}</button>
        <button class="item compact" data-act="urge">${Art.badge(I.wave, 'var(--water)')}<span class="grow"><span class="t" style="display:block">Having a craving?</span><span class="s" style="display:block">Find a swap, breathe, or wait 20 minutes</span></span>${chev()}</button>
      </div>
    </section>

    <section class="sec">
      <h2 style="margin-bottom:10px">Your plan</h2>
      <div class="card">
        <div class="label" style="margin-top:0">Alcohol-free days each week</div>
        <div class="chips">${DAY_ORDER.map(d => { const on = (sg.afDays || []).includes(d); return `<button class="chip ${on ? 'on' : ''}" data-act="afDay" data-d="${d}" aria-pressed="${on}">${DAY_SHORT[d]}</button>`; }).join('')}</div>
        <p class="fine" style="margin-top:8px">Decide now, not on the night. Keeping a planned day earns +10 XP.</p>
        <div class="divider"></div>
        ${App.purpose.planCard()}
        <div class="divider"></div>
        <div class="sec-head" style="margin:0 0 8px"><div class="label" style="margin:0">If-then plans</div><button data-act="addPlan">Add</button></div>
        ${s.plans.length ? `<div class="list">${s.plans.map(p => `<div class="item compact"><span class="grow small" style="white-space:normal">${planLine(p)}</span>
          <button class="icon-btn" data-act="delPlan" data-id="${p.id}" aria-label="Delete plan">${I.trash}</button></div>`).join('')}</div>`
        : `<p class="small muted">Plan your tricky moments in advance, e.g. "If I get home from work, then I'll make a sparkling water first." Plans like this work much better than willpower on the night.</p>
          <button class="btn sm secondary" style="margin-top:10px" data-act="addPlan">Make a plan</button>`}
      </div>
    </section>

    <section class="sec">
      <h2 style="margin-bottom:10px">Your patterns</h2>
      <div class="card stack" style="gap:12px">
        <div><div class="label" style="margin:0 0 4px">Sleep</div>
          ${sb.dry.n >= 2 && sb.drank.n >= 2
            ? `<div class="inline-stats"><div><b>${U.hm(sb.dry.hours).replace(' ', '')}</b><span>No alcohol<br>Quality ${sb.dry.quality.toFixed(1)}/5</span></div><div><b>${U.hm(sb.drank.hours).replace(' ', '')}</b><span>After drinking<br>Quality ${sb.drank.quality.toFixed(1)}/5</span></div></div>`
            : '<p class="small muted">Log your sleep and drinks for a couple of weeks to see how alcohol affects your nights.</p>'}</div>
        <div><div class="label" style="margin:0 0 4px">What leads to a drink (last 30 days)</div>
          ${trig.length
            ? `<p class="small">${trig.map(([t, n]) => `${trigName(t)} <span class="muted">×${n}</span>`).join(' · ')}</p>${topNeed ? `<p class="small muted" style="margin-top:6px">For "${trigName(trig[0][0])}" moments, try: ${topNeed.swaps[0]}.</p>` : ''}`
            : '<p class="small muted">When you log a drink, tap what was going on. Your most common triggers will show here.</p>'}</div>
      </div>
    </section>

    <section class="sec"><div class="note-card"><b>Tip</b>${tipOfDay(ALCOHOL_TIPS, 'sip')}</div></section>

    <section class="sec">
      <h2 style="margin-bottom:10px">Alcohol-free drink ideas</h2>
      <div class="list">${MOCKTAILS.map(m => `<div class="item compact"><span class="grow"><span class="t" style="display:block">${m.name}</span><span class="s" style="display:block;white-space:normal">${m.how}</span></span></div>`).join('')}</div>
    </section>

    <section class="sec">
      <h2 style="margin-bottom:10px">Support</h2>
      <div class="list">
        <div class="item compact"><span class="grow"><span class="t" style="display:block">Your GP</span><span class="s" style="display:block;white-space:normal">Can help you make a plan, and there are medicines that reduce cravings.</span></span></div>
        <a class="item compact" href="tel:1800250015"><span class="grow"><span class="t" style="display:block">Alcohol and Drug Hotline (Australia)</span><span class="s" style="display:block">1800 250 015 · free, confidential, 24/7</span></span>${chev()}</a>
        <a class="item compact" href="https://www.healthdirect.gov.au/health-and-wellbeing-apps/daybreak-app-alcohol-support" target="_blank" rel="noopener"><span class="grow"><span class="t" style="display:block">Daybreak by Hello Sunday Morning</span><span class="s" style="display:block">Free app with peer support and coaching</span></span>${chev()}</a>
      </div>
    </section>

    <p class="fine" style="margin-top:20px">One standard drink (10g of alcohol) is about 100ml of wine, a 285ml full-strength beer or a 30ml shot. Australian guidelines suggest no more than 10 a week and 4 on any day. If you drink heavily every day, talk to a doctor before cutting back suddenly.</p>`;
  };

  /* check-in sheet (from Today) */
  App.act.checkIn = () => {
    let n = 0;
    const why = [];
    const body = UI.sheet(`<h2>Alcohol check-in</h2><p class="muted">Today, ${U.pretty(U.today())}${q.plannedDry() ? ' · planned alcohol-free day' : ''}</p>
      <button class="btn block tint" style="--c:var(--good);margin-top:18px" data-act="dry" data-day="today">I didn't drink today</button>
      <div class="label center" style="margin-top:22px">Or log what you had</div>
      <div class="counter"><button class="round-btn" id="ci-minus" aria-label="One fewer">−</button><div class="big" id="ci-n">0</div><button class="round-btn" id="ci-plus" aria-label="One more">+</button></div>
      <p class="center fine">standard drinks</p>
      ${pourChips('ciPour')}
      <div class="label">What was going on? <span class="muted" style="font-weight:500">(optional)</span></div>
      <div id="ci-why">${whyChips([])}</div>
      <button class="btn block secondary" style="margin-top:16px" id="ci-save" disabled>Save</button>`);
    const upd = () => {
      body.querySelector('#ci-n').textContent = fmtD(n);
      const b = body.querySelector('#ci-save'); b.disabled = n <= 0;
      b.textContent = n > 0 ? `Save ${fmtD(n)} ${stdTxt(n)}` : 'Save';
    };
    body.querySelector('#ci-minus').onclick = () => { n = Math.max(0, n - 1); upd(); };
    body.querySelector('#ci-plus').onclick = () => { n = Math.min(40, n + 1); upd(); };
    App.act.ciPour = el => { n = Math.min(40, n + +el.dataset.d); upd(); };
    body.querySelector('#ci-why').onclick = e => {
      const b = e.target.closest('[data-t]'); if (!b) return;
      e.stopPropagation();
      const i = why.indexOf(b.dataset.t);
      i < 0 ? why.push(b.dataset.t) : why.splice(i, 1);
      b.classList.toggle('on', i < 0); b.setAttribute('aria-pressed', i < 0);
    };
    body.querySelector('#ci-save').onclick = () => {
      if (n <= 0) return;
      const s = S(), t = U.today(), before = s.drinks[t] || 0;
      s.drinks[t] = fmtD(n);
      if (why.length) s.drinkWhy[t] = [...why];
      UI.closeSheet();
      Game.award(`sipcheck:${t}`, 5, 'Checked in');
      checkDayLimit(t, before, s.drinks[t]);
      App.commit();
    };
  };

  App.act.drink = el => {
    const s = S(), day = App.ui.sipDay === 'yesterday' ? U.addDays(U.today(), -1) : U.today();
    const d = +el.dataset.d, cur = s.drinks[day];
    if (cur === undefined && d < 0) return;
    s.drinks[day] = fmtD(U.clamp((cur ?? 0) + d, 0, 40));
    if (s.drinks[day] === 0) delete s.drinkWhy[day];
    Game.award(`sipcheck:${day}`, 5, 'Checked in', null, day);
    checkDayLimit(day, cur || 0, s.drinks[day]);
    App.commit();
  };
  App.act.dry = el => {
    const s = S(), day = el.dataset.day === 'yesterday' ? U.addDays(U.today(), -1) : U.today();
    if (s.drinks[day] > 0 && !confirm(`You logged ${plural(fmtD(s.drinks[day]), 'drink')}. Change it to none?`)) return;
    s.drinks[day] = 0;
    delete s.drinkWhy[day];
    UI.closeSheet();
    Game.award(`sipcheck:${day}`, 5, 'Checked in', null, day);
    Game.award(`dry:${day}`, 25, 'Alcohol-free day', null, day);
    if (q.plannedDry(day)) Game.award(`afplan:${day}`, 10, 'Kept your plan', null, day);
    App.commit();
  };
  App.act.why = el => {
    const s = S(), day = el.dataset.day === 'yesterday' ? U.addDays(U.today(), -1) : U.today();
    const list = s.drinkWhy[day] || (s.drinkWhy[day] = []), i = list.indexOf(el.dataset.t);
    i < 0 ? list.push(el.dataset.t) : list.splice(i, 1);
    if (!list.length) delete s.drinkWhy[day];
    Store.save(); App.refresh();
  };

  /* ---- plan: alcohol-free days + if-then plans ---- */
  App.act.afDay = el => {
    const sg = S().settings, d = +el.dataset.d, list = sg.afDays || (sg.afDays = []);
    const i = list.indexOf(d);
    i < 0 ? list.push(d) : list.splice(i, 1);
    Store.save(); App.refresh();
  };
  App.act.addPlan = () => {
    const body = UI.sheet(`<h2>Make an if-then plan</h2>
      <p class="muted">Pick the moment you usually reach for a drink, and what you'll do instead.</p>
      <div class="stack" style="margin-top:16px">
        <label class="field"><span>If / when…</span><input class="input" id="pl-when" maxlength="80" placeholder="I get home from work"></label>
        <label class="field"><span>then I'll…</span><input class="input" id="pl-then" maxlength="100" placeholder="make a sparkling water first"></label>
        <button class="btn block" id="pl-save">Save plan</button>
        <div><div class="label">Ideas</div><div class="list" id="pl-ideas">${PLAN_PRESETS.map((p, i) => `<button class="item compact" data-i="${i}"><span class="grow small" style="white-space:normal;text-align:left">${planLine(p)}</span></button>`).join('')}</div></div>
      </div>`);
    body.querySelector('#pl-ideas').onclick = e => {
      const b = e.target.closest('[data-i]'); if (!b) return;
      const p = PLAN_PRESETS[+b.dataset.i];
      body.querySelector('#pl-when').value = p.when; body.querySelector('#pl-then').value = p.then;
    };
    body.querySelector('#pl-save').onclick = () => {
      const when = body.querySelector('#pl-when').value.trim().replace(/[.,]+$/, ''), then = body.querySelector('#pl-then').value.trim().replace(/\.+$/, '');
      if (!when || !then) return UI.toast('Fill in both parts');
      S().plans.push({ id: U.uid(), when, then });
      UI.closeSheet();
      Game.award('plan:first', 10, 'Plan made');
      App.commit();
    };
  };
  App.act.delPlan = el => { if (!confirm('Delete this plan?')) return; S().plans = S().plans.filter(p => p.id !== el.dataset.id); Store.save(); App.refresh(); };

  /* ---- craving help: name the need → swaps → breathe or wait it out ---- */
  let urgeTimer = null, curNeed = null;
  App.act.urge = () => {
    curNeed = null;
    S().delayUntil = 0; Store.save();
    const plans = S().plans;
    const body = UI.sheet(`<h2>Having a craving?</h2>
      <p class="muted">What would the drink do for you right now?</p>
      <div class="chips" id="need-chips" style="margin-top:14px">${NEEDS.map(n => `<button class="chip" data-n="${n.id}" aria-pressed="false">${n.name}</button>`).join('')}</div>
      <div id="need-out" aria-live="polite"></div>
      ${plans.length ? `<div class="label">Your plans</div><div class="note-card small">${plans.map(planLine).join('<br>')}</div>` : ''}
      ${App.eveningOptions().length ? `<div class="label">From your evening list</div><div class="note-card small">${App.eveningOptions().map(o => U.esc(o.name)).join(' · ')}</div>` : ''}
      ${App.purpose.whyNote('Your why')}
      <button class="btn block" style="margin-top:20px" data-act="urgeBreathe">Breathe through it · 3 min</button>
      <button class="btn block secondary" style="margin-top:8px" data-act="urgeDelay">Wait 20 minutes</button>
      <button class="link-btn" style="width:100%;margin-top:4px" data-act="closeSheet">Close</button>`);
    body.querySelector('#need-chips').onclick = e => {
      const b = e.target.closest('[data-n]'); if (!b) return;
      curNeed = b.dataset.n;
      body.querySelectorAll('#need-chips .chip').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
      const n = needById(curNeed);
      body.querySelector('#need-out').innerHTML = `<div class="label">Try one of these instead</div><div class="list">${n.swaps.map(w => `<div class="item compact"><span class="grow small" style="white-space:normal">${w}</span></div>`).join('')}</div>`;
    };
  };
  App.act.urgeDelay = () => {
    const s = S();
    s.delayUntil = Date.now() + 20 * 60e3;
    s.urgeNeed = curNeed;
    Store.save(); UI.closeSheet();
    UI.toast('Timer set. Do something else for 20 minutes.');
    App.refresh();
  };
  App.act.urgeBreathe = () => {
    const started = Date.now();
    let promptIdx = 0;
    UI.sheet(`<div class="center">
      <h2>Get through a craving</h2>
      <p class="muted">Cravings usually fade within 15 to 20 minutes. Breathe in time with the circle.</p>
      <div class="breath"><div><div id="urge-t" style="font-size:30px;font-weight:700" class="num">0:00</div><div class="small muted" id="urge-b">Breathe in</div></div></div>
      <p id="urge-p" style="min-height:48px;max-width:360px;margin:0 auto" aria-live="polite">${URGE_PROMPTS[0]}</p>
      <div class="bar" style="margin:16px auto 6px;max-width:280px;--c:var(--water)"><i id="urge-bar" style="width:0"></i></div>
      <p class="fine">Aim for 3 minutes.</p>
      <button class="btn block" style="margin-top:18px" data-act="urgeDone">The craving has passed</button>
      <button class="link-btn" style="width:100%;margin-top:4px" data-act="closeSheet">Close</button>
    </div>`, { onClose: () => { clearInterval(urgeTimer); urgeTimer = null; } });
    clearInterval(urgeTimer);
    urgeTimer = setInterval(() => {
      const t = (Date.now() - started) / 1000;
      const te = document.getElementById('urge-t'); if (!te) return;
      te.textContent = U.mmss(t);
      const ph = t % 8;
      document.getElementById('urge-b').textContent = ph < 3.6 ? 'Breathe in' : ph < 4.4 ? 'Hold' : 'Breathe out';
      document.getElementById('urge-bar').style.width = Math.min(t / 180, 1) * 100 + '%';
      const pi = Math.floor(t / 14) % URGE_PROMPTS.length;
      if (pi !== promptIdx) { promptIdx = pi; document.getElementById('urge-p').textContent = URGE_PROMPTS[pi]; }
    }, 250);
  };
  App.act.urgeDone = () => {
    const s = S(), today = U.today();
    const n = s.urges.filter(u => u.date === today).length;
    s.urges.push({ ts: Date.now(), date: today, need: curNeed || s.urgeNeed || null });
    s.delayUntil = 0; s.urgeNeed = null; curNeed = null;
    UI.closeSheet();
    if (n < 3) Game.award(`urge:${today}:${n}`, 20, 'Craving beaten');
    else UI.toast('Well done. That takes strength.');
    App.commit();
  };

  /* ================= EVENING RESET & OVERLOAD ================= */
  const RESETS = [
    { id: 'quiet', name: 'Quiet time', desc: 'Somewhere quiet, with low light', mins: 10, icon: 'moonFill', c: 'var(--sleep)' },
    { id: 'shower', name: 'Shower or bath', desc: 'Warm water helps your body switch off', icon: 'drop', c: 'var(--water)' },
    { id: 'walk', name: 'Short walk', desc: 'Outside, at an easy pace', mins: 15, icon: 'train', c: 'var(--food)' },
    { id: 'stretch', name: 'Stretch', desc: 'A guided 10-minute stretch', workout: true, icon: 'wave', c: 'var(--move)' },
    { id: 'drink', name: 'Alcohol-free drink', desc: 'Make one of the drinks from the ideas list', icon: 'glassW', c: 'var(--drink)' },
    { id: 'absorb', name: 'Something absorbing', desc: 'A game, build or project you enjoy', mins: 20, icon: 'star', c: 'var(--warn)' }
  ];
  const OVERLOAD = [
    { id: 'quiet', name: 'Go somewhere quiet', desc: 'Step away for 5 minutes', mins: 5, icon: 'moonFill', c: 'var(--sleep)' },
    { id: 'dim', name: 'Turn lights and sound down', desc: 'Dim the screen, lights and any noise', icon: 'sun', c: 'var(--warn)' },
    { id: 'ears', name: 'Headphones or earplugs', desc: 'Block out noise for a while', icon: 'bell', c: 'var(--move)' },
    { id: 'breathe', name: 'Breathe with the circle', desc: '3-minute guided breathing', breathe: true, icon: 'wave', c: 'var(--water)' },
    { id: 'lie', name: 'Lie down', desc: 'Rest somewhere comfortable', mins: 10, icon: 'sleep', c: 'var(--sleep)' }
  ];
  let resetTimer = null;
  function record(kind) {
    const s = S(), t = U.today();
    (s.resets || (s.resets = [])).push({ date: t, kind, ts: Date.now() });
    if (kind.indexOf('overload') === 0) Game.award(`overload:${t}`, 10, 'Looking after yourself');
    else Game.award(`reset:${t}`, 20, 'Evening reset done');
    App.commit();
  }
  function optionList(title, intro, list, prefix) {
    const body = UI.sheet(`<h2>${title}</h2><p class="muted">${intro}</p>
      <div style="margin-top:16px">${list.map(o => `<button class="opt" data-id="${o.id}">${Art.badge(I[o.icon], o.c)}<span class="grow"><span class="t">${U.esc(o.name)}</span><span class="s">${o.desc}</span></span>${o.mins ? `<span class="mins">${o.mins} min</span>` : ''}</button>`).join('')}</div>
      ${prefix === 'reset:' ? `<button class="link-btn" style="width:100%;margin-top:8px" data-act="eveningList">${App.eveningOptions().length ? 'Edit my evening list' : 'Add your own things to this list'}</button>` : ''}
      <button class="link-btn" style="width:100%;margin-top:8px" data-act="closeSheet">Not now</button>`);
    body.querySelectorAll('.opt').forEach(b => b.onclick = () => {
      const o = list.find(x => x.id === b.dataset.id);
      if (o.workout) { UI.closeSheet(); record(prefix + o.id); Player.start(Train.generate({ focus: 'mobility', minutes: 10, name: '10-min evening stretch' })); return; }
      if (o.breathe) { record(prefix + o.id); App.act.urgeBreathe(); return; }
      if (o.id === 'drink' && prefix === 'reset:') return drinkIdeas();
      if (o.mins) return timer(o, prefix);
      UI.closeSheet(); record(prefix + o.id); UI.toast(o.id.indexOf('mine-') === 0 ? `Enjoy: ${o.name}.` : `${o.name}: done. Well done.`);
    });
  }
  function drinkIdeas() {
    UI.sheet(`<h2>Alcohol-free drink</h2><p class="muted">Pick one and make it now.</p>
      <div class="list" style="margin-top:14px">${MOCKTAILS.map(m => `<div class="item compact"><span class="grow"><span class="t" style="display:block">${m.name}</span><span class="s" style="display:block;white-space:normal">${m.how}</span></span></div>`).join('')}</div>
      <button class="btn block" style="margin-top:16px" id="dr-done">I made one</button>`).querySelector('#dr-done').onclick = () => { UI.closeSheet(); record('reset:drink'); };
  }
  function timer(o, prefix) {
    const total = o.mins * 60, started = Date.now();
    let paused = 0, pauseAt = null;
    const body = UI.sheet(`<div class="center"><h2>${o.name}</h2><p class="muted">${o.desc}. You can stop any time.</p>
      <div class="np-big num" id="rt-time" style="margin:24px 0 8px">${U.mmss(total)}</div>
      <div class="bar" style="max-width:280px;margin:0 auto"><i id="rt-bar" style="width:0"></i></div>
      <button class="btn block" style="margin-top:24px" id="rt-done">I'm done</button>
      <button class="link-btn" style="width:100%;margin-top:4px" id="rt-pause">Pause</button></div>`, { onClose: () => { clearInterval(resetTimer); resetTimer = null; } });
    body.querySelector('#rt-done').onclick = () => { clearInterval(resetTimer); UI.closeSheet(); record(prefix + o.id); };
    body.querySelector('#rt-pause').onclick = e => {
      if (pauseAt) { paused += Date.now() - pauseAt; pauseAt = null; e.target.textContent = 'Pause'; }
      else { pauseAt = Date.now(); e.target.textContent = 'Resume'; }
    };
    clearInterval(resetTimer);
    resetTimer = setInterval(() => {
      if (pauseAt) return;
      const el = (Date.now() - started - paused) / 1000, rem = Math.max(0, total - el);
      const t = document.getElementById('rt-time'); if (!t) return;
      t.textContent = U.mmss(Math.ceil(rem));
      document.getElementById('rt-bar').style.width = (Math.min(el / total, 1) * 100) + '%';
      if (rem <= 0) { U.buzz([60, 80, 60]); clearInterval(resetTimer); t.textContent = 'Time’s up'; }
    }, 250);
  }
  App.act.reset = () => optionList('Evening reset', 'A short break to unwind, instead of a drink. Pick one:', [...App.eveningOptions(), ...RESETS], 'reset:');
  App.act.overload = () => optionList('Feeling overloaded?', 'Pick one thing. One small step is enough.', OVERLOAD, 'overload:');

  /* routes used by reminders and notification buttons */
  App.views.reset = () => '';
  App.views.reset.mount = () => { location.replace('#/home'); setTimeout(() => App.act.reset(), 50); };
})();
