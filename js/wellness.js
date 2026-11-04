/* Sleep, Fuel and Sip views */
(() => {
  const S = () => Store.state, q = Store.q;
  const tipOfDay = (arr, salt = '') => arr[U.hash(U.today() + salt) % arr.length];
  const tip = (text, color, icon) => `<div class="tip"><div class="ico">${Art.burst(color, 8)}</div><div class="eyebrow" style="margin-bottom:4px">${icon}</div><p>${text}</p></div>`;

  /* ================= SLEEP ================= */
  const sleepHours = (bed, wake) => { const m = (U.toMin(wake) - U.toMin(bed) + 1440) % 1440; return (m || 1440) / 60; };

  App.views.sleep = () => {
    const s = S(), goal = s.settings.sleepGoal;
    const last = q.sleepOn(U.today()) || s.sleep[s.sleep.length - 1];
    const ref = s.sleep[s.sleep.length - 1] || { bed: '23:00', wake: '07:00' };
    const days = U.lastDays(7);
    const max = Math.max(10, goal + 2, ...days.map(d => (q.sleepOn(d) || {}).hours || 0));
    const recent = q.sleepRecent(7);
    const avg = U.avg(recent.map(x => x.hours));
    const beds = recent.map(x => (U.toMin(x.bed) - 720 + 1440) % 1440);
    const mean = U.avg(beds), sd = beds.length > 1 ? Math.sqrt(U.avg(beds.map(b => (b - mean) ** 2))) : 0;
    const goalNights = recent.filter(x => x.hours >= goal - 0.25).length;
    const ql = App.ui.quality;
    return `
    <header class="hero" style="--hue:var(--plum)">
      <div class="hero-top"><div><div class="eyebrow">Rest &amp; recover</div><h1 style="margin-top:6px">Night</h1></div><a class="avatar" href="#/me">${U.esc((s.profile.name || 'H')[0].toUpperCase())}</a></div>
      <div class="row" style="margin-top:20px;gap:20px">
        <div class="ring-wrap">${Art.ring(last ? last.hours / goal : 0, 132, 3, 'chrome')}
          <div class="ring-label"><div><div style="font-family:var(--serif);font-size:34px;line-height:1">${last ? U.hm(last.hours) : '—'}</div><div class="tiny muted">of ${goal}h goal</div></div></div></div>
        <div class="grow">
          <div class="eyebrow">${last ? (last.date === U.today() ? 'Last night' : U.ago(last.date)) : 'No nights yet'}</div>
          ${last ? `<div style="font-size:15px;margin-top:6px">${last.bed} → ${last.wake}</div><div class="moons" style="margin-top:10px;gap:3px">${[1, 2, 3, 4, 5].map(i => `<span style="width:18px;color:${i <= last.quality ? 'var(--sky)' : 'var(--dim)'}">${I.moonFill}</span>`).join('')}</div>`
          : `<p class="small muted" style="margin-top:6px">Log your first night below to start your sleep record.</p>`}
        </div>
      </div>
    </header>

    <section class="sec">
      <div class="sec-head"><h2>Log a <em>night</em></h2></div>
      <div class="card stack">
        <label class="field"><span>Woke up on</span><input class="input" type="date" id="sl-date" value="${U.today()}" max="${U.today()}"></label>
        <div class="grid2">
          <label class="field"><span>Lights out</span><input class="input" type="time" id="sl-bed" value="${ref.bed}"></label>
          <label class="field"><span>Woke up</span><input class="input" type="time" id="sl-wake" value="${ref.wake}"></label>
        </div>
        <div><div class="label">How did you sleep?</div>
          <div class="moons">${[1, 2, 3, 4, 5].map(i => `<button class="moon ${i <= ql ? 'on' : ''}" data-act="sleepQ" data-v="${i}" aria-label="${i} of 5" style="color:${i <= ql ? 'var(--sky)' : 'var(--dim)'}">${I.moonFill}</button>`).join('')}
          <span class="small muted" style="align-self:center;margin-left:6px">${['', 'Rough', 'Restless', 'Okay', 'Good', 'Dreamy'][ql]}</span></div></div>
        <button class="btn block" style="--accent:var(--sky)" data-act="saveSleep">Save night</button>
      </div>
    </section>

    <section class="sec">
      <div class="sec-head"><h2>Last 7 nights</h2><span class="small muted">${goalNights}/7 hit goal</span></div>
      <div class="card">
        ${UI.chart(days.map(d => { const e = q.sleepOn(d); return { key: d, v: e ? e.hours : 0, text: e ? e.hours.toFixed(1) : undefined, color: e && e.hours < goal - 0.25 ? 'color-mix(in srgb,var(--sky) 45%,var(--card-3))' : null }; }), { max, goal, goalLabel: goal + 'h', color: 'var(--sky)' })}
      </div>
      <div class="stats" style="margin-top:10px">
        <div class="stat" style="--c:var(--sky)"><div class="k">Average</div><div class="v">${recent.length ? U.hm(avg) : '—'}</div></div>
        <div class="stat" style="--c:var(--navy)"><div class="k">Bedtime drift</div><div class="v">${recent.length > 1 ? `±${Math.round(sd)}<small>min</small>` : '—'}</div></div>
        <div class="stat" style="--c:var(--plum)"><div class="k">Quality</div><div class="v">${recent.length ? U.avg(recent.map(x => x.quality)).toFixed(1) : '—'}<small>/5</small></div></div>
        <div class="stat" style="--c:var(--teal)"><div class="k">Nights logged</div><div class="v">${s.sleep.length}</div></div>
      </div>
    </section>

    <section class="sec">${tip(tipOfDay(SLEEP_TIPS), '#9db5e6', 'Wind-down tip')}</section>

    ${s.sleep.length ? `<section class="sec"><div class="sec-head"><h2>Sleep log</h2></div><div class="list">
      ${s.sleep.slice(-10).reverse().map(e => `<div class="li"><div class="glyph sm" style="--c:var(--navy);color:var(--sky)">${I.moonFill}</div>
        <div class="grow"><div class="t">${U.hm(e.hours)} <span class="muted" style="font-weight:400">· ${'☾'.repeat(e.quality)}</span></div><div class="s">${U.pretty(e.date)} · ${e.bed} → ${e.wake}</div></div>
        <button class="icon-btn" data-act="delSleep" data-id="${e.id}" aria-label="Delete">${I.trash}</button></div>`).join('')}</div></section>` : ''}
    `;
  };
  App.act.sleepQ = el => { App.ui.quality = +el.dataset.v; App.refresh(); };
  App.act.saveSleep = () => {
    const date = document.getElementById('sl-date').value || U.today();
    const bed = document.getElementById('sl-bed').value, wake = document.getElementById('sl-wake').value;
    if (!bed || !wake) return UI.toast('Add both times', '#e39aa8');
    if (date > U.today()) return UI.toast('Can\'t log the future (yet)', '#e39aa8');
    const hours = sleepHours(bed, wake);
    const s = S();
    s.sleep = s.sleep.filter(x => x.date !== date);
    s.sleep.push({ id: U.uid(), date, bed, wake, hours, quality: App.ui.quality });
    s.sleep.sort((a, b) => a.date.localeCompare(b.date));
    Game.award(`sleep:${date}`, 15, 'Sleep logged', '#9db5e6');
    if (hours >= s.settings.sleepGoal - 0.25) Game.award(`sleepgoal:${date}`, 15, 'Sleep goal hit', '#9db5e6');
    App.commit();
  };
  App.act.delSleep = el => { if (!confirm('Delete this night?')) return; S().sleep = S().sleep.filter(x => x.id !== el.dataset.id); Store.save(); App.refresh(); };

  /* ================= FUEL ================= */
  const RATINGS = { wholesome: { name: 'Wholesome', c: 'var(--olive)', xp: 10 }, balanced: { name: 'Balanced', c: 'var(--mustard)', xp: 6 }, treat: { name: 'Treat', c: 'var(--rose)', xp: 3 } };
  const mealType = () => { const h = new Date().getHours(); return h < 11 ? 'Breakfast' : h < 15 ? 'Lunch' : h < 17 ? 'Snack' : 'Dinner'; };

  App.views.fuel = () => {
    const s = S(), f = q.fuel(), score = q.fuelScore();
    const r = App.ui.mealRating;
    const days = U.lastDays(7);
    return `
    <header class="hero" style="--hue:var(--olive)">
      <div class="hero-top"><div><div class="eyebrow">Eat bright</div><h1 style="margin-top:6px">Nourish</h1></div><a class="avatar" href="#/me">${U.esc((s.profile.name || 'H')[0].toUpperCase())}</a></div>
      <div class="row" style="margin-top:20px;gap:20px">
        <div class="ring-wrap">${Art.ring(score / 100, 132, 3, 'chrome')}<div class="ring-label"><div><div style="font-family:var(--serif);font-size:42px;line-height:1">${score}</div><div class="tiny muted">fuel score</div></div></div></div>
        <div class="grow small" style="line-height:1.7">
          <div class="row"><span class="dot" style="--c:var(--sky)"></span>Water <b class="num" style="margin-left:auto">${f.water}/${s.settings.waterGoal}</b></div>
          <div class="row"><span class="dot" style="--c:var(--olive)"></span>Fruit &amp; veg <b class="num" style="margin-left:auto">${f.veg}/${s.settings.vegGoal}</b></div>
          <div class="row"><span class="dot" style="--c:var(--mustard)"></span>Meals logged <b class="num" style="margin-left:auto">${f.meals.length}</b></div>
        </div>
      </div>
    </header>

    <section class="sec">
      <div class="sec-head"><h2>Hydration</h2><div class="stepper"><button data-act="water" data-d="-1" aria-label="Less water">−</button><b>${f.water}</b><button data-act="water" data-d="1" aria-label="More water">+</button></div></div>
      <div class="taps">${Array.from({ length: Math.max(s.settings.waterGoal, f.water) }, (_, i) => `<button class="tap ${i < f.water ? 'on' : ''}" style="--c:var(--sky);color:${i < f.water ? 'var(--sky)' : 'var(--dim)'}" data-act="setWater" data-v="${i + 1}" aria-label="${i + 1} glasses">${i < f.water ? I.dropFill : I.drop}</button>`).join('')}</div>
    </section>

    <section class="sec">
      <div class="sec-head"><h2>Fruit &amp; veg</h2><div class="stepper"><button data-act="veg" data-d="-1" aria-label="Fewer">−</button><b>${f.veg}</b><button data-act="veg" data-d="1" aria-label="More">+</button></div></div>
      <div class="taps">${Array.from({ length: Math.max(s.settings.vegGoal, f.veg) }, (_, i) => `<button class="tap round ${i < f.veg ? 'on' : ''}" style="--c:var(--olive);color:${i < f.veg ? 'var(--olive)' : 'var(--dim)'}" data-act="setVeg" data-v="${i + 1}" aria-label="${i + 1} servings">${i < f.veg ? I.leafFill : I.leaf}</button>`).join('')}</div>
    </section>

    <section class="sec">
      <div class="sec-head"><h2>Log a <em>meal</em></h2></div>
      <div class="card stack">
        <input class="input" id="meal-name" placeholder="What did you eat? e.g. Salmon, greens &amp; rice" maxlength="60">
        <div class="chips">${['Breakfast', 'Lunch', 'Dinner', 'Snack'].map(t => `<button class="chip ${(App.ui.mealType || mealType()) === t ? 'on' : ''}" data-act="setUi" data-k="mealType" data-v="${t}">${t}</button>`).join('')}</div>
        <div class="seg">${Object.entries(RATINGS).map(([k, v]) => `<button class="${r === k ? 'on' : ''}" style="--c:${v.c}" data-act="setUi" data-k="mealRating" data-v="${k}">${v.name}</button>`).join('')}</div>
        <p class="tiny dim">${r === 'wholesome' ? 'Mostly whole foods — veg, protein, whole grains.' : r === 'balanced' ? 'A bit of both. Solid choice.' : 'Treats happen. Logging honestly still earns XP.'}</p>
        <button class="btn block" style="--accent:var(--olive)" data-act="addMeal">Add meal</button>
      </div>
      ${f.meals.length ? `<div class="card" style="margin-top:10px">${f.meals.map(m => `<div class="meal"><span class="dot" style="--c:${RATINGS[m.rating].c}"></span>
        <div class="grow"><div style="font-weight:600">${U.esc(m.name)}</div><div class="small muted">${m.type} · ${RATINGS[m.rating].name}</div></div>
        <button class="icon-btn" data-act="delMeal" data-id="${m.id}" aria-label="Delete">${I.trash}</button></div>`).join('')}</div>` : ''}
    </section>

    <section class="sec">
      <div class="sec-head"><h2>This week</h2></div>
      <div class="card">${UI.chart(days.map(d => { const sc = q.fuelScore(d); return { key: d, v: sc, text: sc || undefined }; }), { max: 100, height: 110, color: 'var(--olive)' })}</div>
    </section>

    <section class="sec">${tip(tipOfDay(FUEL_TIPS), '#a9c79a', 'Swap of the day')}</section>`;
  };

  function setWater(n) {
    const s = S(), f = q.fuel(U.today(), true);
    n = U.clamp(n, 0, 30);
    for (let i = f.water + 1; i <= Math.min(n, s.settings.waterGoal); i++) Game.award(`water:${U.today()}:${i}`, 2, `Glass ${i} of water`, '#9db5e6');
    f.water = n;
    App.commit();
  }
  function setVeg(n) {
    const s = S(), f = q.fuel(U.today(), true);
    n = U.clamp(n, 0, 30);
    for (let i = f.veg + 1; i <= Math.min(n, s.settings.vegGoal); i++) Game.award(`veg:${U.today()}:${i}`, 3, `Serving ${i} of fruit & veg`, '#a9c79a');
    f.veg = n;
    App.commit();
  }
  App.act.water = el => setWater(q.fuel().water + +el.dataset.d);
  App.act.setWater = el => { const v = +el.dataset.v; setWater(v === q.fuel().water ? v - 1 : v); };
  App.act.veg = el => setVeg(q.fuel().veg + +el.dataset.d);
  App.act.setVeg = el => { const v = +el.dataset.v; setVeg(v === q.fuel().veg ? v - 1 : v); };
  App.act.addMeal = () => {
    const inp = document.getElementById('meal-name');
    const name = inp.value.trim();
    if (!name) { inp.focus(); return UI.toast('Name your meal first', '#e39aa8'); }
    const rating = App.ui.mealRating, f = q.fuel(U.today(), true);
    const m = { id: U.uid(), name, type: App.ui.mealType || mealType(), rating, ts: Date.now() };
    f.meals.push(m);
    // limit XP to 6 meals a day so it can't be farmed
    if (f.meals.length <= 6) Game.award(`meal:${m.id}`, RATINGS[rating].xp, rating === 'treat' ? 'Honest log' : `${RATINGS[rating].name} meal`, '#a9c79a');
    App.ui.mealType = null;
    App.commit();
  };
  App.act.delMeal = el => { const f = q.fuel(U.today(), true); f.meals = f.meals.filter(m => m.id !== el.dataset.id); Store.save(); App.refresh(); };

  /* ================= SIP ================= */
  App.views.sip = () => {
    const s = S(), dayKey = App.ui.sipDay === 'yesterday' ? U.addDays(U.today(), -1) : U.today();
    const val = s.drinks[dayKey];
    const week = U.weekDays(), tot = q.drinksWeek(), lim = s.settings.drinkLimit;
    const max = Math.max(4, ...week.map(d => s.drinks[d] || 0));
    const sv = q.savings(), streak = q.dryStreak();
    return `
    <header class="hero" style="--hue:var(--rose)">
      <div class="hero-top"><div><div class="eyebrow">Mindful drinking</div><h1 style="margin-top:6px">Clear</h1></div><a class="avatar" href="#/me">${U.esc((s.profile.name || 'H')[0].toUpperCase())}</a></div>
      <div class="seg" style="margin-top:18px;background:rgba(0,0,0,.25);--c:var(--cream)">
        <button class="${App.ui.sipDay !== 'yesterday' ? 'on' : ''}" data-act="setUi" data-k="sipDay" data-v="today">Today</button>
        <button class="${App.ui.sipDay === 'yesterday' ? 'on' : ''}" data-act="setUi" data-k="sipDay" data-v="yesterday">Yesterday</button>
      </div>
      <div class="counter">
        <button class="round-btn" data-act="drink" data-d="-1" aria-label="One fewer">−</button>
        <div class="center"><div class="big">${val ?? '–'}</div><div class="small" style="opacity:.8;margin-top:4px">${val === undefined ? 'no check-in yet' : val === 0 ? 'alcohol-free ✦' : val === 1 ? 'standard drink' : 'standard drinks'}</div></div>
        <button class="round-btn" data-act="drink" data-d="1" aria-label="One more">+</button>
      </div>
      <div class="center" style="margin-top:12px">
        ${val === 0 ? `<span class="streak" style="background:rgba(0,0,0,.25);color:var(--cream);height:34px;padding:0 16px">${I.star} Alcohol-free — nice one</span>`
        : `<button class="btn" style="--accent:var(--cream)" data-act="dry" data-day="${App.ui.sipDay}">${I.glass.replace('<svg', '<svg width="18" height="18"')} Mark alcohol-free</button>`}
      </div>
    </header>

    <section class="sec">
      <div class="stats">
        <div class="stat" style="--c:var(--rose)"><div class="k">Dry streak</div><div class="v">${streak}<small>day${streak === 1 ? '' : 's'}</small></div></div>
        <div class="stat" style="--c:var(--plum)"><div class="k">Best streak</div><div class="v">${q.bestDryStreak()}<small>days</small></div></div>
        <div class="stat" style="--c:var(--mustard)"><div class="k">Saved this week</div><div class="v">${U.money(sv.weekMoney)}</div></div>
        <div class="stat" style="--c:var(--teal)"><div class="k">Saved all time</div><div class="v">${U.money(sv.money)}</div><div class="tiny muted" style="margin-top:2px">≈ ${Math.round(sv.kcal).toLocaleString()} kcal avoided</div></div>
      </div>
    </section>

    <section class="sec">
      <div class="sec-head"><h2>This week</h2><span class="small ${tot > lim ? '' : 'muted'}" style="${tot > lim ? 'color:var(--rose)' : ''}">${tot} of ${lim} drinks</span></div>
      <div class="card">
        <div class="bar" style="--c:${tot > lim ? 'var(--rose)' : 'var(--teal)'};height:8px;margin-bottom:6px"><i style="width:${lim ? Math.min(tot / lim, 1) * 100 : tot ? 100 : 0}%"></i></div>
        <div class="small muted">${tot > lim ? 'Over your limit this week — tomorrow\'s a fresh page.' : lim - tot === 0 ? 'Right at your limit. Mocktails from here?' : `${lim - tot} left in your weekly budget. Every one you skip is a win.`}</div>
        <div style="margin-top:6px">${UI.chart(week.map(d => { const v = s.drinks[d]; return { key: d, v: v === 0 ? 0.12 * max : v || 0, text: v === undefined ? undefined : v === 0 ? '✦' : v, color: v === undefined ? null : v === 0 ? 'var(--teal)' : 'var(--rose)', faded: d > U.today() }; }), { max, height: 110 })}</div>
        <div class="row small muted" style="margin-top:10px;gap:14px"><span class="row" style="gap:6px"><span class="dot" style="--c:var(--teal)"></span>alcohol-free</span><span class="row" style="gap:6px"><span class="dot" style="--c:var(--rose)"></span>drinks</span></div>
      </div>
    </section>

    <section class="sec">
      <div class="card" style="background:linear-gradient(135deg,color-mix(in srgb,var(--plum) 22%,var(--card)),var(--card));position:relative;overflow:hidden">
        <div style="position:absolute;right:-30px;top:-30px;width:130px;opacity:.35">${Art.burst('#f2c38a', 10)}</div>
        <div class="eyebrow" style="color:var(--cream)">Craving something?</div>
        <h2 style="margin-top:6px">Ride the <em>wave</em></h2>
        <p class="small" style="opacity:.82;margin-top:6px;max-width:380px;line-height:1.5">Urges peak and pass in about 15–20 minutes. A few minutes of guided breathing can carry you over the top. +20 XP.</p>
        <button class="btn" style="margin-top:14px" data-act="urge">${I.wave.replace('<svg', '<svg width="20" height="20"')} Start urge surfing</button>
      </div>
    </section>

    <section class="sec">
      <div class="sec-head"><h2>Mocktail hour</h2></div>
      <div class="shelf">${MOCKTAILS.map(m => `<div class="mocktail"><div class="swatch" style="background:linear-gradient(135deg,${m.a},${m.b})"><div style="position:absolute;right:-12px;bottom:-12px;width:60px;opacity:.6">${Art.burst('#edeef2', 8)}</div></div><h3>${m.name}</h3><p>${m.how}</p></div>`).join('')}</div>
    </section>

    <section class="sec"><p class="tiny dim" style="line-height:1.5">One standard drink ≈ a 330ml beer, a small 150ml glass of wine or a 30ml shot. If you drink heavily every day, talk to a doctor before cutting back suddenly — and if drinking is worrying you, reaching out to a GP or a support line is a strong move, not a weak one.</p></section>`;
  };

  App.act.drink = el => {
    const s = S(), day = App.ui.sipDay === 'yesterday' ? U.addDays(U.today(), -1) : U.today();
    const d = +el.dataset.d, cur = s.drinks[day];
    if (cur === undefined && d < 0) return UI.toast('Tap “Mark alcohol-free” for a dry day', '#e39aa8');
    s.drinks[day] = U.clamp((cur ?? 0) + d, 0, 40);
    Game.award(`sipcheck:${day}`, 5, 'Honest check-in', '#e39aa8');
    App.commit();
  };
  App.act.dry = el => {
    const s = S(), day = el.dataset.day === 'yesterday' ? U.addDays(U.today(), -1) : U.today();
    if (s.drinks[day] > 0 && !confirm(`You logged ${s.drinks[day]} drink${s.drinks[day] > 1 ? 's' : ''} — reset to zero?`)) return;
    s.drinks[day] = 0;
    Game.award(`sipcheck:${day}`, 5, 'Honest check-in', '#e39aa8');
    Game.award(`dry:${day}`, 25, 'Alcohol-free day', '#8fc9c0');
    App.commit();
  };

  /* ---- urge surfing ---- */
  let urgeTimer = null;
  App.act.urge = () => {
    const started = Date.now();
    let promptIdx = 0;
    UI.sheet(`<div class="center" style="padding:6px 0">
      <div class="eyebrow">Urge surfing</div><h2 style="margin-top:4px">Ride the <em>wave</em></h2>
      <div style="width:220px;height:220px;margin:22px auto;display:grid;place-items:center;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--teal) 30%,transparent),transparent 70%)">
        <div class="breath" style="width:170px;background:color-mix(in srgb,var(--teal) 40%,transparent)"><div><div id="urge-t" style="font-size:34px;font-weight:700" class="num">0:00</div><div class="tiny" id="urge-b" style="letter-spacing:.14em">BREATHE IN</div></div></div>
      </div>
      <p id="urge-p" style="min-height:48px;line-height:1.5;max-width:360px;margin:0 auto" class="fade-in">${URGE_PROMPTS[0]}</p>
      <div class="bar" style="margin:18px auto 6px;max-width:300px;--c:var(--teal)"><i id="urge-bar" style="width:0"></i></div>
      <p class="tiny muted">Aim for 3 minutes. Stay as long as you need.</p>
      <div class="row" style="margin-top:18px;justify-content:center">
        <button class="btn ghost" data-act="closeSheet">Not now</button>
        <button class="btn teal" data-act="urgeDone">I rode it out</button>
      </div></div>`, { onClose: () => { clearInterval(urgeTimer); urgeTimer = null; } });
    clearInterval(urgeTimer);
    urgeTimer = setInterval(() => {
      const t = (Date.now() - started) / 1000;
      const te = document.getElementById('urge-t'); if (!te) return;
      te.textContent = U.mmss(t);
      const ph = t % 8;
      document.getElementById('urge-b').textContent = ph < 3.6 ? 'BREATHE IN' : ph < 4.4 ? 'HOLD' : 'BREATHE OUT';
      document.getElementById('urge-bar').style.width = Math.min(t / 180, 1) * 100 + '%';
      const pi = Math.floor(t / 14) % URGE_PROMPTS.length;
      if (pi !== promptIdx) { promptIdx = pi; const p = document.getElementById('urge-p'); p.classList.remove('fade-in'); void p.offsetWidth; p.classList.add('fade-in'); p.textContent = URGE_PROMPTS[pi]; }
    }, 250);
  };
  App.act.urgeDone = () => {
    const s = S(), today = U.today();
    const n = s.urges.filter(u => u.date === today).length;
    s.urges.push({ ts: Date.now(), date: today });
    if (n < 3) Game.award(`urge:${today}:${n}`, 20, 'Craving surfed', '#8fc9c0');
    else UI.toast('Wave ridden. Proud of you.', '#8fc9c0');
    UI.closeSheet();
    App.commit();
  };
})();
