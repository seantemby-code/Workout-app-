/* Run with: node --test tests/*.test.js
   Loads the real utils, data, store and game code with a fake localStorage. */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

function boot(saved) {
  const mem = saved instanceof Map ? saved : new Map(saved === undefined ? [] : [['hifi.v1', typeof saved === 'string' ? saved : JSON.stringify(saved)]]);
  const ctx = {
    console, Intl, Date, Math, JSON,
    navigator: { language: 'en-AU' },
    localStorage: { getItem: k => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: k => mem.delete(k) },
    UI: { toast() { } }, setTimeout() { }
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  const src = ['utils', 'data', 'store', 'game'].map(f => fs.readFileSync(path.join(__dirname, '..', 'js', f + '.js'), 'utf8')).join('\n');
  vm.runInContext(src + '\n;globalThis.__t = { U, Store, Game };', ctx);
  return { ...ctx.__t, mem };
}
/* xpLog with 50 XP on each listed offset (0 = today, 1 = yesterday, …) */
function withDays(U, offsets) {
  const xpLog = {};
  offsets.forEach(o => { xpLog[U.addDays(U.today(), -o)] = 50; });
  return xpLog;
}

test('a run of full days counts every day', () => {
  const { U, Store } = boot();
  Store.state.xpLog = withDays(U, [0, 1, 2, 3]);
  assert.strictEqual(Store.q.xpStreak().count, 4);
});

test('one missed day inside a week is a free rest day', () => {
  const { U, Store } = boot();
  // anchor on a Sunday so every day sits in the same Mon–Sun week
  const sun = U.addDays(U.weekStart(U.addDays(U.today(), -7)), 6);
  const xpLog = {};
  [0, 1, 3, 4].forEach(o => { xpLog[U.addDays(sun, -o)] = 50; }); // Sat, Sun, and Wed, Thu: Friday missed
  Store.state.xpLog = xpLog;
  const st = Store.q.streakAt(sun);
  assert.strictEqual(st.count, 4);
  assert.strictEqual(st.rests.length, 1);
});

test('two misses in a row end the streak', () => {
  const { U, Store } = boot();
  Store.state.xpLog = withDays(U, [0, 3, 4]);
  assert.strictEqual(Store.q.streakAt(U.today()).count, 1);
});

test('a second miss in the same week ends the streak', () => {
  const { U, Store } = boot();
  const sun = U.addDays(U.weekStart(U.addDays(U.today(), -7)), 6);
  const xpLog = {};
  [0, 2, 4, 5].forEach(o => { xpLog[U.addDays(sun, -o)] = 50; }); // Sat and Thu both missed
  Store.state.xpLog = xpLog;
  assert.strictEqual(Store.q.streakAt(sun).count, 2);
});

test('a day under 50 XP does not count', () => {
  const { U, Store } = boot();
  Store.state.xpLog = { [U.today()]: 49 };
  assert.strictEqual(Store.q.xpStreak().count, 0);
});

test('points logged late for yesterday are credited to yesterday', () => {
  const { U, Store, Game } = boot();
  const y = U.addDays(U.today(), -1);
  Game.award('k1', 30, 'late', null, y);
  Game.award('k2', 10, 'older', null, U.addDays(U.today(), -5));
  assert.strictEqual(Store.state.xpLog[y], 30);
  assert.strictEqual(Store.state.xpLog[U.today()], 10); // anything older than yesterday counts today
  assert.strictEqual(Game.award('k1', 30, 'again', null, y), 0); // never twice
});

test('a late log for yesterday can save the streak', () => {
  const { U, Store, Game } = boot();
  const t = U.today(), y = U.addDays(t, -1);
  Store.state.profile.createdAt = Date.now() - 10 * 864e5;
  Store.state.xpLog = { [U.addDays(t, -2)]: 50, [U.addDays(t, -3)]: 50, [U.addDays(t, -4)]: 50 };
  Store.state.drinks[y] = 0; Store.state.moods[y] = { mood: 4, stress: 1 };
  Game.award(`dry:${y}`, 25, 'Alcohol-free day', null, y);
  Game.evaluate(); // awards yesterday's check-in and mood quests to yesterday
  assert.ok(Store.state.xpLog[y] >= 50);
  assert.ok(Store.q.xpStreak().count >= 4);
});

test('a minimum day needs two things and still keeps the streak', () => {
  const { U, Store, Game } = boot();
  const t = U.today();
  Store.state.minDays[t] = true;
  assert.deepStrictEqual(Array.from(Game.questsFor(t), x => x.id), ['sip', 'mood']);
  assert.strictEqual(Game.questsAll(t).length, 5);
  Store.state.drinks[t] = 3; Store.state.moods[t] = { mood: 2, stress: 3 };
  Game.award(`sipcheck:${t}`, 5, 'Checked in');
  Game.evaluate();
  assert.ok(Store.state.xpLog[t] >= 50, `expected 50+, got ${Store.state.xpLog[t]}`);
});

test('a damaged save is set aside, not overwritten', () => {
  const { Store, mem } = boot('{"profile": {"xp": 120}, "workouts": [ … broken');
  assert.strictEqual(Store.recovered, 'empty');
  assert.ok(mem.get('hifi.v1.corrupt').includes('broken'));
});

test('a damaged save falls back to the last good daily copy', () => {
  const first = boot({ profile: { name: 'Sam', xp: 200, onboarded: true }, settings: {} });
  assert.ok(first.mem.get('hifi.v1.bak'));
  first.mem.set('hifi.v1', 'not json'); // the main save gets damaged
  const again = boot(first.mem);        // next launch, same storage
  assert.strictEqual(again.Store.recovered, 'backup');
  assert.strictEqual(again.Store.state.profile.name, 'Sam');
  assert.strictEqual(again.mem.get('hifi.v1.corrupt'), 'not json');
});

test('imports are checked before they replace anything', () => {
  const { Store } = boot();
  assert.ok(Store.problem(null));
  assert.ok(Store.problem({ profile: {}, workouts: 'nope' }));
  assert.ok(Store.problem({ profile: {}, drinks: [] }));
  assert.strictEqual(Store.problem({ profile: { xp: 5 }, workouts: [], drinks: {} }), '');
  assert.throws(() => Store.replace({ nope: true }));
});

test('old saves switch from the USD default to the local currency once', () => {
  const { Store } = boot({ profile: { name: 'Sam', xp: 0 }, settings: { currency: 'USD' } });
  assert.strictEqual(Store.state.settings.currency, 'AUD');
});
