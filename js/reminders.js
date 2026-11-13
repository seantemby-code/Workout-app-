/* Reminders: smart nudges, system notifications, background checks, calendar export */
const Reminders = (() => {
  const S = () => Store.state, q = Store.q;
  const ALL = [0, 1, 2, 3, 4, 5, 6], MWF = [1, 3, 5];
  const DAY_LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const ORDER = [1, 2, 3, 4, 5, 6, 0]; // show Monday first
  const WINDOW = 180; // minutes after the set time a missed reminder may still fire

  const nowHM = () => { const d = new Date(); return `${U.z(d.getHours())}:${U.z(d.getMinutes())}`; };
  const DEFS = [
    { id: 'sleep', title: 'Log your sleep', icon: 'moonFill', c: 'var(--sky)', time: '07:30', days: ALL, url: '#/sleep',
      generic: 'Good morning. Tap to log how you slept last night.',
      body: () => 'Good morning. Tap to log how you slept last night.', done: () => !!q.sleepOn(U.today()) },
    { id: 'lunch', title: 'Lunch check', icon: 'leafFill', c: 'var(--food)', time: '12:30', days: ALL, url: '#/fuel',
      generic: 'It\'s lunchtime. Log any fruit and veg you\'ve eaten.',
      body: () => `It's lunchtime. Log any fruit and veg you've eaten. You're on ${q.fuel().veg} of ${S().settings.vegGoal}.`, done: () => q.fuel().veg >= S().settings.vegGoal },
    { id: 'workout', title: 'Time to move', icon: 'play', c: 'var(--orange)', time: '18:00', days: MWF, url: '#/move',
      generic: 'A walk counts. 10 minutes keeps your week on track.',
      body: () => { const mw = q.moveWeek(); return `${mw.minutes} of ${mw.goal} active minutes this week. A 10-minute walk counts.`; }, done: () => q.moveDone() },
    { id: 'streak', title: 'Keep your streak going', icon: 'flame', c: 'var(--mustard)', time: '19:30', days: ALL, url: '#/home',
      generic: 'Earn 50 XP today to keep your streak.',
      body: () => { const n = q.xpStreak().count, xp = S().xpLog[U.today()] || 0; return `You've earned ${xp} of 50 XP today. ${Math.max(0, 50 - xp)} more keeps your ${n}-day streak.`; },
      done: () => { const st = q.xpStreak(); return st.todayDone || st.count === 0 || (!st.atRisk && !st.restThisWeek); } }, // only nudge when the rest day is used up
    { id: 'dinner', title: 'Dinner check', icon: 'leafFill', c: 'var(--food)', time: '18:30', days: ALL, url: '#/fuel',
      generic: 'It\'s dinnertime. Log any fruit and veg you\'ve eaten.',
      body: () => { const n = Math.max(0, S().settings.vegGoal - q.fuel().veg); return `It's dinnertime. You need ${n} more serving${n === 1 ? '' : 's'} of fruit and veg today.`; }, done: () => q.fuel().veg >= S().settings.vegGoal },
    { id: 'plan', title: 'Your evening plan', icon: 'glass', c: 'var(--rose)', time: '17:30', days: ALL, url: '#/sip',
      generic: 'Evenings are when you usually drink. Here is your plan.',
      body: () => { const p = S().plans[0]; return q.plannedDry() ? 'Today is a planned alcohol-free day.' : p ? `Your plan: if ${p.when}, then I'll ${p.then}.` : 'Evenings are when you usually drink. Here is your plan.'; },
      done: () => S().drinks[U.today()] !== undefined || (!S().plans.length && !q.plannedDry()) },
    { id: 'wayhome', title: 'Heading home?', icon: 'train', c: 'var(--move)', time: '17:00', days: [1, 2, 3, 4, 5], url: '#/wayhome',
      generic: 'Before you leave: eat something, check your route and pick tonight\'s plan.',
      body: () => 'Before you leave: eat something, check your route and pick tonight\'s plan.', done: () => !!(App.wayHome && App.wayHome.doneToday()) },
    { id: 'reset', title: 'Evening reset', icon: 'wave', c: 'var(--water)', time: '19:00', days: ALL, url: '#/reset',
      generic: 'This is usually when you\'d have a drink. Try a 10-minute evening reset instead.',
      body: () => 'This is usually when you\'d have a drink. Try a 10-minute evening reset instead.',
      done: () => S().drinks[U.today()] !== undefined || (S().resets || []).some(x => x.date === U.today() && x.kind.indexOf('overload') !== 0) },
    { id: 'sip', title: 'Evening check-in', icon: 'glass', c: 'var(--rose)', time: '21:00', days: ALL, url: '#/sip',
      generic: 'Tap to log today: alcohol-free, or how many drinks.',
      body: () => q.dryStreak() > 0 ? `You have ${q.dryStreak()} alcohol-free days in a row. Tap to log today.` : 'Tap to log today: alcohol-free, or how many drinks.',
      done: () => S().drinks[U.today()] !== undefined },
    { id: 'review', title: 'Your week in review', icon: 'bell', c: 'var(--mustard)', time: '18:00', days: [0], url: '#/review',
      generic: 'Two minutes: see your wins and plan next week. +30 XP.',
      body: () => 'Two minutes: see your wins and plan next week. +30 XP.', done: () => !!S().reviews[App.reviewWeek()] },
    { id: 'winddown', title: 'Wind-down time', icon: 'sleep', c: 'var(--navy)', time: '22:00', days: ALL, url: '#/sleep',
      generic: 'Start getting ready for bed. Dim the lights and put your phone away.',
      body: () => `Start getting ready for bed. Dim the lights and put your phone away. Your wake-up time is ${S().settings.wakeTarget}.`, done: () => false }
  ];

  /* each reminder fires at one time, or at several fixed slots */
  const occurrences = d => d.slots ? d.slots.map(t => ({ key: `${d.id}@${t}`, time: t })) : [{ key: d.id, time: cfg(d.id).time }];
  const supported = () => 'Notification' in window;
  const perm = () => supported() ? Notification.permission : 'unsupported';
  const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent);
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const log = () => S().reminderLog || (S().reminderLog = {});

  function cfg(id) {
    const all = S().settings.reminders || (S().settings.reminders = {});
    if (!all[id]) { const d = DEFS.find(x => x.id === id); all[id] = { on: !d.off, time: d.time || (d.slots && d.slots[0]), days: [...d.days] }; }
    return all[id];
  }

  /* discreet mode: nothing about drinking or health on the lock screen */
  const DISCREET = { title: 'Solstice', body: 'You have a reminder. Tap to open.' };
  const discreet = () => !!S().settings.discreet;
  /* on a minimum day only the two things that count get a nudge */
  const QUIET_ON_MIN = ['sleep', 'lunch', 'dinner', 'workout'];
  const isDone = d => (q.minDay() && QUIET_ON_MIN.includes(d.id)) || d.done();

  /* ---------- delivery ---------- */
  async function systemNotify(title, body, url, tag, action) {
    const opts = { body, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag, data: { url, action }, renotify: true };
    if (action === 'water') opts.actions = [{ action: 'water', title: 'I drank a glass' }];
    try {
      const reg = 'serviceWorker' in navigator && await navigator.serviceWorker.getRegistration();
      if (reg) return reg.showNotification(title, opts);
      new Notification(title, opts);
    } catch (e) { /* some browsers only allow SW notifications */ }
  }
  function nudge(def, body) {
    const el = document.createElement('div');
    el.className = 'nudge';
    el.setAttribute('role', 'status');
    el.innerHTML = `<button class="nudge-main"><span class="qicon" style="--c:${def.c}">${I[def.icon]}</span><span class="grow"><b>${def.title}</b><span>${U.esc(body)}</span></span></button>${def.action === 'water' ? '<button class="btn sm">I drank one</button>' : ''}`;
    el.querySelector('.nudge-main').onclick = () => { el.remove(); App.go(def.url.replace('#/', '')); };
    const quick = el.querySelector('.btn');
    if (quick) quick.onclick = () => { el.remove(); App.act.water({ dataset: { d: '1' } }); };
    document.getElementById('toasts').appendChild(el);
    if (S().settings.sound) { U.beep(784, .1); setTimeout(() => U.beep(1046, .14), 120); }
    U.buzz([40, 60, 40]);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 320); }, 9000);
  }
  function deliver(def, body) {
    if (document.visibilityState === 'visible' || perm() !== 'granted') nudge(def, body);
    else if (discreet()) systemNotify(DISCREET.title, DISCREET.body, def.url, 'hifi-' + def.id);
    else systemNotify(def.title, body, def.url, 'hifi-' + def.id, def.action);
  }

  /* ---------- scheduler (runs while the app is open or backgrounded) ---------- */
  let checking = false;
  async function check() {
    if (checking || !S().settings.remindersOn || !S().profile.onboarded) return;
    // don't interrupt: wait while a sheet, the workout player or another reminder is showing
    const busy = document.querySelector('#sheet-root .sheet') || !document.getElementById('player').hidden || document.querySelector('.nudge');
    if (busy && document.visibilityState === 'visible') return;
    checking = true;
    try {
      await mergeSwLog();
      const now = new Date(), today = U.today(), mins = now.getHours() * 60 + now.getMinutes();
      let changed = false, sent = false;
      for (const d of DEFS) {
        const c = cfg(d.id);
        if (!c.on || !c.days.includes(now.getDay())) continue;
        for (const o of occurrences(d)) {
          const t = U.toMin(o.time);
          if (mins < t || mins > t + (d.window || WINDOW) || log()[o.key] === today) continue;
          log()[o.key] = today; changed = true;
          if (!isDone(d)) { deliver(d, d.body()); sent = true; break; } // smart skip: already done today → stay quiet
        }
        if (sent) break; // one reminder at a time; the next waits for the following check
      }
      if (changed) { Store.save(); sync(); }
    } finally { checking = false; }
  }

  /* ---------- mirror for the service worker (Cache Storage is shared with it) ---------- */
  const META = 'hifi-meta', KEY = './__reminders.json';
  async function readMirror() {
    try { const r = await (await caches.open(META)).match(KEY); return r ? await r.json() : null; } catch (e) { return null; }
  }
  async function mergeSwLog() {
    const m = await readMirror();
    if (!m || !m.swFired) return;
    Object.entries(m.swFired).forEach(([k, v]) => { if (v > (log()[k] || '')) log()[k] = v; });
  }
  async function sync() {
    if (!('caches' in window)) return;
    try {
      const prev = await readMirror();
      const data = {
        on: !!S().settings.remindersOn, today: U.today(), window: WINDOW, fired: { ...log() }, swFired: (prev && prev.swFired) || {},
        list: DEFS.flatMap(d => { const hide = discreet(), c = cfg(d.id), body = hide ? DISCREET.body : d.body(), done = isDone(d); return occurrences(d).map(o => ({ id: o.key, title: hide ? DISCREET.title : d.title, body, generic: hide ? DISCREET.body : d.generic, url: d.url, action: d.action, window: d.window, on: c.on, time: o.time, days: c.days, doneToday: done })); })
      };
      await (await caches.open(META)).put(KEY, new Response(JSON.stringify(data), { headers: { 'content-type': 'application/json' } }));
    } catch (e) { }
  }
  async function registerPeriodic() {
    try {
      if (!location.protocol.startsWith('http') || !('serviceWorker' in navigator)) return false;
      const reg = await navigator.serviceWorker.ready;
      if (!('periodicSync' in reg)) return false;
      const st = await navigator.permissions.query({ name: 'periodic-background-sync' });
      if (st.state !== 'granted') return false;
      await reg.periodicSync.register('hifi-reminders', { minInterval: 60 * 60 * 1000 });
      return true;
    } catch (e) { return false; }
  }

  /* ---------- calendar export ---------- */
  function ics() {
    const BY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
    const esc = s => String(s).replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\n/g, '\\n');
    const start = U.today().replace(/-/g, '');
    const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Solstice//Reminders//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Solstice'];
    let n = 0;
    DEFS.forEach(d => {
      const c = cfg(d.id);
      if (!c.on || !c.days.length) return;
      occurrences(d).forEach(o => {
      n++;
      L.push('BEGIN:VEVENT', `UID:hifi-${o.key.replace('@', '-').replace(':', '')}-${start}@hifi.local`, `DTSTAMP:${stamp}`, `DTSTART:${start}T${o.time.replace(':', '')}00`, 'DURATION:PT10M',
        `RRULE:FREQ=WEEKLY;BYDAY=${c.days.map(i => BY[i]).join(',')}`, `SUMMARY:${esc(discreet() ? 'Solstice reminder' : 'Solstice · ' + d.title)}`, `DESCRIPTION:${esc(discreet() ? DISCREET.body : d.generic)}`, 'TRANSP:TRANSPARENT',
        'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(discreet() ? 'Solstice reminder' : d.title)}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT');
      });
    });
    L.push('END:VCALENDAR');
    if (!n) return UI.toast('Turn on at least one reminder first', '#e39aa8');
    const blob = new Blob([L.join('\r\n') + '\r\n'], { type: 'text/calendar' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'solstice-reminders.ics'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    UI.toast(`${n} reminders exported — open the file to add them`, '#8fc9c0');
  }

  /* ---------- settings sheet ---------- */
  function statusLine() {
    const p = perm();
    if (isIOS() && !standalone() && p !== 'granted') return { c: 'var(--mustard)', t: 'On iPhone, add Solstice to your Home Screen (Share → Add to Home Screen) and open it from there to allow notifications. Calendar reminders work right away.' };
    if (p === 'granted') return { c: 'var(--teal)', t: 'System notifications are on. You\'ll get a banner even when Solstice is in the background.' };
    if (p === 'denied') return { c: 'var(--rose)', t: 'Notifications are blocked in your browser settings. You\'ll still get in-app nudges, or add reminders to your calendar.' };
    if (p === 'unsupported') return { c: 'var(--mustard)', t: 'This browser can\'t show system notifications. You\'ll get in-app nudges, and calendar reminders work everywhere.' };
    return { c: 'var(--muted)', t: 'Turn on reminders and allow notifications when your browser asks.' };
  }
  function renderSheet() {
    const on = !!S().settings.remindersOn, st = statusLine();
    const html = `<div class="row" style="align-items:flex-start"><div class="grow"><div class="eyebrow">Stay in rhythm</div><h2 style="margin-top:4px">Reminders</h2></div>
        <button class="switch ${on ? 'on' : ''}" data-act="remMaster" role="switch" aria-checked="${on}" aria-label="All reminders"></button></div>
      <p class="small" style="color:${st.c};margin-top:8px;line-height:1.5">${st.t}</p>
      <div class="stack" style="margin-top:14px;${on ? '' : 'opacity:.5;pointer-events:none'}">
        ${DEFS.map(d => {
          const c = cfg(d.id);
          return `<div class="rem ${c.on ? '' : 'off'}">
            <div class="row"><span class="qicon" style="--c:${d.c}">${I[d.icon]}</span>
              <div class="grow"><div style="font-weight:600">${d.title}</div><div class="small muted" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${U.esc(d.generic)}</div></div>
              <button class="switch sm ${c.on ? 'on' : ''}" data-act="remToggle" data-id="${d.id}" role="switch" aria-checked="${c.on}" aria-label="${d.title}"></button></div>
            <div class="row" style="margin-top:10px;padding-left:52px;gap:10px;flex-wrap:wrap">
              ${d.slots ? `<span class="small muted" style="min-height:40px;display:flex;align-items:center">Every 2 hours, ${d.slots[0]} to ${d.slots[d.slots.length - 1]}</span>` : `<input class="input rem-time" type="time" data-id="${d.id}" value="${c.time}" aria-label="${d.title} time">`}
              <div class="daypick" style="--c:${d.c}">${ORDER.map(i => `<button class="${c.days.includes(i) ? 'on' : ''}" data-act="remDay" data-id="${d.id}" data-d="${i}" aria-label="${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][i]}">${DAY_LETTERS[i]}</button>`).join('')}</div>
            </div></div>`;
        }).join('')}
      </div>
      <div class="card flat row" style="margin-top:14px">
        <div class="grow"><div style="font-weight:600">Discreet notifications</div>
        <p class="small muted" style="margin-top:4px;line-height:1.5">Notifications and calendar entries only say "Solstice: you have a reminder", so nothing about drinking shows on your lock screen. Banners inside the app stay detailed.</p></div>
        <button class="switch ${S().settings.discreet ? 'on' : ''}" data-act="remDiscreet" role="switch" aria-checked="${!!S().settings.discreet}" aria-label="Discreet notifications"></button>
      </div>
      <div class="card flat" style="margin-top:14px">
        <div style="font-weight:600">Smart skip</div>
        <p class="small muted" style="margin-top:4px;line-height:1.5">If you've already done something, its reminder stays quiet. Solstice checks while it's open or in the background. Installed on Android, Chrome may also check about once an hour when it's closed.</p>
      </div>
      <div class="row wrap" style="margin-top:14px;gap:8px">
        <button class="btn sm dark" data-act="remTest">Send a test</button>
        <button class="btn sm dark" data-act="remIcs">${I.clock.replace('<svg', '<svg width="16" height="16"')} Add to calendar</button>
      </div>
      <p class="tiny dim" style="margin-top:10px;line-height:1.5">Calendar reminders fire reliably even when Solstice is closed, but they can't skip what you've already done. Re-export after you change times.</p>`;
    const body = document.querySelector('#sheet-root .sheet-body') ? UI.sheetBody() : UI.sheet('');
    const scroll = body.parentElement.scrollTop;
    body.innerHTML = html;
    body.parentElement.scrollTop = scroll;
    body.querySelectorAll('.rem-time').forEach(inp => inp.onchange = () => {
      if (!inp.value) return;
      cfg(inp.dataset.id).time = inp.value;
      delete log()[inp.dataset.id]; // allow it to fire today at the new time
      Store.save(); sync(); UI.toast('Reminder time saved', '#8fc9c0');
    });
  }

  async function enable() {
    if (supported() && Notification.permission === 'default') { try { await Notification.requestPermission(); } catch (e) { } }
    S().settings.remindersOn = true;
    // don't instantly fire everything already past today — start fresh from now
    const now = new Date(), mins = now.getHours() * 60 + now.getMinutes();
    DEFS.forEach(d => occurrences(d).forEach(o => { if (U.toMin(o.time) < mins - 1) log()[o.key] = U.today(); }));
    Store.save();
    registerPeriodic();
    sync();
    Game.award('reminders-on', 10, 'Reminders on', '#f2c38a');
    App.commit();
  }

  App.act.reminders = () => renderSheet();
  App.act.remMaster = async () => {
    if (S().settings.remindersOn) { S().settings.remindersOn = false; Store.save(); sync(); App.refresh(); }
    else await enable();
    renderSheet();
  };
  App.act.remToggle = el => { const c = cfg(el.dataset.id); c.on = !c.on; Store.save(); sync(); renderSheet(); };
  App.act.remDay = el => {
    const c = cfg(el.dataset.id), d = +el.dataset.d;
    c.days = c.days.includes(d) ? c.days.filter(x => x !== d) : [...c.days, d].sort();
    Store.save(); sync(); renderSheet();
  };
  App.act.remTest = async () => {
    if (supported() && Notification.permission === 'default') { try { await Notification.requestPermission(); } catch (e) { } renderSheet(); }
    const d = DEFS.find(x => x.id === 'workout');
    if (perm() === 'granted') { await systemNotify(discreet() ? DISCREET.title : 'Test reminder', discreet() ? DISCREET.body : 'Your reminders will look like this.', '#/home', 'hifi-test'); UI.toast('Test notification sent', '#8fc9c0'); }
    else nudge(d, 'This is how in-app reminders look. Tap to jump straight in.');
  };
  App.act.remIcs = () => ics();
  App.act.remDiscreet = () => { S().settings.discreet = !S().settings.discreet; Store.save(); sync(); renderSheet(); };
  App.act.remDismiss = () => { S().settings.remPromptDismissed = true; Store.save(); App.refresh(); };

  // keep the service-worker mirror fresh after every change
  const commit = App.commit;
  App.commit = () => { commit(); sync(); };

  // notification clicks from the service worker
  if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', e => {
    if (e.data && e.data.type === 'hifi-open' && e.data.hash) location.hash = e.data.hash;
  });

  window.addEventListener('DOMContentLoaded', () => {
    setTimeout(check, 1500);
    setInterval(check, 30 * 1000);
    sync();
    if (S().settings.remindersOn) registerPeriodic();
  });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });

  return { DEFS, check, sync, ics, cfg, perm };
})();
