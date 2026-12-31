/* Persistence (localStorage) + data queries */
const Store = (() => {
  const KEY = 'hifi.v1';
  const defaults = () => ({
    version: 1,
    profile: { name: '', xp: 0, createdAt: Date.now(), onboarded: false },
    settings: { sleepGoal: 8, waterGoal: 8, vegGoal: 5, drinkLimit: 7, dayLimit: 4, afDays: [], moveGoal: 150, strengthGoal: 2, wakeTarget: '07:00', wakeWindow: 30, showWater: false, baselineDrinks: 12, drinkPrice: 8, currency: 'USD', level: 'beginner', sound: false, vibrate: true, motion: true, dark: false, prefsV2: true },
    workouts: [],   // {id, date, ts, name, routineId, cover, duration, sets, reps, exercises:[{exId, type, done:[n...]}], xp}
    routines: [],   // {id, name, exercises:[{exId, sets, target}], rest, createdAt, focus}
    sleep: [],      // {id, date(wake day), bed, wake, hours, quality}
    fuel: {},       // date -> {water, veg, meals:[{id, name, type, rating, ts}]}
    drinks: {},     // date -> number (0 = confirmed alcohol-free)
    urges: [],      // {ts, date, need, before, after (1-10), halt[], thought, mins, source}
    thoughts: {},   // permission thoughts: id -> {text?, reply, count, last}
    lapses: [],     // day-after plans: {day, date, why[], thought, change, plan} or {day, skipped}
    evenings: [],   // evening cards tried: {ts, date, why, card, expect, actual, doneTs}
    eveningNow: null, // the evening card in play
    people: [],     // {id, name, phone} to text or call
    mode: 'normal', // normal | ready | plan, see js/ready.js
    ready: {},      // {perDay, days, last, felt, booked}
    gpPlan: null,   // {start, from, to, step, every, dayMax, dry, holds: [weekStart]}; self-paced plans have pct instead of step
    nice: {},       // date -> {c: caption, img, ts}; images are in IndexedDB (js/photos.js)
    mornings: {},   // date -> {pick, by, steps: {feet, light, water, out}, up}
    tonight: {},    // date -> number of drinks decided before the shop
    hello: {},      // date -> good | okay | flat | rough | dark
    plate: {},      // date -> {snack, dinner, water}: food habits
    dryFelt: {},    // date -> fine | bad | unsure: how the body felt on a day without a drink
    safety: null,   // {date, risk, cleared, answers} from the "is it safe to cut down?" check
    dryPlanDates: [], // one-off planned alcohol-free dates
    rewards: { items: [], claims: [], spent: 0 }, // items {id, name, cost, price, goal}; points to spend = profile.xp - spent
    plans: [],      // if-then plans {id, when, then}
    drinkWhy: {},   // date -> [trigger ids]
    delayUntil: 0,  // ts: "wait 20 minutes" craving timer
    activities: [], // {id, date, type, minutes, strength}
    moods: {},      // date -> {mood 1-5, stress 1-4, ts}
    reviews: {},    // weekStart -> {ts, focus}
    xpLog: {},      // date -> xp earned
    awards: {},     // idempotency keys
    achievements: {} // id -> ts
  });

  let state;
  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
      const d = defaults();
      state = raw ? { ...d, ...raw, settings: { ...d.settings, ...raw.settings }, profile: { ...d.profile, ...raw.profile } } : d;
      // personalised defaults: vibration on, sounds off, animations on
      if (!state.settings.prefsV2) Object.assign(state.settings, { sound: false, vibrate: true, motion: true, prefsV2: true });
      state.settings.showWater = false; // water tracker removed
    } catch (e) { state = defaults(); }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { console.warn('save failed', e); } }
  function reset() { state = defaults(); save(); }
  function replace(obj) { const d = defaults(); state = { ...d, ...obj, settings: { ...d.settings, ...obj.settings }, profile: { ...d.profile, ...obj.profile } }; save(); }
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
    /* the only way to read drink limits: they are paused in Getting ready and step down in a GP plan */
    limit(key = U.today()) { // weekly max, or null when paused
      if (state.mode === 'ready') return null;
      const p = state.gpPlan;
      if (state.mode !== 'plan' || !p) return state.settings.drinkLimit;
      const w = U.weekStart(key), weeks = Math.max(0, Math.round((U.parse(w) - U.parse(p.start)) / (7 * 864e5)));
      const moved = Math.max(0, weeks - p.holds.filter(h => h <= w).length);
      if (p.pct) { // self-paced: a percentage of the current level each week, at least 1 drink
        let n = p.from;
        for (let i = 0; i < moved && n > p.to; i++) n = Math.max(p.to, Math.min(n - 1, Math.round(n * (1 - p.pct / 100))));
        return n;
      }
      return Math.max(p.to, p.from - p.step * Math.floor(moved / p.every));
    },
    dayLimit() { return state.mode === 'ready' ? 0 : state.mode === 'plan' ? state.gpPlan.dayMax : state.settings.dayLimit; },
    dryOk() { return state.mode === 'ready' ? false : state.mode === 'plan' ? state.gpPlan.dry : true; },
    plannedDry(date = U.today()) { return q.dryOk() && ((state.settings.afDays || []).includes(U.parse(date).getDay()) || (state.dryPlanDates || []).includes(date)); },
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
      if (state.mode === 'ready') return { avoided: 0, money: 0, kcal: 0, weekMoney: 0, weekAvoided: 0 };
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
    moveWeek(key = U.today()) {
      const days = U.weekDays(key), s = state.settings;
      const minutes = U.sum(days.map(q.moveMinutes)), strengthDays = days.filter(q.strengthOn).length;
      return { minutes, strengthDays, goal: s.moveGoal, sGoal: s.strengthGoal, met: minutes >= s.moveGoal && strengthDays >= s.strengthGoal };
    },
    moveDone(d = U.today()) { return q.moveMinutes(d) >= 10 || q.moveWeek(d).met; },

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

  return { get state() { return state; }, save, reset, replace, q, KEY };
})();
