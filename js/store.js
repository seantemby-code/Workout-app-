/* Persistence (localStorage) + data queries */
const Store = (() => {
  const KEY = 'hifi.v1';
  const defaults = () => ({
    version: 1,
    profile: { name: '', xp: 0, createdAt: Date.now(), onboarded: false },
    settings: { sleepGoal: 8, waterGoal: 8, vegGoal: 5, drinkLimit: 7, dayLimit: 4, afDays: [], baselineDrinks: 12, drinkPrice: 8, currency: 'USD', level: 'beginner', sound: true },
    workouts: [],   // {id, date, ts, name, routineId, cover, duration, sets, reps, exercises:[{exId, type, done:[n...]}], xp}
    routines: [],   // {id, name, exercises:[{exId, sets, target}], rest, createdAt, focus}
    sleep: [],      // {id, date(wake day), bed, wake, hours, quality}
    fuel: {},       // date -> {water, veg, meals:[{id, name, type, rating, ts}]}
    drinks: {},     // date -> number (0 = confirmed alcohol-free)
    urges: [],      // {ts, date, need}
    plans: [],      // if-then plans {id, when, then}
    drinkWhy: {},   // date -> [trigger ids]
    delayUntil: 0,  // ts: "wait 20 minutes" craving timer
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
      return Math.round(40 * Math.min(f.water / s.waterGoal, 1) + 30 * Math.min(f.veg / s.vegGoal, 1) + 30 * Math.min((whole + bal * 0.5) / 3, 1));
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
    xpStreak() {
      const T = 50; let d = U.today(), n = 0;
      const todayDone = (state.xpLog[d] || 0) >= T;
      if (!todayDone) d = U.addDays(d, -1);
      while ((state.xpLog[d] || 0) >= T) { n++; d = U.addDays(d, -1); }
      return { count: n, todayDone };
    },
    bestXpStreak() {
      const days = Object.keys(state.xpLog).filter(d => state.xpLog[d] >= 50).sort();
      let best = 0, cur = 0, prev = null;
      for (const d of days) { cur = prev && U.addDays(prev, 1) === d ? cur + 1 : 1; best = Math.max(best, cur); prev = d; }
      return best;
    },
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
        sleepGoalNights: state.sleep.filter(s => s.hours >= state.settings.sleepGoal - 0.25).length
      };
    }
  };

  return { get state() { return state; }, save, reset, replace, q, KEY };
})();
