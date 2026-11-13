/* Gamification: XP, levels, quests, achievements */
const Game = (() => {
  const S = () => Store.state;
  const q = Store.q;
  const need = l => 100 + (l - 1) * 60;
  function level(xp = S().profile.xp) {
    let l = 1, rem = xp;
    while (rem >= need(l)) { rem -= need(l); l++; }
    return { level: l, into: rem, need: need(l), pct: rem / need(l), title: `Level ${l}` };
  }

  /* announcements are non-blocking toasts, queued so they don't overlap */
  let queue = [], showing = false;
  function announce(text, xp = 0) {
    const last = queue[queue.length - 1];
    if (xp && last && last.xp) { last.xp += xp; last.text = text; }   // merge rapid XP gains into one message
    else queue.push({ text, xp });
    if (!showing) flushCelebrations();
  }
  function flushCelebrations() {
    if (!queue.length) { showing = false; return; }
    showing = true;
    const m = queue.shift();
    UI.toast(m.xp ? `+${m.xp} XP · ${m.text}` : m.text);
    setTimeout(flushCelebrations, 1900);
  }

  /* late logging: points for yesterday count towards yesterday; anything older counts today */
  const creditDay = date => date && date === U.addDays(U.today(), -1) ? date : U.today();

  /* award XP once per key (key may be null for repeatable awards) */
  /* date: the day the points belong to (today, or yesterday for late logging) */
  function award(key, xp, label, color, date) {
    const st = S();
    if (key && st.awards[key]) return 0;
    if (key) st.awards[key] = Date.now();
    const before = level().level;
    st.profile.xp += xp;
    const t = creditDay(date);
    st.xpLog[t] = (st.xpLog[t] || 0) + xp;
    announce(label, xp);
    const after = level();
    if (after.level > before) {
      announce(`Level ${after.level} reached`);
      if (S().settings.sound) U.beep(880, .12);
    }
    return xp;
  }

  /* ----- Daily quests ----- */
  const QUESTS = {
    move: { done: 'Moved today', label: () => 'Move', icon: 'dumbbell', c: 'var(--move)', xp: 30, p: d => [q.moveDone(d) ? 1 : 0, 1] },
    sleep: { done: 'Sleep logged', label: () => 'Log your sleep', icon: 'sleep', c: 'var(--sleep)', xp: 15, p: d => [q.sleepOn(d) ? 1 : 0, 1] },
    veg: { done: 'Fruit & veg goal met', label: () => 'Fruit & veg', icon: 'apple', c: 'var(--food)', xp: 25, p: d => [Math.min(q.fuel(d).veg, S().settings.vegGoal), S().settings.vegGoal] },
    sip: { done: 'Checked in', label: () => 'Alcohol check-in', icon: 'glassW', c: 'var(--drink)', xp: 15, p: d => [S().drinks[d] !== undefined ? 1 : 0, 1] },
    mood: { done: 'Mood checked in', label: () => 'Mood', icon: 'heart', c: 'var(--rose)', xp: 10, p: d => [S().moods[d] ? 1 : 0, 1] }
  };
  const ORDER = ['move', 'sleep', 'veg', 'sip', 'mood'];
  const MIN_IDS = ['sip', 'mood']; // a minimum day asks for these two only
  function questsAll(d = U.today()) {
    const min = q.minDay(d);
    return ORDER.map(id => {
      const Q = QUESTS[id]; const [cur, goal] = Q.p(d);
      return { id, label: Q.label(), doneLabel: Q.done, icon: Q.icon, c: Q.c, xp: Q.xp, cur, goal, done: cur >= goal, optional: min && !MIN_IDS.includes(id) };
    });
  }
  /* the items that count today (all five, or two on a minimum day) */
  function questsFor(d = U.today()) { return questsAll(d).filter(x => !x.optional); }

  /* ----- Achievements ----- */
  const T = () => q.totals();
  const ACH = [
    { id: 'first_play', name: 'First workout', desc: 'Finish a workout', c: 'var(--move)', icon: 'dumbbell', test: () => T().workouts >= 1 },
    { id: 'ten_plays', name: '10 workouts', desc: 'Finish 10 workouts', c: 'var(--move)', icon: 'dumbbell', test: () => T().workouts >= 10 },
    { id: 'gold', name: '50 workouts', desc: 'Finish 50 workouts', c: 'var(--move)', icon: 'trophy', test: () => T().workouts >= 50 },
    { id: 'reps1k', name: '1,000 reps', desc: 'Log 1,000 reps', c: 'var(--move)', icon: 'bolt', test: () => T().reps >= 1000 },
    { id: 'dj', name: 'Routine maker', desc: 'Build your own routine', c: 'var(--move)', icon: 'edit', test: () => S().routines.some(r => !r.saved) },
    { id: 'streak3', name: '3-day streak', desc: 'Rest days allowed', c: 'var(--warn)', icon: 'flame', test: () => q.bestXpStreak() >= 3 },
    { id: 'streak7', name: '7-day streak', desc: 'Rest days allowed', c: 'var(--warn)', icon: 'flame', test: () => q.bestXpStreak() >= 7 },
    { id: 'streak30', name: '30-day streak', desc: 'Rest days allowed', c: 'var(--warn)', icon: 'flame', test: () => q.bestXpStreak() >= 30 },
    { id: 'night1', name: 'First sleep log', desc: 'Log a night', c: 'var(--sleep)', icon: 'sleep', test: () => T().nights >= 1 },
    { id: 'dream7', name: 'Well rested', desc: 'Hit your sleep goal 7 times', c: 'var(--sleep)', icon: 'moonFill', test: () => T().sleepGoalNights >= 7 },
    { id: 'steady7', name: 'Steady sleeper', desc: 'Wake on schedule 7 times', c: 'var(--sleep)', icon: 'sun', test: () => T().onSchedule >= 7 },
    { id: 'active1', name: 'Active week', desc: 'Meet the weekly movement goal', c: 'var(--move)', icon: 'bolt', test: () => T().activeWeeks >= 1 },
    { id: 'active4', name: 'Active month', desc: 'Meet it 4 weeks', c: 'var(--move)', icon: 'trophy', test: () => T().activeWeeks >= 4 },
    { id: 'mood7', name: 'Self-aware', desc: 'Check in on your mood 7 times', c: 'var(--rose)', icon: 'heart', test: () => T().moods >= 7 },
    { id: 'review1', name: 'Week reviewed', desc: 'Do a weekly review', c: 'var(--warn)', icon: 'chart', test: () => T().reviews >= 1 },
    { id: 'green20', name: 'Eating well', desc: 'Log 20 healthy meals', c: 'var(--food)', icon: 'apple', test: () => T().wholesome >= 20 },
    { id: 'dry1', name: 'Alcohol-free day', desc: 'Your first one', c: 'var(--drink)', icon: 'glassW', test: () => T().dry >= 1 },
    { id: 'dry7', name: 'Alcohol-free week', desc: '7 days in a row', c: 'var(--drink)', icon: 'star', test: () => q.bestDryStreak() >= 7 },
    { id: 'dry30', name: 'Alcohol-free month', desc: '30 days in a row', c: 'var(--drink)', icon: 'trophy', test: () => q.bestDryStreak() >= 30 },
    { id: 'plan1', name: 'Made a plan', desc: 'Write an if-then plan', c: 'var(--drink)', icon: 'edit', test: () => S().plans.length >= 1 },
    { id: 'plankeep4', name: 'Plan keeper', desc: 'Keep 4 planned alcohol-free days', c: 'var(--drink)', icon: 'check', test: () => q.plansKept() >= 4 },
    { id: 'surf5', name: 'Craving beaten ×5', desc: 'Get through 5 cravings', c: 'var(--water)', icon: 'wave', test: () => T().urges >= 5 },
    { id: 'home1', name: 'Home without stopping', desc: 'Your first trip home without stopping', c: 'var(--move)', icon: 'train', test: () => (S().trips || []).some(t => t.ok) },
    { id: 'home10', name: 'Way home ×10', desc: '10 trips home without stopping', c: 'var(--move)', icon: 'trophy', test: () => (S().trips || []).filter(t => t.ok).length >= 10 },
    { id: 'lvl5', name: 'Level 5', desc: 'Reach level 5', c: 'var(--warn)', icon: 'star', test: () => level().level >= 5 },
    { id: 'lvl10', name: 'Level 10', desc: 'Reach level 10', c: 'var(--warn)', icon: 'trophy', test: () => level().level >= 10 }
  ];

  function evaluate() {
    const d = U.today(), y = U.addDays(d, -1);
    // yesterday first, so things logged late still count for yesterday
    const days = (S().profile.createdAt || 0) < U.parse(d).getTime() ? [y, d] : [d];
    days.forEach(day => {
      const late = day !== d ? ' (yesterday)' : '';
      questsAll(day).forEach(qq => { if (qq.done) award(`quest:${day}:${qq.id}`, qq.xp, qq.doneLabel + late, null, day); });
      // all-done bonus: 50 XP, or 25 on a minimum day (enough to keep the streak)
      if (questsFor(day).every(qq => qq.done)) award(`quest:${day}:all`, q.minDay(day) ? 25 : 50, late ? 'All done yesterday' : 'All done today', null, day);
    });
    const mw = q.moveWeek(d);
    if (mw.met) award(`moveweek:${U.weekStart(d)}`, 50, 'Active week: guideline met');
    let changed = true;
    while (changed) { // achievements can unlock levels which unlock achievements
      changed = false;
      for (const a of ACH) {
        if (!S().achievements[a.id] && a.test()) {
          S().achievements[a.id] = Date.now();
          announce(`New badge: ${a.name}`);
          award(null, 50, `Badge: ${a.name}`);
          changed = true;
        }
      }
    }
  }

  return { level, award, questsFor, questsAll, evaluate, ACH, flushCelebrations, MIN_IDS };
})();
