/* Home + Profile views */
(() => {
  const S = () => Store.state, q = Store.q;

  /* ---------- the day, as a sky ---------- */
  const GREET = h => h < 5 ? 'Deep night' : h < 8 ? 'First light' : h < 11 ? 'Good morning' : h < 15 ? 'Midday' : h < 17 ? 'Afternoon' : h < 20 ? 'Golden hour' : h < 22 ? 'Twilight' : 'Nightfall';
  const hhmm = m => { m = ((Math.round(m) % 1440) + 1440) % 1440; return `${U.z(Math.floor(m / 60))}:${U.z(m % 60)}`; };
  const dur = m => { m = Math.max(0, Math.round(m)); return `${Math.floor(m / 60)}:${U.z(m % 60)}`; };

  function dayClock() {
    const s = S(), now = new Date(), nowMin = now.getHours() * 60 + now.getMinutes();
    const last = q.sleepOn(U.today()) || s.sleep[s.sleep.length - 1];
    const wake = last ? U.toMin(last.wake) : 7 * 60;
    let wind = 22 * 60;
    try { wind = U.toMin(Reminders.cfg('winddown').time); } catch (e) { }
    if (wind <= wake + 60) wind = Math.min(wake + 15 * 60, 23 * 60 + 30);
    const bed = (wake - s.settings.sleepGoal * 60 + 1440) % 1440;
    const bedAfter = bed < wake ? bed + 1440 : bed; // bedtime as minutes after midnight of today
    let phase, t, big, label;
    if (nowMin < wake) { phase = 'night'; t = 0; big = dur(wake - nowMin); label = 'until sunrise'; }
    else if (nowMin < wind) { phase = 'day'; t = (nowMin - wake) / (wind - wake); big = dur(wind - nowMin); label = 'until wind-down'; }
    else if (nowMin < bedAfter) { phase = 'dusk'; t = 1; big = dur(bedAfter - nowMin); label = 'until lights out'; }
    else { phase = 'night'; t = 1; big = 'Rest'; label = 'the day is done'; }
    return { now, nowMin, wake, wind, phase, t, big, label };
  }

  function arcSVG(c) {
    const cx = 195, cy = 272, rx = 169, ry = 210;
    const a = Math.PI * (1 - c.t), x = cx + rx * Math.cos(a), y = cy - ry * Math.sin(a);
    const ch = 'arcC' + Date.now(), bd = 'arcB' + Date.now();
    const sun = c.phase === 'day' ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="18" fill="#ffe2c2" opacity=".18"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8" fill="url(#${bd})"/>`
      : `<g transform="translate(183 46)">${'<circle cx="12" cy="12" r="11" fill="#1c1c26"/>' + Art.moonPath(5, 12, 12, 11)}</g>`;
    return `<svg viewBox="0 0 390 300" role="img" aria-label="Your day: woke at ${hhmm(c.wake)}, wind-down at ${hhmm(c.wind)}">
      <defs><linearGradient id="${ch}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6e7480"/><stop offset=".35" stop-color="#fff"/><stop offset=".6" stop-color="#9da3ae"/><stop offset=".85" stop-color="#f4f5f7"/><stop offset="1" stop-color="#b9bec7"/></linearGradient>
      <radialGradient id="${bd}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#c9cdd4"/><stop offset="1" stop-color="#5e636d"/></radialGradient></defs>
      <path d="M26 272 A169 210 0 0 1 364 272" fill="none" stroke="rgba(237,238,242,.2)" stroke-width="1" stroke-dasharray="1 5"/>
      ${c.t > 0.002 ? `<path d="M26 272 A169 210 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}" fill="none" stroke="url(#${ch})" stroke-width="1.5"/>` : ''}
      ${sun}
      <text x="26" y="258" font-family="Geist, sans-serif" font-size="10" letter-spacing="2" fill="#c9cdd4">${hhmm(c.wake)}</text>
      <text x="364" y="258" text-anchor="end" font-family="Geist, sans-serif" font-size="10" letter-spacing="2" fill="#c9cdd4">${hhmm(c.wind)}</text>
    </svg>`;
  }

  function forecast() {
    const s = S(), last = q.sleepOn(U.today()), goal = s.settings.sleepGoal;
    const dayIdx = (new Date().getDay() + 6) % 7;
    const wk = q.workoutsInWeek().length, drinks = q.drinksWeek(), lim = s.settings.drinkLimit;
    let pts = 0, tip = 'Keep the rhythm going.';
    if (last) pts += last.hours >= goal - 0.5 ? 1 : last.hours < goal - 1.5 ? -1 : 0;
    if (wk > 0) pts += 1;
    if (drinks <= lim * (dayIdx + 1) / 7) pts += 1; else if (drinks > lim) pts -= 1;
    if (q.fuel().water >= s.settings.waterGoal / 2) pts += 0.5;
    if (!last) tip = 'Log last night to sharpen your forecast.';
    else if (drinks > lim) tip = 'A clear night would lift tomorrow.';
    else if (!q.workoutsOn(U.today()).length) tip = 'A short session would brighten things.';
    else if (last.hours < goal - 1) tip = 'An early night would do wonders.';
    const title = !s.sleep.length && !s.workouts.length ? ['Clear sky,', 'blank page'] : pts >= 3 ? ['Bright', 'steady'] : pts >= 2 ? ['Clear', 'calm'] : pts >= 1 ? ['Mild', 'mostly clear'] : pts >= 0 ? ['Partly', 'cloudy'] : ['Overcast', 'go gently'];
    return { title, tip, last, wk, drinks, lim };
  }

  const STAR_LINK = { workout: 'train', water: 'fuel', sleep: 'sleep', sip: 'sip', veg: 'fuel', meals: 'fuel' };
  const starLabel = x => ({
    workout: x.done ? 'Moved' : 'Move',
    water: `Water ${x.cur}/${x.goal}`,
    sleep: x.done ? 'Slept' : 'Log sleep',
    sip: x.done ? 'Checked in' : 'Check-in',
    veg: `Greens ${x.cur}/${x.goal}`,
    meals: `Meals ${x.cur}/${x.goal}`
  })[x.id];

  function suggestion(c, mixes) {
    const s = S(), h = c.now.getHours();
    const find = n => mixes.find(m => m.name === n);
    if (c.phase === 'night' && c.t === 0 && !q.sleepOn(U.today())) return { title: 'Log last night', sub: 'Before the day begins · +15 XP', act: 'data-act="go" data-to="sleep"' };
    if (h < 11 && !q.sleepOn(U.today())) return { title: 'Log last night', sub: 'Sharpens your forecast · +15 XP', act: 'data-act="go" data-to="sleep"' };
    if (c.phase === 'day' && c.wind - c.nowMin > 150 && !q.workoutsOn(U.today()).length) {
      const m = h < 15 ? find('Sunrise Flow') : find('Quick 10');
      if (m) return { title: m.name, sub: `${Train.stats(m).min} min · ${FOCUS[m.focus].name.toLowerCase()} · +40 XP`, act: `data-act="play" data-id="${m.id}"` };
    }
    if (c.phase !== 'day' && s.drinks[U.today()] === undefined) return { title: 'Evening check-in', sub: 'An honest log earns XP', act: 'data-act="go" data-to="sip"' };
    const w = find('Wind-down Stretch');
    if (w) return { title: 'Evening stretch', sub: `${Train.stats(w).min} min · eases you into wind-down`, act: `data-act="play" data-id="${w.id}"` };
    return { title: 'Plan tonight', sub: 'Wind-down and reminders', act: 'data-act="reminders"' };
  }

  let homeTimer = null;
  App.views.home = () => {
    const s = S(), lv = Game.level(), streak = q.xpStreak();
    const c = dayClock();
    const quests = Game.questsFor();
    const mixes = Train.dailyMixes();
    const fc = forecast();
    const sug = suggestion(c, mixes);
    const sl = q.sleepRecent(7), avgSleep = U.avg(sl.map(x => x.hours));
    const fuel = q.fuelScore();
    const todayDrinks = s.drinks[U.today()];
    const recentAch = Object.entries(s.achievements).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([id]) => Game.ACH.find(a => a.id === id)).filter(Boolean);
    const tile = (label, icon, col, act) => `<button class="qtile" ${act}><span class="qart" style="--c:${col};color:#0b0b12">${icon}</span><span>${label}</span></button>`;
    const dateLine = `${c.now.toLocaleDateString('en-GB', { weekday: 'short' })} ${U.z(c.now.getDate())} ${c.now.toLocaleDateString('en-GB', { month: 'short' })} — ${hhmm(c.nowMin)}`;
    const evening = c.now.getHours() >= 17;

    return `
    <section class="sky ${c.phase === 'day' ? '' : 'night'}">
      <div class="hero-top" style="align-items:flex-start">
        <div>
          <div class="date-line">${U.esc(dateLine)}</div>
          <h1 style="margin-top:8px">${GREET(c.now.getHours())}${s.profile.name ? `, <em>${U.esc(s.profile.name)}</em>` : ''}</h1>
        </div>
        <div class="hero-actions">
          <button class="icon-btn" data-act="reminders" aria-label="Reminders">${I.bell}${s.settings.remindersOn ? '' : '<span class="pip"></span>'}</button>
          <a class="avatar" href="#/me" aria-label="Profile">${U.esc((s.profile.name || 'H')[0].toUpperCase())}</a>
        </div>
      </div>
      <div class="arc"><div class="sun-glow" aria-hidden="true"></div><div class="below" aria-hidden="true"></div><div class="horizon" aria-hidden="true"></div>${arcSVG(c)}
        <div class="count"><div class="big chrome-text">${c.big}</div><div class="lbl">${c.label}</div></div>
      </div>
    </section>

    <section class="sec" style="padding-top:22px">
      <div class="card forecast">
        <a class="row" href="#/me" style="gap:14px">
          <div style="width:44px;flex:none">${Art.vinyl(lv.pct, lv.level)}</div>
          <div class="grow">
            <div class="eyebrow">Body forecast</div>
            <div style="font-family:var(--serif);font-size:25px;line-height:1.05;margin-top:3px">${fc.title[0]} <em>&amp;</em> ${fc.title[1]}</div>
          </div>
          <div style="text-align:right"><div class="eyebrow">Level</div><div class="roman">${U.roman(lv.level)}</div></div>
        </a>
        <div class="metrics">
          <a href="#/sleep"><b>${fc.last ? U.hm(fc.last.hours).replace(' ', '').replace(/m$/, '') : '—'}</b><small>Sleep</small></a>
          <a href="#/train"><b>${fc.wk}</b><small>Sessions</small></a>
          <a href="#/sip"><b>${fc.drinks}<span class="muted" style="font-size:15px">/${fc.lim}</span></b><small>Drinks</small></a>
        </div>
        <div class="divider" style="margin:14px 0 10px"></div>
        <div class="row between small"><span class="muted">${lv.title} · ${lv.need - lv.into} XP to ${U.roman(lv.level + 1)}</span><span class="muted">${fc.tip}</span></div>
        <div class="bar" style="margin-top:8px"><i style="width:${(lv.pct * 100).toFixed(1)}%"></i></div>
      </div>
    </section>

    <section class="sec">
      <div class="sec-head"><h2>${evening ? 'Tonight’s' : 'Today’s'} <em>constellation</em></h2><span>${streak.count}-day streak</span></div>
      <div class="constellation">
        ${quests.map(x => `<a class="star-tile ${x.done ? '' : 'todo'}" href="#/${STAR_LINK[x.id]}" aria-label="${U.esc(x.label)}${x.done ? ', done' : ''}">${Art.star(x.done)}<span>${starLabel(x)}</span></a>`).join('')}
      </div>
      <p class="tiny dim" style="margin-top:10px">Each star is a daily quest. Light all five for a +50 XP bonus; earn 50 XP a day to keep your streak.</p>
    </section>

    <section class="sec">
      <button class="cta-pill" ${sug.act}><span><b>${sug.title}</b><small>${sug.sub}</small></span><span class="go" aria-hidden="true">${I.play}</span></button>
    </section>

    <section class="sec">
      <div class="quick-grid">
        ${tile(`Water · ${q.fuel().water}/${s.settings.waterGoal}`, I.dropFill, 'var(--teal)', 'data-act="water" data-d="1"')}
        ${tile('Log a meal', I.leafFill, 'var(--olive)', 'data-act="go" data-to="fuel"')}
        ${todayDrinks === 0 ? tile('Alcohol-free today ✓', I.star, 'var(--mustard)', 'data-act="go" data-to="sip"') : tile('Alcohol-free today', I.glass, 'var(--rose)', 'data-act="dry" data-day="today"')}
        ${tile('Ride out a craving', I.wave, 'var(--plum)', 'data-act="urge"')}
      </div>
    </section>

    ${!s.settings.remindersOn && !s.settings.remPromptDismissed ? `<section class="sec">
      <div class="card row" style="align-items:center">
        <span class="glyph sm" style="--c:var(--chrome);background:var(--chrome);color:#0b0b12">${I.bell}</span>
        <div class="grow"><div style="font-family:var(--serif);font-size:19px">Stay in rhythm</div><div class="small muted">Gentle reminders that skip what you’ve done. +10 XP.</div></div>
        <div class="row" style="gap:2px"><button class="btn sm" data-act="reminders">Set up</button><button class="icon-btn" data-act="remDismiss" aria-label="Dismiss">${I.close}</button></div>
      </div></section>` : ''}

    <section class="sec">
      <div class="sec-head"><h2>Today’s <em>sessions</em></h2><a href="#/train">All</a></div>
      <div class="shelf">${mixes.slice(0, 4).map(Train.albumCard).join('')}</div>
    </section>

    <section class="sec">
      <div class="sec-head"><h2>This <em>week</em></h2></div>
      <div class="stats">
        <a class="stat" href="#/train" style="--c:var(--orange)"><div class="k">Sessions</div><div class="v">${fc.wk}<small>/ 3</small></div><div class="bar"><i style="width:${Math.min(fc.wk / 3, 1) * 100}%"></i></div></a>
        <a class="stat" href="#/sleep" style="--c:var(--sky)"><div class="k">Avg sleep</div><div class="v">${sl.length ? U.hm(avgSleep) : '—'}</div><div class="bar"><i style="width:${Math.min(avgSleep / s.settings.sleepGoal, 1) * 100}%"></i></div></a>
        <a class="stat" href="#/fuel" style="--c:var(--olive)"><div class="k">Nourish today</div><div class="v">${fuel}<small>/100</small></div><div class="bar"><i style="width:${fuel}%"></i></div></a>
        <a class="stat" href="#/sip" style="--c:var(--rose)"><div class="k">Drinks</div><div class="v">${fc.drinks}<small>/ ${fc.lim}</small></div><div class="bar" style="${fc.drinks > fc.lim ? '--c:var(--rose)' : ''}"><i style="width:${fc.lim ? Math.min(fc.drinks / fc.lim, 1) * 100 : fc.drinks ? 100 : 0}%"></i></div></a>
      </div>
    </section>

    ${recentAch.length ? `<section class="sec"><div class="sec-head"><h2>Recently <em>unlocked</em></h2><a href="#/me">All badges</a></div>
      <div class="badges">${recentAch.map(a => `<div class="badge">${Art.medal(a.c, I[a.icon])}<div class="n">${a.name}</div></div>`).join('')}</div></section>` : ''}
    `;
  };
  App.views.home.mount = () => {
    clearInterval(homeTimer);
    homeTimer = setInterval(() => {
      if (App.route().name !== 'home' && location.hash) { clearInterval(homeTimer); return; }
      if (!document.querySelector('#sheet-root .sheet') && document.visibilityState === 'visible') App.refresh();
    }, 60 * 1000);
  };

  /* ---------- Profile ---------- */
  App.views.me = () => {
    const s = S(), lv = Game.level(), t = q.totals();
    const unlocked = Object.keys(s.achievements).length;
    const st = s.settings;
    const num = (k, label, min, max, step = 1) => `<label class="field"><span>${label}</span><input class="input" type="number" data-setting="${k}" min="${min}" max="${max}" step="${step}" value="${st[k]}"></label>`;
    return `
    <div style="position:relative">
    <button class="back" data-act="back" aria-label="Back">${I.back}</button>
    <header class="hero" style="--hue:var(--plum);padding-top:calc(60px + var(--safe-t))">
      <div class="row" style="gap:18px;align-items:flex-end">
        <div style="width:120px;flex:none">${Art.vinyl(lv.pct, lv.level)}</div>
        <div class="grow">
          <div class="eyebrow">Profile</div>
          <h1 style="font-size:36px;margin-top:4px">${U.esc(s.profile.name || 'Friend')}</h1>
          <p class="sub">Level ${lv.level} · ${lv.title} · ${s.profile.xp.toLocaleString()} XP</p>
        </div>
      </div>
    </header>

    <section class="sec">
      <div class="stats">
        <div class="stat" style="--c:var(--orange)"><div class="k">Workouts</div><div class="v">${t.workouts}</div></div>
        <div class="stat" style="--c:var(--mustard)"><div class="k">Total reps</div><div class="v">${t.reps.toLocaleString()}</div></div>
        <div class="stat" style="--c:var(--orange)"><div class="k">Minutes moved</div><div class="v">${t.minutes}</div></div>
        <div class="stat" style="--c:var(--sky)"><div class="k">Nights logged</div><div class="v">${t.nights}</div></div>
        <div class="stat" style="--c:var(--olive)"><div class="k">Wholesome meals</div><div class="v">${t.wholesome}</div></div>
        <div class="stat" style="--c:var(--rose)"><div class="k">Dry days</div><div class="v">${t.dry}</div></div>
        <div class="stat" style="--c:var(--teal)"><div class="k">Cravings surfed</div><div class="v">${t.urges}</div></div>
        <div class="stat" style="--c:var(--mustard)"><div class="k">Best streak</div><div class="v">${q.bestXpStreak()}<small>days</small></div></div>
      </div>
    </section>

    <section class="sec">
      <div class="sec-head"><h2>Badges</h2><span class="small muted">${unlocked}/${Game.ACH.length}</span></div>
      <div class="badges">${Game.ACH.map(a => `<div class="badge ${s.achievements[a.id] ? '' : 'locked'}">${Art.medal(a.c, I[a.icon])}<div class="n">${a.name}</div><div class="dsc">${a.desc}</div></div>`).join('')}</div>
    </section>

    <section class="sec">
      <div class="sec-head"><h2>Settings</h2></div>
      <div class="card stack">
        <label class="field"><span>Name</span><input class="input" data-setting="name" maxlength="24" value="${U.esc(s.profile.name)}"></label>
        <div><div class="label">Fitness level</div><div class="seg">${Object.entries(LEVELS).map(([k, v]) => `<button class="${st.level === k ? 'on' : ''}" data-act="setLevel" data-v="${k}">${v.name}</button>`).join('')}</div></div>
        <div class="grid2">${num('sleepGoal', 'Sleep goal (hrs)', 5, 11, 0.5)}${num('waterGoal', 'Water (glasses)', 1, 20)}</div>
        <div class="grid2">${num('vegGoal', 'Fruit & veg / day', 1, 12)}${num('drinkLimit', 'Drink limit / week', 0, 60)}</div>
        <div class="grid2">${num('baselineDrinks', 'Drinks / week before', 0, 100)}${num('drinkPrice', 'Avg price / drink', 0, 100, 0.5)}</div>
        <label class="field"><span>Currency</span><select class="input" data-setting="currency">${['USD', 'AUD', 'GBP', 'EUR', 'CAD', 'NZD'].map(c => `<option ${st.currency === c ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
        <div class="row between"><div><div style="font-weight:600">Reminders</div><div class="small muted">${s.settings.remindersOn ? `${Reminders.DEFS.filter(d => Reminders.cfg(d.id).on).length} active · smart skip on` : 'Off'}</div></div>
          <button class="chip ${s.settings.remindersOn ? 'on' : ''}" data-act="reminders">${s.settings.remindersOn ? 'Edit' : 'Set up'}</button></div>
        <div class="row between"><div><div style="font-weight:600">Sounds &amp; beeps</div><div class="small muted">Timer countdowns and celebrations</div></div>
          <button class="chip ${st.sound ? 'on' : ''}" data-act="toggleSound">${st.sound ? 'On' : 'Off'}</button></div>
      </div>
    </section>

    <section class="sec">
      <div class="sec-head"><h2>Your data</h2></div>
      <div class="card">
        <p class="small muted" style="line-height:1.5">Everything lives on this device — no account, no cloud. Back it up now and then, or move it to a new phone.</p>
        <div class="row wrap" style="margin-top:14px;gap:8px">
          <button class="btn sm dark" data-act="export">Export backup</button>
          <label class="btn sm dark" style="cursor:pointer">Import backup<input type="file" accept="application/json" id="import-file" hidden></label>
          <button class="btn sm danger" data-act="resetAll">Reset everything</button>
        </div>
      </div>
      <p class="tiny dim center" style="margin:22px 0 6px">Solstice · in rhythm with your day</p>
    </section>
    </div>`;
  };
  App.views.me.mount = () => {
    document.querySelectorAll('[data-setting]').forEach(inp => inp.onchange = () => {
      const k = inp.dataset.setting, s = S();
      if (k === 'name') s.profile.name = inp.value.trim();
      else if (k === 'currency') s.settings.currency = inp.value;
      else { const v = parseFloat(inp.value); if (!isNaN(v)) s.settings[k] = U.clamp(v, +inp.min, +inp.max); }
      Store.save(); UI.toast('Saved', '#8fc9c0'); App.refresh();
    });
    const f = document.getElementById('import-file');
    if (f) f.onchange = async () => {
      try {
        const data = JSON.parse(await f.files[0].text());
        if (!data || typeof data !== 'object' || !data.profile) throw new Error('bad');
        if (!confirm('Replace all current data with this backup?')) return;
        Store.replace(data); UI.toast('Backup restored', '#8fc9c0'); App.refresh();
      } catch (e) { alert('That file doesn\'t look like a Solstice backup.'); }
    };
  };

  App.act.toggleSound = () => { S().settings.sound = !S().settings.sound; Store.save(); App.refresh(); };
  App.act.export = () => {
    const blob = new Blob([JSON.stringify(S(), null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `solstice-backup-${U.today()}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  App.act.resetAll = () => {
    if (!confirm('Erase all workouts, logs, XP and badges? This cannot be undone.')) return;
    Store.reset(); location.hash = '#/home'; location.reload();
  };
})();
