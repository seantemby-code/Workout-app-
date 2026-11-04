/* Today (daily checklist) + Profile */
(() => {
  const S = () => Store.state, q = Store.q;
  const QUAL = ['', 'Rough', 'Restless', 'Okay', 'Good', 'Great'];
  const initial = () => U.esc((S().profile.name || 'S')[0].toUpperCase());

  /* one checklist row: tappable label (goes to details) + one control on the right */
  const row = (href, badge, title, sub, control) => `<div class="item">
      <a class="row grow" href="${href}" style="min-width:0">${badge}<span class="grow"><span class="t" style="display:block">${title}</span><span class="s" style="display:block">${sub}</span></span></a>
      ${control}</div>`;
  const check = '<span class="check-done" role="img" aria-label="Done">' + I.check + '</span>';
  const stepper = (act, val, label) => `<div class="stepper" role="group" aria-label="${label}"><button data-act="${act}" data-d="-1" aria-label="One less">−</button><b>${val}</b><button data-act="${act}" data-d="1" aria-label="One more">+</button></div>`;

  App.views.home = () => {
    const s = S(), lv = Game.level(), st = q.xpStreak();
    const quests = Game.questsFor(), Q = Object.fromEntries(quests.map(x => [x.id, x]));
    const now = new Date(), h = now.getHours();
    const greet = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
    const dateStr = now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
    const doneCount = quests.filter(x => x.done).length;
    const t = U.today(), w = q.workoutsOn(t), sl = q.sleepOn(t), f = q.fuel(), dr = s.drinks[t];
    const sg = s.settings;
    const wk = q.workoutsInWeek().length, recent = q.sleepRecent(7), avgSleep = U.avg(recent.map(x => x.hours));
    const drinksWk = q.drinksWeek();

    return `
    <header class="page-head">
      <div><div class="date">${U.esc(dateStr)}</div><h1>${greet}${s.profile.name ? `, ${U.esc(s.profile.name)}` : ''}</h1></div>
      <a class="avatar" href="#/me" aria-label="Profile and settings">${initial()}</a>
    </header>

    <div class="card">
      <div class="status">
        <span class="streak">${I.flame} ${st.count ? `${st.count}-day streak` : 'Start a streak today'}</span>
        <span class="lvl">Level ${lv.level} · ${lv.need - lv.into} XP to next</span>
      </div>
      <div class="bar" style="--c:var(--move)"><i style="width:${(lv.pct * 100).toFixed(1)}%"></i></div>
    </div>

    <section class="sec">
      <div class="sec-head"><h2>Today</h2><span class="small muted">${doneCount} of 5 done</span></div>
      <div class="list">
        ${row('#/train', Art.badge(I.dumbbell, 'var(--move)'), 'Workout',
          w.length ? `${Math.max(1, Math.round(U.sum(w.map(x => x.duration)) / 60))} min · ${U.sum(w.map(x => x.sets))} sets` : `${App.ui.minutes}-minute ${FOCUS[App.ui.focus].name.toLowerCase()} workout`,
          Q.workout.done ? check : '<button class="btn sm" data-act="quickStart">Start</button>')}
        ${row('#/sleep', Art.badge(I.sleep, 'var(--sleep)'), 'Sleep',
          sl ? `${U.hm(sl.hours)} · ${QUAL[sl.quality] || ''}` : 'How did you sleep last night?',
          Q.sleep.done ? check : '<button class="btn sm secondary" data-act="logSleep">Log</button>')}
        ${row('#/fuel', Art.badge(I.drop, 'var(--water)'), 'Water', Q.water.done ? `<span class="goal-met">${f.water} glasses · goal met</span>` : `${f.water} of ${sg.waterGoal} glasses`, stepper('water', f.water, 'Glasses of water'))}
        ${row('#/fuel', Art.badge(I.apple, 'var(--food)'), 'Fruit &amp; veg', Q.veg.done ? `<span class="goal-met">${f.veg} servings · goal met</span>` : `${f.veg} of ${sg.vegGoal} servings`, stepper('veg', f.veg, 'Servings of fruit and veg'))}
        ${row('#/sip', Art.badge(I.glassW, 'var(--drink)'), 'Alcohol',
          dr === undefined ? 'Not checked in yet' : dr === 0 ? 'Alcohol-free today' : `${dr} drink${dr > 1 ? 's' : ''} today`,
          dr === undefined ? '<button class="btn sm secondary" data-act="checkIn">Check in</button>' : check)}
      </div>
      <p class="fine" style="margin:10px 4px 0">${doneCount === 5 ? 'All done today. Great work!' : 'Finish all 5 for a 50 XP bonus. Earn 50 XP a day to keep your streak.'}</p>
    </section>

    <section class="sec">
      <div class="sec-head"><h2>This week</h2><a href="#/progress">See progress</a></div>
      <a class="card inline-stats" href="#/progress">
        <div><b>${wk}</b><span>Workouts</span></div>
        <div><b>${recent.length ? U.hm(avgSleep).replace(' ', '') : '–'}</b><span>Avg sleep</span></div>
        <div><b style="${drinksWk > sg.drinkLimit ? 'color:var(--drink)' : ''}">${drinksWk}/${sg.drinkLimit}</b><span>Drinks</span></div>
      </a>
    </section>

    <section class="sec">
      <div class="list">
        <button class="item compact" data-act="urge">${Art.badge(I.wave, 'var(--water)')}<span class="grow"><span class="t" style="display:block">Having a craving?</span><span class="s" style="display:block">Try a 3-minute breathing exercise</span></span>${I.right.replace('<svg', '<svg class="chev"')}</button>
      </div>
    </section>

    ${!sg.remindersOn && !sg.remPromptDismissed ? `<section class="sec">
      <div class="card row">
        <div class="grow"><div class="t" style="font-weight:600">Turn on reminders</div><div class="small muted">A gentle nudge when it's time to log. Skips anything you've already done.</div></div>
        <button class="btn sm" data-act="reminders">Set up</button>
        <button class="icon-btn" data-act="remDismiss" aria-label="Dismiss">${I.close}</button>
      </div></section>` : ''}
    `;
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
      <div class="stat"><div class="k">Workouts</div><div class="v">${t.workouts}</div></div>
      <div class="stat"><div class="k">Nights logged</div><div class="v">${t.nights}</div></div>
      <div class="stat"><div class="k">Healthy meals</div><div class="v">${t.wholesome}</div></div>
      <div class="stat"><div class="k">Alcohol-free days</div><div class="v">${t.dry}</div></div>
    </div>

    <section class="sec">
      <div class="sec-head"><h2>Badges</h2><span class="small muted">${unlocked} of ${Game.ACH.length}</span></div>
      <div class="card"><div class="badges">${Game.ACH.map(a => `<div class="badge ${s.achievements[a.id] ? '' : 'locked'}">${Art.medal(a.c, I[a.icon])}<div class="n">${a.name}</div><div class="dsc">${a.desc}</div></div>`).join('')}</div></div>
    </section>

    <section class="sec">
      <h2 style="margin-bottom:10px">Goals</h2>
      <div class="card stack">
        <label class="field"><span>Name</span><input class="input" data-setting="name" maxlength="24" value="${U.esc(s.profile.name)}"></label>
        <div><div class="label">Fitness level</div><div class="seg">${Object.entries(LEVELS).map(([k, v]) => `<button class="${st.level === k ? 'on' : ''}" data-act="setLevel" data-v="${k}">${v.name}</button>`).join('')}</div></div>
        <div class="grid2">${num('sleepGoal', 'Sleep (hours)', 5, 11, 0.5)}${num('waterGoal', 'Water (glasses)', 1, 20)}</div>
        <div class="grid2">${num('vegGoal', 'Fruit &amp; veg a day', 1, 12)}${num('drinkLimit', 'Drinks a week (max)', 0, 60)}</div>
        <div class="grid2">${num('baselineDrinks', 'Drinks a week before', 0, 100)}${num('drinkPrice', 'Price per drink', 0, 100, 0.5)}</div>
        <label class="field"><span>Currency</span><select class="input" data-setting="currency">${['USD', 'AUD', 'GBP', 'EUR', 'CAD', 'NZD'].map(c => `<option ${st.currency === c ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
      </div>
    </section>

    <section class="sec">
      <h2 style="margin-bottom:10px">Settings</h2>
      <div class="list">
        <button class="item compact" data-act="reminders"><span class="grow"><span class="t" style="display:block">Reminders</span><span class="s" style="display:block">${st.remindersOn ? `${Reminders.DEFS.filter(d => Reminders.cfg(d.id).on).length} on` : 'Off'}</span></span>${I.right.replace('<svg', '<svg class="chev"')}</button>
        <div class="item compact"><span class="grow t">Sounds</span><button class="switch ${st.sound ? 'on' : ''}" data-act="toggleSound" role="switch" aria-checked="${!!st.sound}" aria-label="Sounds"></button></div>
      </div>
    </section>

    <section class="sec">
      <h2 style="margin-bottom:10px">Your data</h2>
      <div class="card">
        <p class="small muted">Everything is stored on this phone only. Export a backup now and then, or to move to a new phone.</p>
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
      else { const v = parseFloat(inp.value); if (!isNaN(v)) s.settings[k] = U.clamp(v, +inp.min, +inp.max); }
      Store.save(); UI.toast('Saved'); App.refresh();
    });
    const f = document.getElementById('import-file');
    if (f) f.onchange = async () => {
      try {
        const data = JSON.parse(await f.files[0].text());
        if (!data || typeof data !== 'object' || !data.profile) throw new Error('bad');
        if (!confirm('Replace all current data with this backup?')) return;
        Store.replace(data); UI.toast('Backup restored'); App.refresh();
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
    if (!confirm('Erase all workouts, logs, points and badges? This can\'t be undone.')) return;
    Store.reset(); location.hash = '#/home'; location.reload();
  };
})();
