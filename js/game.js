/* Gamification: XP, levels, quests, achievements */
const Game = (() => {
  const S = () => Store.state;
  const q = Store.q;
  const TITLES = ['Garage Band', 'Open Mic', 'Opening Act', 'B-Side', 'Single', 'Hit Record', 'Headliner', 'Gold Record', 'Platinum', 'Diamond', 'Hall of Fame'];

  const need = l => 100 + (l - 1) * 60;
  function level(xp = S().profile.xp) {
    let l = 1, rem = xp;
    while (rem >= need(l)) { rem -= need(l); l++; }
    return { level: l, into: rem, need: need(l), pct: rem / need(l), title: TITLES[Math.min(Math.floor((l - 1) / 2), TITLES.length - 1)] };
  }

  let celebrations = [];
  function flushCelebrations() {
    if (!celebrations.length || document.querySelector('.celebrate') || !document.getElementById('player').hidden) return;
    const c = celebrations.shift();
    UI.celebrate({ ...c, onDone: () => setTimeout(flushCelebrations, 200) });
  }

  /* award XP once per key (key may be null for repeatable awards) */
  function award(key, xp, label, color) {
    const st = S();
    if (key && st.awards[key]) return 0;
    if (key) st.awards[key] = Date.now();
    const before = level().level;
    st.profile.xp += xp;
    const t = U.today();
    st.xpLog[t] = (st.xpLog[t] || 0) + xp;
    UI.toast(`+${xp} XP · ${label}`, color);
    const after = level();
    if (after.level > before) {
      celebrations.push({ title: `Level ${after.level}`, sub: `You're now a <b style="color:var(--mustard)">${after.title}</b>. The crowd goes wild.`, badge: String(after.level), color: '#e8a93a', button: 'Take a bow' });
      setTimeout(flushCelebrations, 600);
    }
    return xp;
  }

  /* ----- Daily quests ----- */
  const QUESTS = {
    workout: { label: () => 'Play a workout', icon: 'train', c: 'var(--orange)', xp: 40, p: d => [Math.min(q.workoutsOn(d).length, 1), 1] },
    water: { label: () => `Drink ${S().settings.waterGoal} glasses of water`, icon: 'drop', c: 'var(--sky)', xp: 25, p: d => [Math.min(q.fuel(d).water, S().settings.waterGoal), S().settings.waterGoal] },
    sleep: { label: () => 'Log last night\'s sleep', icon: 'sleep', c: 'var(--navy)', xp: 15, p: d => [q.sleepOn(d) ? 1 : 0, 1] },
    sip: { label: () => 'Check in on your drinking', icon: 'sip', c: 'var(--rose)', xp: 15, p: d => [S().drinks[d] !== undefined ? 1 : 0, 1] },
    veg: { label: () => `Eat ${S().settings.vegGoal} servings of fruit & veg`, icon: 'leaf', c: 'var(--olive)', xp: 25, p: d => [Math.min(q.fuel(d).veg, S().settings.vegGoal), S().settings.vegGoal] },
    meals: { label: () => 'Log 2 wholesome meals', icon: 'plate', c: 'var(--olive)', xp: 25, p: d => [Math.min(q.fuel(d).meals.filter(m => m.rating === 'wholesome').length, 2), 2] }
  };
  function questsFor(d = U.today()) {
    const rot = U.hash(d) % 2 ? 'veg' : 'meals';
    return ['workout', 'water', 'sleep', 'sip', rot].map(id => {
      const Q = QUESTS[id]; const [cur, goal] = Q.p(d);
      return { id, label: Q.label(), icon: Q.icon, c: Q.c, xp: Q.xp, cur, goal, done: cur >= goal };
    });
  }

  /* ----- Achievements ----- */
  const T = () => q.totals();
  const ACH = [
    { id: 'first_play', name: 'First Track', desc: 'Finish your first workout', c: '#d9622b', icon: 'train', test: () => T().workouts >= 1 },
    { id: 'ten_plays', name: 'On Repeat', desc: 'Finish 10 workouts', c: '#d9622b', icon: 'shuffle', test: () => T().workouts >= 10 },
    { id: 'gold', name: 'Gold Record', desc: 'Finish 50 workouts', c: '#e8a93a', icon: 'trophy', test: () => T().workouts >= 50 },
    { id: 'reps1k', name: 'Rep Collector', desc: 'Log 1,000 reps', c: '#e8a93a', icon: 'bolt', test: () => T().reps >= 1000 },
    { id: 'dj', name: 'The DJ', desc: 'Build your own routine', c: '#2f9a8f', icon: 'library', test: () => S().routines.some(r => !r.saved) },
    { id: 'streak3', name: 'On a Roll', desc: '3-day hot streak', c: '#e8a93a', icon: 'flame', test: () => q.bestXpStreak() >= 3 },
    { id: 'streak7', name: 'Hot Week', desc: '7-day hot streak', c: '#d9622b', icon: 'flame', test: () => q.bestXpStreak() >= 7 },
    { id: 'streak30', name: 'Residency', desc: '30-day hot streak', c: '#cf5d4f', icon: 'flame', test: () => q.bestXpStreak() >= 30 },
    { id: 'night1', name: 'Night Shift', desc: 'Log your first sleep', c: '#79b1c2', icon: 'sleep', test: () => T().nights >= 1 },
    { id: 'dream7', name: 'Dream Weaver', desc: 'Hit your sleep goal 7 nights', c: '#79b1c2', icon: 'moonFill', test: () => T().sleepGoalNights >= 7 },
    { id: 'water1', name: 'Well Watered', desc: 'Hit your water goal', c: '#79b1c2', icon: 'dropFill', test: () => T().waterDays >= 1 },
    { id: 'water7', name: 'Oasis', desc: 'Hit your water goal 7 days', c: '#2f9a8f', icon: 'dropFill', test: () => T().waterDays >= 7 },
    { id: 'green20', name: 'Green Room', desc: 'Log 20 wholesome meals', c: '#9aa63f', icon: 'leafFill', test: () => T().wholesome >= 20 },
    { id: 'dry1', name: 'Clear Head', desc: 'Your first alcohol-free day', c: '#cf5d4f', icon: 'glass', test: () => T().dry >= 1 },
    { id: 'dry7', name: 'Dry Week', desc: '7 alcohol-free days in a row', c: '#cf5d4f', icon: 'star', test: () => q.bestDryStreak() >= 7 },
    { id: 'dry30', name: 'Clear Month', desc: '30 alcohol-free days in a row', c: '#7a4d6e', icon: 'trophy', test: () => q.bestDryStreak() >= 30 },
    { id: 'surf5', name: 'Wave Rider', desc: 'Ride out 5 cravings', c: '#2f9a8f', icon: 'wave', test: () => T().urges >= 5 },
    { id: 'lvl5', name: 'Headliner', desc: 'Reach level 5', c: '#e8a93a', icon: 'star', test: () => level().level >= 5 },
    { id: 'lvl10', name: 'Hall of Fame', desc: 'Reach level 10', c: '#f4ecdc', icon: 'trophy', test: () => level().level >= 10 }
  ];

  function evaluate() {
    const d = U.today();
    questsFor(d).forEach(qq => { if (qq.done) award(`quest:${d}:${qq.id}`, qq.xp, `Quest: ${qq.label}`, '#2f9a8f'); });
    // all quests bonus
    if (questsFor(d).every(qq => qq.done)) award(`quest:${d}:all`, 50, 'Perfect day!', '#e8a93a');
    let changed = true;
    while (changed) { // achievements can unlock levels which unlock achievements
      changed = false;
      for (const a of ACH) {
        if (!S().achievements[a.id] && a.test()) {
          S().achievements[a.id] = Date.now();
          celebrations.push({ title: a.name, sub: `Achievement unlocked — ${a.desc.toLowerCase()}. <b style="color:var(--mustard)">+50 XP</b>`, badge: '★', color: a.c, button: 'Nice' });
          award(null, 50, `Unlocked ${a.name}`, a.c);
          changed = true;
        }
      }
    }
    setTimeout(flushCelebrations, 500);
  }

  return { level, award, questsFor, evaluate, ACH, TITLES, flushCelebrations };
})();
