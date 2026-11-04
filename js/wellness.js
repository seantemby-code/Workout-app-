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
    const wk = q.workoutsInWeek(), mins = Math.ceil(U.sum(wk.map(w => w.duration)) / 60);
    const recent = q.sleepRecent(7), avg = U.avg(recent.map(x => x.hours));
    const goalNights = recent.filter(x => x.hours >= sg.sleepGoal - 0.25).length;
    const waterDays = days.filter(d => q.fuel(d).water >= sg.waterGoal).length;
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

    <a class="card pcard" href="#/train">
      ${head(I.dumbbell, 'var(--move)', 'Workouts')}
      <div class="big">${wk.length}<small>this week</small></div>
      <div class="note">${plural(mins, 'minute')} · ${plural(s.workouts.length, 'workout')} in total</div>
      ${UI.chart(days.map(d => { const m = Math.ceil(U.sum(q.workoutsOn(d).map(w => w.duration)) / 60); return { key: d, v: m, text: m || undefined }; }), { color: 'var(--move)', height: 80 })}
    </a>

    <a class="card pcard" href="#/sleep">
      ${head(I.sleep, 'var(--sleep)', 'Sleep')}
      <div class="big">${recent.length ? U.hm(avg) : '–'}<small>average</small></div>
      <div class="note">${recent.length ? `${goalNights} of ${recent.length} nights met your ${sg.sleepGoal}-hour goal` : 'Log a night to see your sleep here'}</div>
      ${UI.chart(days.map(d => { const e = q.sleepOn(d); return { key: d, v: e ? e.hours : 0 }; }), { color: 'var(--sleep)', height: 80, max: Math.max(10, sg.sleepGoal + 2), goal: sg.sleepGoal, goalLabel: sg.sleepGoal + 'h' })}
    </a>

    <a class="card pcard" href="#/fuel">
      ${head(I.apple, 'var(--food)', 'Eating')}
      <div class="big">${vegDays}<small>of 7 days on fruit &amp; veg goal</small></div>
      <div class="note">Water goal met on ${waterDays} of 7 days</div>
      ${UI.chart(days.map(d => ({ key: d, v: q.fuelScore(d) })), { color: 'var(--food)', height: 80, max: 100 })}
    </a>

    <a class="card pcard" href="#/sip">
      ${head(I.glassW, 'var(--drink)', 'Alcohol')}
      <div class="big" style="${drinks > sg.drinkLimit ? 'color:var(--drink)' : ''}">${drinks}<small>of ${sg.drinkLimit} drinks this week</small></div>
      <div class="note">${plural(dry, 'day')} alcohol-free in a row · ${U.money(sv.money)} saved so far</div>
      ${UI.chart(week.map(d => { const v = s.drinks[d]; return { key: d, v: v === 0 ? maxD * 0.06 : v || 0, color: v === 0 ? 'var(--good)' : null, faded: d > U.today() }; }), { color: 'var(--drink)', height: 80, max: maxD })}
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
    return `
    <a class="back" href="#/progress">${I.back} Progress</a>
    <h1 style="margin:4px 0 4px">Sleep</h1>
    <div class="muted" style="margin-bottom:16px">Goal: ${goal} hours a night</div>
    <button class="btn block" data-act="logSleep">Log sleep</button>

    <section class="sec">
      <h2 style="margin-bottom:10px">Last 7 nights</h2>
      <div class="card">
        ${UI.chart(days.map(d => { const e = q.sleepOn(d); return { key: d, v: e ? e.hours : 0, text: e ? e.hours.toFixed(1) : undefined }; }), { color: 'var(--sleep)', max: Math.max(10, goal + 2), goal, goalLabel: goal + 'h' })}
        <div class="divider"></div>
        <div class="inline-stats">
          <div><b>${recent.length ? U.hm(avg).replace(' ', '') : '–'}</b><span>Average</span></div>
          <div><b>${recent.length > 1 ? `±${Math.round(sd)}m` : '–'}</b><span>Bedtime varies</span></div>
          <div><b>${recent.length ? U.avg(recent.map(x => x.quality)).toFixed(1) : '–'}</b><span>Quality /5</span></div>
        </div>
      </div>
    </section>

    <section class="sec"><div class="note-card"><b>Tip</b>${tipOfDay(SLEEP_TIPS)}</div></section>

    ${s.sleep.length ? `<section class="sec"><h2 style="margin-bottom:10px">History</h2><div class="list">
      ${s.sleep.slice(-14).reverse().map(e => `<div class="item compact"><span class="grow"><span class="t" style="display:block">${U.hm(e.hours)} · ${QUAL[e.quality] || ''}</span><span class="s" style="display:block">${U.pretty(e.date)} · ${e.bed} to ${e.wake}</span></span>
        <button class="icon-btn" data-act="delSleep" data-id="${e.id}" aria-label="Delete night of ${U.pretty(e.date)}">${I.trash}</button></div>`).join('')}</div></section>` : ''}`;
  };

  App.act.logSleep = () => {
    const s = S(), ref = s.sleep[s.sleep.length - 1] || { bed: '23:00', wake: '07:00' };
    let quality = 4;
    const body = UI.sheet(`<h2>Log sleep</h2><p class="muted">Last night, or pick another date.</p>
      <div class="stack" style="margin-top:16px">
        <div class="grid2">
          <label class="field"><span>Went to sleep</span><input class="input" type="time" id="sl-bed" value="${ref.bed}"></label>
          <label class="field"><span>Woke up</span><input class="input" type="time" id="sl-wake" value="${ref.wake}"></label>
        </div>
        <div><div class="label">How did you sleep?</div>
          <div class="rating" id="sl-q" style="--c:var(--sleep)">${[1, 2, 3, 4, 5].map(i => `<button data-q="${i}" class="${i === quality ? 'on' : ''}" aria-pressed="${i === quality}">${QUAL[i]}</button>`).join('')}</div></div>
        <label class="field"><span>Morning of</span><input class="input" type="date" id="sl-date" value="${U.today()}" max="${U.today()}"></label>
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
      Game.award(`sleep:${date}`, 15, 'Sleep logged');
      if (hours >= s.settings.sleepGoal - 0.25) Game.award(`sleepgoal:${date}`, 15, 'Sleep goal met');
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
      <div class="item">${Art.badge(I.drop, 'var(--water)')}<span class="grow"><span class="t" style="display:block">Water</span><span class="s" style="display:block">${f.water} of ${sg.waterGoal} glasses</span></span>${stepper('water', f.water, 'Glasses of water')}</div>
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
        <p class="fine" style="margin-top:10px">Out of 100, from water, fruit &amp; veg and healthy meals.</p></div>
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
  function setVeg(n) {
    const s = S(), f = q.fuel(U.today(), true);
    n = U.clamp(n, 0, 30);
    for (let i = f.veg + 1; i <= Math.min(n, s.settings.vegGoal); i++) Game.award(`veg:${U.today()}:${i}`, 3, 'Fruit & veg');
    f.veg = n;
    App.commit();
  }
  App.act.water = el => setWater(q.fuel().water + +el.dataset.d);
  App.act.veg = el => setVeg(q.fuel().veg + +el.dataset.d);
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
  App.views.sip = () => {
    const s = S(), yest = App.ui.sipDay === 'yesterday';
    const dayKey = yest ? U.addDays(U.today(), -1) : U.today();
    const val = s.drinks[dayKey];
    const week = U.weekDays(), tot = q.drinksWeek(), lim = s.settings.drinkLimit;
    const maxD = Math.max(4, ...week.map(d => s.drinks[d] || 0));
    const sv = q.savings(), streak = q.dryStreak();
    return `
    <a class="back" href="#/progress">${I.back} Progress</a>
    <h1 style="margin:4px 0 4px">Alcohol</h1>
    <div class="muted" style="margin-bottom:16px">Goal: no more than ${plural(lim, 'drink')} a week</div>

    <div class="card">
      <div class="seg">
        <button class="${!yest ? 'on' : ''}" data-act="setUi" data-k="sipDay" data-v="today">Today</button>
        <button class="${yest ? 'on' : ''}" data-act="setUi" data-k="sipDay" data-v="yesterday">Yesterday</button>
      </div>
      <div class="counter" style="margin-top:18px">
        <button class="round-btn" data-act="drink" data-d="-1" aria-label="One fewer drink">−</button>
        <div class="big" aria-live="polite">${val ?? '–'}</div>
        <button class="round-btn" data-act="drink" data-d="1" aria-label="One more drink">+</button>
      </div>
      <p class="center muted small">${val === undefined ? 'Not logged yet' : val === 0 ? 'Alcohol-free' : `standard drink${val === 1 ? '' : 's'}`}</p>
      ${val === 0 ? '' : `<button class="btn block tint" style="--c:var(--good);margin-top:14px" data-act="dry" data-day="${yest ? 'yesterday' : 'today'}">I didn't drink ${yest ? 'yesterday' : 'today'}</button>`}
    </div>

    <section class="sec">
      <div class="sec-head"><h2>This week</h2><span class="small" style="color:${tot > lim ? 'var(--drink)' : 'var(--muted)'}">${tot} of ${lim}</span></div>
      <div class="card">
        <div class="bar" style="--c:${tot > lim ? 'var(--drink)' : 'var(--good)'}"><i style="width:${lim ? Math.min(tot / lim, 1) * 100 : tot ? 100 : 0}%"></i></div>
        <p class="small muted" style="margin-top:8px">${tot > lim ? 'Over your goal this week. Tomorrow is a fresh start.' : lim - tot === 0 ? 'You\'ve reached your goal for the week.' : `${plural(lim - tot, 'drink')} left this week.`}</p>
        ${UI.chart(week.map(d => { const v = s.drinks[d]; return { key: d, v: v === 0 ? maxD * 0.06 : v || 0, text: v === undefined ? undefined : v, color: v === 0 ? 'var(--good)' : null, faded: d > U.today() }; }), { max: maxD, color: 'var(--drink)', height: 90 })}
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

    <section class="sec">
      <div class="list"><button class="item compact" data-act="urge">${Art.badge(I.wave, 'var(--water)')}<span class="grow"><span class="t" style="display:block">Having a craving?</span><span class="s" style="display:block">3-minute breathing exercise</span></span>${chev()}</button></div>
    </section>

    <section class="sec">
      <h2 style="margin-bottom:10px">Alcohol-free drink ideas</h2>
      <div class="list">${MOCKTAILS.map(m => `<div class="item compact"><span class="grow"><span class="t" style="display:block">${m.name}</span><span class="s" style="display:block;white-space:normal">${m.how}</span></span></div>`).join('')}</div>
    </section>

    <p class="fine" style="margin-top:20px">One standard drink is about a 330ml beer, a 150ml glass of wine or a 30ml shot. If you drink heavily every day, talk to a doctor before cutting back suddenly. If drinking worries you, your GP or a support line can help.</p>`;
  };

  /* check-in sheet (from Today) */
  App.act.checkIn = () => {
    let n = 1;
    const body = UI.sheet(`<h2>Alcohol check-in</h2><p class="muted">Today, ${U.pretty(U.today())}</p>
      <button class="btn block tint" style="--c:var(--good);margin-top:18px" data-act="dry" data-day="today">I didn't drink today</button>
      <div class="label center" style="margin-top:22px">Or log how many drinks</div>
      <div class="counter"><button class="round-btn" id="ci-minus" aria-label="One fewer">−</button><div class="big" id="ci-n">1</div><button class="round-btn" id="ci-plus" aria-label="One more">+</button></div>
      <p class="center fine">standard drinks</p>
      <button class="btn block secondary" style="margin-top:14px" id="ci-save">Save 1 drink</button>`);
    const upd = () => { body.querySelector('#ci-n').textContent = n; body.querySelector('#ci-save').textContent = `Save ${plural(n, 'drink')}`; };
    body.querySelector('#ci-minus').onclick = () => { n = Math.max(1, n - 1); upd(); };
    body.querySelector('#ci-plus').onclick = () => { n = Math.min(40, n + 1); upd(); };
    body.querySelector('#ci-save').onclick = () => {
      const s = S(), t = U.today();
      s.drinks[t] = n;
      UI.closeSheet();
      Game.award(`sipcheck:${t}`, 5, 'Checked in');
      App.commit();
    };
  };

  App.act.drink = el => {
    const s = S(), day = App.ui.sipDay === 'yesterday' ? U.addDays(U.today(), -1) : U.today();
    const d = +el.dataset.d, cur = s.drinks[day];
    if (cur === undefined && d < 0) return;
    s.drinks[day] = U.clamp((cur ?? 0) + d, 0, 40);
    Game.award(`sipcheck:${day}`, 5, 'Checked in');
    App.commit();
  };
  App.act.dry = el => {
    const s = S(), day = el.dataset.day === 'yesterday' ? U.addDays(U.today(), -1) : U.today();
    if (s.drinks[day] > 0 && !confirm(`You logged ${plural(s.drinks[day], 'drink')}. Change it to none?`)) return;
    s.drinks[day] = 0;
    UI.closeSheet();
    Game.award(`sipcheck:${day}`, 5, 'Checked in');
    Game.award(`dry:${day}`, 25, 'Alcohol-free day');
    App.commit();
  };

  /* ---- craving help ---- */
  let urgeTimer = null;
  App.act.urge = () => {
    const started = Date.now();
    let promptIdx = 0;
    UI.sheet(`<div class="center">
      <h2>Ride out the craving</h2>
      <p class="muted">Cravings rise and fall like a wave. Breathe with the circle.</p>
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
    s.urges.push({ ts: Date.now(), date: today });
    UI.closeSheet();
    if (n < 3) Game.award(`urge:${today}:${n}`, 20, 'Craving beaten');
    else UI.toast('Well done. That takes strength.');
    App.commit();
  };
})();
