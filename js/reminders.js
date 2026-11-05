/* Reminders: smart nudges, system notifications, background checks, calendar export */
const Reminders = (() => {
  const S = () => Store.state, q = Store.q;
  const ALL = [0, 1, 2, 3, 4, 5, 6], MWF = [1, 3, 5];
  const DAY_LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const ORDER = [1, 2, 3, 4, 5, 6, 0]; // show Monday first
  const WINDOW = 180; // minutes after the set time a missed reminder may still fire

  const DEFS = [
    { id: 'sleep', title: 'Morning check-in', icon: 'moonFill', c: 'var(--sky)', time: '07:30', days: ALL, url: '#/sleep',
      generic: 'How did you sleep? Log last night for +15 XP.',
      body: () => 'How did you sleep? Log last night for +15 XP.', done: () => !!q.sleepOn(U.today()) },
    { id: 'water', title: 'Hydration check', icon: 'dropFill', c: 'var(--teal)', time: '11:00', days: ALL, url: '#/fuel', off: true,
      generic: 'Time for a glass of water. Every glass earns XP.',
      body: () => `You're on ${q.fuel().water}/${S().settings.waterGoal} glasses. Top up?`, done: () => q.fuel().water >= S().settings.waterGoal },
    { id: 'water2', title: 'Afternoon top-up', icon: 'dropFill', c: 'var(--teal)', time: '15:30', days: ALL, url: '#/fuel', off: true,
      generic: 'Afternoon slump? Probably thirst. Grab a glass.',
      body: () => `Afternoon slump? Probably thirst. ${q.fuel().water}/${S().settings.waterGoal} so far.`, done: () => q.fuel().water >= S().settings.waterGoal },
    { id: 'workout', title: 'Time to move', icon: 'play', c: 'var(--orange)', time: '18:00', days: MWF, url: '#/move',
      generic: 'A walk counts. 10 minutes keeps your week on track.',
      body: () => { const mw = q.moveWeek(); return `${mw.minutes} of ${mw.goal} active minutes this week. A 10-minute walk counts.`; }, done: () => q.moveDone() },
    { id: 'streak', title: 'Keep your streak going', icon: 'flame', c: 'var(--mustard)', time: '19:30', days: ALL, url: '#/home',
      generic: 'Earn 50 XP today to keep your hot streak alive.',
      body: () => { const n = q.xpStreak().count, need = Math.max(0, 50 - (S().xpLog[U.today()] || 0)); return `${need} XP keeps your ${n}-day streak alive. One quick win?`; },
      done: () => { const st = q.xpStreak(); return st.todayDone || st.count === 0 || (!st.atRisk && !st.restThisWeek); } }, // only nudge when the rest day is used up
    { id: 'meals', title: 'Log today\'s meals', icon: 'leafFill', c: 'var(--olive)', time: '20:00', days: ALL, url: '#/fuel',
      generic: 'Two taps per meal. Wholesome ones earn +10 XP.',
      body: () => 'Two taps per meal. Wholesome ones earn +10 XP.', done: () => q.fuel().meals.length >= 2 },
    { id: 'plan', title: 'Your evening plan', icon: 'glass', c: 'var(--rose)', time: '17:30', days: ALL, url: '#/sip',
      generic: 'Evenings are when the habit kicks in. Have your plan ready.',
      body: () => { const p = S().plans[0]; return q.plannedDry() ? 'Today is a planned alcohol-free day. You\'ve got this.' : p ? `If ${p.when}, then I'll ${p.then}.` : 'Evenings are when the habit kicks in. Have your plan ready.'; },
      done: () => S().drinks[U.today()] !== undefined || (!S().plans.length && !q.plannedDry()) },
    { id: 'sip', title: 'Evening check-in', icon: 'glass', c: 'var(--rose)', time: '21:00', days: ALL, url: '#/sip',
      generic: 'How\'s tonight going? An honest check-in earns XP.',
      body: () => q.dryStreak() > 0 ? `${q.dryStreak()}-day alcohol-free streak. Keep it rolling tonight?` : 'How\'s tonight going? An honest check-in earns XP.',
      done: () => S().drinks[U.today()] !== undefined },
    { id: 'review', title: 'Your week in review', icon: 'bell', c: 'var(--mustard)', time: '18:00', days: [0], url: '#/review',
      generic: 'Two minutes: see your wins and plan next week. +30 XP.',
      body: () => 'Two minutes: see your wins and plan next week. +30 XP.', done: () => !!S().reviews[App.reviewWeek()] },
    { id: 'winddown', title: 'Wind-down time', icon: 'sleep', c: 'var(--navy)', time: '22:00', days: ALL, url: '#/sleep',
      generic: 'Lights low, phone down. Your best sleep starts now.',
      body: () => `Lights low, phone down. Your alarm is set for ${S().settings.wakeTarget}, right?`, done: () => false }
  ];

  const supported = () => 'Notification' in window;
  const perm = () => supported() ? Notification.permission : 'unsupported';
  const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent);
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const log = () => S().reminderLog || (S().reminderLog = {});

  function cfg(id) {
    const all = S().settings.reminders || (S().settings.reminders = {});
    if (!all[id]) { const d = DEFS.find(x => x.id === id); all[id] = { on: !d.off, time: d.time, days: [...d.days] }; }
    return all[id];
  }

  /* ---------- delivery ---------- */
  async function systemNotify(title, body, url, tag) {
    const opts = { body, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag, data: { url }, renotify: true };
    try {
      const reg = 'serviceWorker' in navigator && await navigator.serviceWorker.getRegistration();
      if (reg) return reg.showNotification(title, opts);
      new Notification(title, opts);
    } catch (e) { /* some browsers only allow SW notifications */ }
  }
  function nudge(def, body) {
    const el = document.createElement('button');
    el.className = 'nudge';
    el.innerHTML = `<span class="qicon" style="--c:${def.c}">${I[def.icon]}</span><span class="grow"><b>${def.title}</b><span>${U.esc(body)}</span></span>`;
    el.onclick = () => { el.remove(); App.go(def.url.replace('#/', '')); };
    document.getElementById('toasts').appendChild(el);
    if (S().settings.sound) { U.beep(784, .1); setTimeout(() => U.beep(1046, .14), 120); }
    U.buzz([40, 60, 40]);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 320); }, 9000);
  }
  function deliver(def, body) {
    if (document.visibilityState === 'visible' || perm() !== 'granted') nudge(def, body);
    else systemNotify(def.title, body, def.url, 'hifi-' + def.id);
  }

  /* ---------- scheduler (runs while the app is open or backgrounded) ---------- */
  let checking = false;
  async function check() {
    if (checking || !S().settings.remindersOn || !S().profile.onboarded) return;
    checking = true;
    try {
      await mergeSwLog();
      const now = new Date(), today = U.today(), mins = now.getHours() * 60 + now.getMinutes();
      let changed = false;
      for (const d of DEFS) {
        const c = cfg(d.id);
        if (!c.on || !c.days.includes(now.getDay())) continue;
        const t = U.toMin(c.time);
        if (mins < t || mins > t + WINDOW || log()[d.id] === today) continue;
        log()[d.id] = today; changed = true;
        if (!d.done()) deliver(d, d.body()); // smart skip: already done today → stay quiet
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
        list: DEFS.map(d => { const c = cfg(d.id); return { id: d.id, title: d.title, body: d.body(), generic: d.generic, url: d.url, on: c.on, time: c.time, days: c.days, doneToday: d.done() }; })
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
      n++;
      L.push('BEGIN:VEVENT', `UID:hifi-${d.id}-${start}@hifi.local`, `DTSTAMP:${stamp}`, `DTSTART:${start}T${c.time.replace(':', '')}00`, 'DURATION:PT10M',
        `RRULE:FREQ=WEEKLY;BYDAY=${c.days.map(i => BY[i]).join(',')}`, `SUMMARY:${esc('Solstice · ' + d.title)}`, `DESCRIPTION:${esc(d.generic)}`, 'TRANSP:TRANSPARENT',
        'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(d.title)}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT');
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
              <input class="input rem-time" type="time" data-id="${d.id}" value="${c.time}" aria-label="${d.title} time">
              <div class="daypick" style="--c:${d.c}">${ORDER.map(i => `<button class="${c.days.includes(i) ? 'on' : ''}" data-act="remDay" data-id="${d.id}" data-d="${i}" aria-label="${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][i]}">${DAY_LETTERS[i]}</button>`).join('')}</div>
            </div></div>`;
        }).join('')}
      </div>
      <div class="card flat" style="margin-top:14px">
        <div style="font-weight:600">Smart skip</div>
        <p class="small muted" style="margin-top:4px;line-height:1.5">Already logged your sleep or finished your water? That reminder stays quiet. Solstice checks while it's open or in the background. Installed on Android, Chrome may also check about once an hour when it's closed.</p>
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
    DEFS.forEach(d => { if (U.toMin(cfg(d.id).time) < mins - 1) log()[d.id] = U.today(); });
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
    if (perm() === 'granted') { await systemNotify('Solstice is in rhythm ✦', 'Reminders will look like this.', '#/home', 'hifi-test'); UI.toast('Test notification sent', '#8fc9c0'); }
    else nudge(d, 'This is how in-app reminders look. Tap to jump straight in.');
  };
  App.act.remIcs = () => ics();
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
