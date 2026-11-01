/* Home + Profile views */
(() => {
  const S = () => Store.state, q = Store.q;

  App.views.home = () => {
    const s = S(), lv = Game.level(), streak = q.xpStreak();
    const [g1, g2] = U.greeting();
    const quests = Game.questsFor();
    const doneQ = quests.filter(x => x.done).length;
    const mixes = Train.dailyMixes();
    const quick = mixes.find(m => m.name === 'Quick 10');
    const wk = q.workoutsInWeek().length;
    const sl = q.sleepRecent(7), avgSleep = U.avg(sl.map(x => x.hours));
    const drinks = q.drinksWeek(), lim = s.settings.drinkLimit;
    const fuel = q.fuelScore();
    const todayDrinks = s.drinks[U.today()];
    const recentAch = Object.entries(s.achievements).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([id]) => Game.ACH.find(a => a.id === id)).filter(Boolean);
    const tile = (label, icon, c, act, extra = '') => `<button class="qtile" ${act} ${extra}><span class="qart" style="--c:${c};color:#1b140b">${icon}</span><span>${label}</span></button>`;

    return `
    <header class="hero" style="--hue:var(--teal)">
      <div class="hero-top">
        <h1>${g1} <em>${g2}</em>${s.profile.name ? `,<br>${U.esc(s.profile.name)}` : ''}</h1>
        <div class="hero-actions">
          <button class="icon-btn" data-act="reminders" aria-label="Reminders">${I.bell}${s.settings.remindersOn ? '' : '<span class="pip"></span>'}</button>
          <a class="avatar" href="#/me" aria-label="Profile">${U.esc((s.profile.name || 'H')[0].toUpperCase())}</a>
        </div>
      </div>
      <a class="level-card" href="#/me">
        ${Art.vinyl(lv.pct, lv.level)}
        <div class="grow">
          <div class="eyebrow">Level ${lv.level}</div>
          <div class="lv-title">${lv.title.split(' ').map((w, i, a) => i === a.length - 1 && a.length > 1 ? `<em class="serif">${w}</em>` : w).join(' ')}</div>
          <div class="bar" style="margin:8px 0 6px"><i style="width:${(lv.pct * 100).toFixed(1)}%"></i></div>
          <div class="row between small"><span class="muted">${lv.need - lv.into} XP to level ${lv.level + 1}</span>
            <span class="streak" title="Days in a row earning 50+ XP">${I.flame} ${streak.count + (streak.todayDone ? 0 : 0)} day${streak.count === 1 ? '' : 's'}</span></div>
        </div>
      </a>
    </header>

    <section class="sec" style="padding-top:8px">
      <div class="quick-grid">
        ${quick ? tile('Quick 10 workout', I.play, 'var(--orange)', `data-act="play" data-id="${quick.id}"`) : ''}
        ${tile('Log last night', I.moonFill, 'var(--sky)', 'data-act="go" data-to="sleep"')}
        ${tile(`Water · ${q.fuel().water}/${s.settings.waterGoal}`, I.dropFill, 'var(--teal)', 'data-act="water" data-d="1"')}
        ${tile('Log a meal', I.leafFill, 'var(--olive)', 'data-act="go" data-to="fuel"')}
        ${todayDrinks === 0 ? tile('Alcohol-free today ✓', I.star, 'var(--mustard)', 'data-act="go" data-to="sip"') : tile('Alcohol-free today', I.glass, 'var(--rose)', 'data-act="dry" data-day="today"')}
        ${tile('Ride out a craving', I.wave, 'var(--plum)', 'data-act="urge"')}
      </div>
    </section>

    ${!s.settings.remindersOn && !s.settings.remPromptDismissed ? `<section class="sec">
      <div class="card row" style="background:linear-gradient(135deg,color-mix(in srgb,var(--mustard) 28%,var(--card)),var(--card));align-items:center">
        <span class="glyph" style="--c:var(--mustard);color:#1b140b;border-radius:50%">${I.bell}</span>
        <div class="grow"><div style="font-weight:700">Never miss a beat</div><div class="small muted">Smart reminders for workouts, water, sleep &amp; check-ins. +10 XP.</div></div>
        <div class="row" style="gap:2px"><button class="btn sm" data-act="reminders">Set up</button><button class="icon-btn" data-act="remDismiss" aria-label="Dismiss">${I.close}</button></div>
      </div></section>` : ''}

    <section class="sec">
      <div class="sec-head"><h2>Today's <em>quests</em></h2><span class="small muted">${doneQ}/${quests.length} complete</span></div>
      ${quests.map(x => `<div class="quest ${x.done ? 'done' : ''}" style="--c:${x.c}">
        <div class="qicon" style="color:#1b140b">${x.done ? I.check : I[x.icon]}</div>
        <div class="grow"><div style="font-weight:600;font-size:14.5px">${x.label}</div>
          ${x.goal > 1 ? `<div class="bar" style="margin-top:7px;--c:${x.c}"><i style="width:${(x.cur / x.goal * 100).toFixed(0)}%"></i></div>` : ''}
        </div>
        <div class="xp">${x.done ? 'DONE' : `+${x.xp} XP`}</div></div>`).join('')}
      <p class="tiny dim" style="margin-top:10px">Finish all five for a +50 XP perfect-day bonus. Earn 50+ XP a day to keep your streak alive.</p>
    </section>

    <section class="sec">
      <div class="sec-head"><h2>Made for you</h2><a href="#/train">Show all</a></div>
      <div class="shelf">${mixes.slice(0, 4).map(Train.albumCard).join('')}</div>
    </section>

    <section class="sec">
      <div class="sec-head"><h2>Your week</h2></div>
      <div class="stats">
        <a class="stat" href="#/train" style="--c:var(--orange)"><div class="k">Workouts</div><div class="v">${wk}<small>/ 3</small></div><div class="bar" style="--c:var(--orange)"><i style="width:${Math.min(wk / 3, 1) * 100}%"></i></div></a>
        <a class="stat" href="#/sleep" style="--c:var(--sky)"><div class="k">Avg sleep</div><div class="v">${sl.length ? U.hm(avgSleep) : '—'}</div><div class="bar" style="--c:var(--sky)"><i style="width:${Math.min(avgSleep / s.settings.sleepGoal, 1) * 100}%"></i></div></a>
        <a class="stat" href="#/fuel" style="--c:var(--olive)"><div class="k">Fuel today</div><div class="v">${fuel}<small>/100</small></div><div class="bar" style="--c:var(--olive)"><i style="width:${fuel}%"></i></div></a>
        <a class="stat" href="#/sip" style="--c:var(--rose)"><div class="k">Drinks</div><div class="v">${drinks}<small>/ ${lim}</small></div><div class="bar" style="--c:${drinks > lim ? 'var(--rose)' : 'var(--teal)'}"><i style="width:${lim ? Math.min(drinks / lim, 1) * 100 : drinks ? 100 : 0}%"></i></div></a>
      </div>
    </section>

    ${recentAch.length ? `<section class="sec"><div class="sec-head"><h2>Recently unlocked</h2><a href="#/me">All badges</a></div>
      <div class="badges">${recentAch.map(a => `<div class="badge">${Art.medal(a.c, I[a.icon])}<div class="n">${a.name}</div></div>`).join('')}</div></section>` : ''}
    `;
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
      <p class="tiny dim center" style="margin:22px 0 6px">Hi-Fi · made with love and good posture</p>
    </section>
    </div>`;
  };
  App.views.me.mount = () => {
    document.querySelectorAll('[data-setting]').forEach(inp => inp.onchange = () => {
      const k = inp.dataset.setting, s = S();
      if (k === 'name') s.profile.name = inp.value.trim();
      else if (k === 'currency') s.settings.currency = inp.value;
      else { const v = parseFloat(inp.value); if (!isNaN(v)) s.settings[k] = U.clamp(v, +inp.min, +inp.max); }
      Store.save(); UI.toast('Saved', '#2f9a8f'); App.refresh();
    });
    const f = document.getElementById('import-file');
    if (f) f.onchange = async () => {
      try {
        const data = JSON.parse(await f.files[0].text());
        if (!data || typeof data !== 'object' || !data.profile) throw new Error('bad');
        if (!confirm('Replace all current data with this backup?')) return;
        Store.replace(data); UI.toast('Backup restored', '#2f9a8f'); App.refresh();
      } catch (e) { alert('That file doesn\'t look like a Hi-Fi backup.'); }
    };
  };

  App.act.toggleSound = () => { S().settings.sound = !S().settings.sound; Store.save(); App.refresh(); };
  App.act.export = () => {
    const blob = new Blob([JSON.stringify(S(), null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `hifi-backup-${U.today()}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  App.act.resetAll = () => {
    if (!confirm('Erase all workouts, logs, XP and badges? This cannot be undone.')) return;
    Store.reset(); location.hash = '#/home'; location.reload();
  };
})();
