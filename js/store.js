/* Persistence (localStorage) + data queries */
const Store = (() => {
  const KEY = 'hifi.v1', BAK = KEY + '.bak', BAD = KEY + '.corrupt';
  /* guess the currency from the phone's region instead of assuming USD */
  function localCurrency() {
    try {
      const loc = (navigator.language || '').toUpperCase(), tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      if (/-AU$/.test(loc) || tz.startsWith('Australia/')) return 'AUD';
      if (/-NZ$/.test(loc) || tz === 'Pacific/Auckland') return 'NZD';
      if (/-GB$/.test(loc) || tz === 'Europe/London') return 'GBP';
      if (/-CA$/.test(loc)) return 'CAD';
      if (/-(DE|FR|ES|IT|NL|IE|AT|BE|PT|FI)$/.test(loc)) return 'EUR';
    } catch (e) { }
    return 'USD';
  }
  const defaults = () => ({
    version: 1,
    profile: { name: '', why: '', xp: 0, createdAt: Date.now(), onboarded: false },
    settings: { sleepGoal: 8, waterGoal: 8, vegGoal: 5, drinkLimit: 7, dayLimit: 4, afDays: [], moveGoal: 150, strengthGoal: 2, wakeTarget: '07:00', wakeWindow: 30, showWater: false, baselineDrinks: 12, drinkPrice: 8, currency: localCurrency(), currencyV2: true, level: 'beginner', sound: false, vibrate: true, motion: true, prefsV2: true, voice: false, warmup: true, discreet: false, drinkPlan: null, saveGoal: null },
    workouts: [],   // {id, date, ts, name, routineId, cover, duration, sets, reps, exercises:[{exId, type, done:[n...]}], xp}
    routines: [],   // {id, name, exercises:[{exId, sets, target}], rest, createdAt, focus}
    sleep: [],      // {id, date(wake day), bed, wake, hours, quality}
    fuel: {},       // date -> {water, veg, meals:[{id, name, type, rating, ts}]}
    drinks: {},     // date -> number (0 = confirmed alcohol-free)
    urges: [],      // {ts, date, need}
    plans: [],      // if-then plans {id, when, then}
    drinkWhy: {},   // date -> [trigger ids]
    delayUntil: 0,  // ts: "wait 20 minutes" craving timer
    activities: [], // {id, date, type, minutes, strength}
    moods: {},      // date -> {mood 1-5, stress 1-4, ts}
    reviews: {},    // weekStart -> {ts, focus}
    xpLog: {},      // date -> xp earned
    awards: {},     // idempotency keys
    achievements: {}, // id -> ts
    checkins: [],   // monthly "is it working?" check-ins {ts, date, energy, sleep, mood, control}
    dayPlan: {},    // date -> {text, done}: the one thing that matters that day
    eveningList: [], // {id, text}: things you want to do in the evenings
    minDays: {},    // date -> true: a low-capacity "minimum day"
    player: null,   // workout in progress, so it survives a reload
    lastBackup: 0   // ts of the last exported backup
  });

  let state, recovered = null;
  const LISTS = ['workouts', 'routines', 'sleep', 'urges', 'plans', 'activities', 'checkins', 'eveningList'];
  const MAPS = ['fuel', 'drinks', 'drinkWhy', 'moods', 'reviews', 'xpLog', 'awards', 'achievements', 'dayPlan', 'minDays'];
  const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
  /* is this a usable Solstice save? Returns a reason string when it is not */
  function problem(raw) {
    if (!isObj(raw) || !isObj(raw.profile)) return 'not a Solstice backup';
    if (raw.settings !== undefined && !isObj(raw.settings)) return 'settings are damaged';
    for (const k of LISTS) if (raw[k] !== undefined && !Array.isArray(raw[k])) return `"${k}" is damaged`;
    for (const k of MAPS) if (raw[k] !== undefined && !isObj(raw[k])) return `"${k}" is damaged`;
    if (typeof (raw.profile.xp ?? 0) !== 'number') return 'points are damaged';
    return '';
  }
  function merge(raw) {
    const d = defaults();
    const st = { ...d, ...raw, settings: { ...d.settings, ...raw.settings }, profile: { ...d.profile, ...raw.profile } };
    // old saves had USD baked in as the default; switch once to the local currency
    if (!(raw.settings || {}).currencyV2) { if (st.settings.currency === 'USD') st.settings.currency = localCurrency(); st.settings.currencyV2 = true; }
    if (!st.settings.prefsV2) Object.assign(st.settings, { sound: false, vibrate: true, motion: true, prefsV2: true });
    st.settings.showWater = false; // water tracker removed
    return st;
  }
  function parse(text) { const raw = JSON.parse(text); const why = problem(raw); if (why) throw new Error(why); return raw; }
  function load() {
    let text = null;
    try { text = localStorage.getItem(KEY); } catch (e) { }
    if (!text) { state = defaults(); return; }
    try {
      state = merge(parse(text));
      // keep one known-good copy per day, so a damaged save can be recovered
      try { if (state.bakDay !== U.today()) { state.bakDay = U.today(); localStorage.setItem(BAK, text); } } catch (e) { }
    } catch (e) {
      // never overwrite a save we could not read: set it aside, then fall back to yesterday's copy
      try { localStorage.setItem(BAD, text); } catch (e2) { }
      try { state = merge(parse(localStorage.getItem(BAK))); recovered = 'backup'; }
      catch (e2) { state = defaults(); recovered = 'empty'; }
    }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); return true; } catch (e) { console.warn('save failed', e); return false; } }
  function reset() { state = defaults(); save(); }
  function replace(obj) { const why = problem(obj); if (why) throw new Error(why); state = merge(obj); save(); }
  load();

  const q = {
    fuel(date = U.today(), create = false) {
      let f = state.fuel[date];
      if (!f && create) f = state.fuel[date] = { water: 0, veg: 0, meals: [] };
      return f || { water: 0, veg: 0, meals: [] };
    },
    fuelScore(date = U.today()) {
      const f = q.fuel(date), s = state.settings;
      const whole = f.meals.filter(m => m.rating === 'wholesome').length;
      const bal = f.meals.filter(m => m.rating === 'balanced').length;
      return Math.round(50 * Math.min(f.veg / s.vegGoal, 1) + 50 * Math.min((whole + bal * 0.5) / 3, 1));
    },
    workoutsOn(date) { return state.workouts.filter(w => w.date === date); },
    workoutsInWeek(key = U.today()) { const days = U.weekDays(key); return state.workouts.filter(w => days.includes(w.date)); },
    sleepOn(date) { return state.sleep.find(s => s.date === date); },
    sleepRecent(n = 7) { return U.lastDays(n).map(d => q.sleepOn(d)).filter(Boolean); },
    drinksWeek(key = U.today()) { return U.sum(U.weekDays(key).map(d => state.drinks[d] || 0)); },
    dryStreak() {
      let d = U.today(), n = 0;
      if (state.drinks[d] === undefined) d = U.addDays(d, -1);
      while (state.drinks[d] === 0) { n++; d = U.addDays(d, -1); }
      return n;
    },
    bestDryStreak() {
      const days = Object.keys(state.drinks).sort();
      let best = 0, cur = 0, prev = null;
      for (const d of days) {
        if (state.drinks[d] === 0) { cur = prev && U.addDays(prev, 1) === d ? cur + 1 : 1; best = Math.max(best, cur); }
        else cur = 0;
        prev = d;
      }
      return best;
    },
    plannedDry(date = U.today()) { return (state.settings.afDays || []).includes(U.parse(date).getDay()); },
    plansKept() { return Object.keys(state.awards).filter(k => k.startsWith('afplan:')).length; },
    triggers(n = 30) {
      const counts = {};
      U.lastDays(n).forEach(d => (state.drinkWhy[d] || []).forEach(t => { counts[t] = (counts[t] || 0) + 1; }));
      return Object.entries(counts).sort((a, b) => b[1] - a[1]);
    },
    /* sleep after alcohol-free evenings vs drinking evenings (sleep.date is the morning you woke) */
    sleepByDrinks() {
      const g = { dry: [], drank: [] };
      state.sleep.forEach(e => { const v = state.drinks[U.addDays(e.date, -1)]; if (v !== undefined) g[v === 0 ? 'dry' : 'drank'].push(e); });
      const sum = a => ({ n: a.length, hours: U.avg(a.map(x => x.hours)), quality: U.avg(a.map(x => x.quality)) });
      return { dry: sum(g.dry), drank: sum(g.drank) };
    },
    dryDays() { return Object.values(state.drinks).filter(v => v === 0).length; },
    savings() {
      const s = state.settings, perDay = s.baselineDrinks / 7;
      const logged = Object.entries(state.drinks);
      const avoided = Math.max(0, U.sum(logged.map(([, v]) => perDay - v)));
      const week = U.weekDays().filter(d => state.drinks[d] !== undefined);
      const weekAvoided = Math.max(0, U.sum(week.map(d => perDay - state.drinks[d])));
      return { avoided, money: avoided * s.drinkPrice, kcal: avoided * 150, weekMoney: weekAvoided * s.drinkPrice, weekAvoided };
    },
    /* Forgiving streak: a day counts at 50 XP. One missed day per Mon–Sun week is a free
       rest day, but never two misses in a row (missing once doesn't hurt habit formation). */
    streakAt(end) {
      const met = d => (state.xpLog[d] || 0) >= 50;
      const first = Object.keys(state.xpLog).sort()[0];
      let d = end, n = 0; const rests = [], weeks = new Set();
      if (!first || !met(end)) return { count: 0, rests };
      while (d >= first) {
        if (met(d)) { n++; d = U.addDays(d, -1); continue; }
        const prev = U.addDays(d, -1), wk = U.weekStart(d);
        if (weeks.has(wk) || !met(prev)) break;
        weeks.add(wk); rests.push(d); d = prev;
      }
      return { count: n, rests };
    },
    xpStreak() {
      const met = d => (state.xpLog[d] || 0) >= 50;
      const t = U.today(), y = U.addDays(t, -1), yy = U.addDays(t, -2);
      const todayDone = met(t);
      let st = { count: 0, rests: [] };
      if (todayDone) st = q.streakAt(t);
      else if (met(y)) st = q.streakAt(y);
      else if (met(yy)) { // yesterday may be this week's rest day
        const base = q.streakAt(yy);
        if (!base.rests.some(r => U.weekStart(r) === U.weekStart(y))) st = { count: base.count, rests: [y, ...base.rests] };
      }
      const wk = U.weekStart(t);
      return { count: st.count, todayDone, rests: st.rests.length, restThisWeek: st.rests.some(r => U.weekStart(r) === wk), atRisk: !todayDone && st.rests.includes(y) };
    },
    bestXpStreak() {
      return Math.max(0, ...Object.keys(state.xpLog).filter(d => state.xpLog[d] >= 50).map(d => q.streakAt(d).count));
    },

    /* ---- movement: weekly minutes + strength days (Australian guidelines) ---- */
    isStrength(w) { return w.exercises.filter(e => ['push', 'pull', 'legs', 'core'].includes((EX[e.exId] || {}).cat)).length >= 2; },
    activitiesOn(d) { return state.activities.filter(a => a.date === d); },
    moveMinutes(d) { return Math.round(U.sum(q.workoutsOn(d).map(w => w.duration)) / 60) + U.sum(q.activitiesOn(d).map(a => a.minutes)); },
    strengthOn(d) { return q.workoutsOn(d).some(q.isStrength) || q.activitiesOn(d).some(a => a.strength); },
    moveWeek(key = U.today(), upTo = null) {
      const days = U.weekDays(key).filter(d => !upTo || d <= upTo), s = state.settings;
      const minutes = U.sum(days.map(q.moveMinutes)), strengthDays = days.filter(q.strengthOn).length;
      return { minutes, strengthDays, goal: s.moveGoal, sGoal: s.strengthGoal, met: minutes >= s.moveGoal && strengthDays >= s.strengthGoal };
    },
    moveDone(d = U.today()) { return q.moveMinutes(d) >= 10 || q.moveWeek(d, d).met; },

    /* ---- sleep regularity: waking near the same time each day ---- */
    wakeOff(e) { const d = (U.toMin(e.wake) - U.toMin(state.settings.wakeTarget) + 1440) % 1440; return d > 720 ? d - 1440 : d; },
    onSchedule(e) { return Math.abs(q.wakeOff(e)) <= state.settings.wakeWindow; },

    lastPerf(exId) {
      for (let i = state.workouts.length - 1; i >= 0; i--) {
        const e = state.workouts[i].exercises.find(x => x.exId === exId && x.done.length);
        if (e) return Math.max(...e.done);
      }
      return null;
    },
    best(exId) {
      let b = null;
      state.workouts.forEach(w => w.exercises.forEach(e => { if (e.exId === exId && e.done.length) b = Math.max(b ?? 0, ...e.done); }));
      return b;
    },
    totals() {
      return {
        workouts: state.workouts.length,
        sets: U.sum(state.workouts.map(w => w.sets)),
        reps: U.sum(state.workouts.map(w => w.reps)),
        minutes: Math.round(U.sum(state.workouts.map(w => w.duration)) / 60),
        nights: state.sleep.length,
        dry: q.dryDays(),
        urges: state.urges.length,
        meals: U.sum(Object.values(state.fuel).map(f => f.meals.length)),
        wholesome: U.sum(Object.values(state.fuel).map(f => f.meals.filter(m => m.rating === 'wholesome').length)),
        waterDays: Object.values(state.fuel).filter(f => f.water >= state.settings.waterGoal).length,
        sleepGoalNights: state.sleep.filter(s => s.hours >= state.settings.sleepGoal - 0.25).length,
        onSchedule: state.sleep.filter(q.onSchedule).length,
        moods: Object.keys(state.moods).length,
        reviews: Object.keys(state.reviews).length,
        activeWeeks: Object.keys(state.awards).filter(k => k.startsWith('moveweek:')).length
      };
    }
  };

  /* a minimum day: at most two per Mon–Sun week */
  q.minDay = (d = U.today()) => !!(state.minDays || {})[d];
  q.minDaysWeek = (key = U.today()) => U.weekDays(key).filter(d => q.minDay(d)).length;

  return { get state() { return state; }, get recovered() { return recovered; }, save, reset, replace, problem, q, KEY };
})();
