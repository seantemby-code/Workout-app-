/* Router, global actions, boot */
const App = {
  ui: { focus: 'full', minutes: 20, exCat: 'all', sipDay: 'today', mealRating: 'wholesome', quality: 4 },
  mixes: {},
  temp: null,
  act: {},
  views: {},

  route() {
    const h = location.hash.replace(/^#\/?/, '') || 'home';
    const [name, ...args] = h.split('/').map(decodeURIComponent);
    return { name, args };
  },
  render(scrollTop = true) {
    const { name, args } = App.route();
    const view = App.views[name] ? name : 'home';
    const fn = App.views[view];
    document.getElementById('view').innerHTML = fn(...args);
    const tab = { routine: 'train', library: 'train', me: 'home', sleep: 'progress', fuel: 'progress', sip: 'progress', move: 'progress', mood: 'progress', review: 'home', wayhome: 'home', rewards: 'home' }[view] || view;
    document.querySelectorAll('#tabbar a[data-tab]').forEach(a => a.classList.toggle('on', a.dataset.tab === tab));
    document.body.classList.toggle('no-motion', Store.state.settings.motion === false);
    App.applyTheme();
    App.updateBadge();
    fn.mount && fn.mount(...args);
    if (scrollTop) window.scrollTo(0, 0);
    Player.renderMini();
  },
  refresh() { App.render(false); },
  /* number on the Home Screen icon: how many of today's items are left */
  updateBadge() {
    if (!('setAppBadge' in navigator)) return;
    try {
      const left = Store.state.settings.iconBadge === false ? 0 : Game.questsFor().filter(x => !x.done).length;
      (left ? navigator.setAppBadge(left) : navigator.clearAppBadge()).catch(() => {});
    } catch (e) {}
  },
  applyTheme() {
    const dark = !!Store.state.settings.dark;
    document.documentElement.classList.toggle('dark', dark);
    const m = document.getElementById('theme-color'); if (m) m.content = dark ? '#0b0b0b' : '#ffd400';
  },
  commit() { Game.evaluate(); Store.save(); App.refresh(); },
  go(path) { if (location.hash === '#/' + path) App.render(); else location.hash = '#/' + path; },
  findRoutine(id) {
    return Store.state.routines.find(r => r.id === id) || App.mixes[id] || (App.temp && App.temp.id === id ? App.temp : null);
  }
};

/* Delegated click handling: <button data-act="name" data-x="..."> */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const fn = App.act[el.dataset.act];
  if (fn) { e.preventDefault(); fn(el, e); }
});
App.act.closeSheet = () => UI.closeSheet();
App.act.go = el => App.go(el.dataset.to);
App.act.back = () => history.length > 1 ? history.back() : App.go('home');
document.addEventListener('keydown', e => { if (e.key === 'Escape') UI.closeSheet(); });
window.addEventListener('hashchange', () => App.render());
/* keep the icon number right after midnight and when coming back to the app */
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') App.refresh(); else App.updateBadge(); });
setInterval(() => App.updateBadge(), 60e3);

function onboard() {
  const s = Store.state;
  UI.sheet(`
    <div style="padding:8px 0 4px">
      <img src="icons/icon.svg" alt="" width="64" height="64" style="display:block;border-radius:16px">
      <h1 style="margin-top:16px">Welcome to Solstice</h1>
      <p class="muted" style="margin-top:6px">One simple daily checklist to help you move more, sleep better, eat well and drink less. Each thing you tick off earns points.</p>
    </div>
    <div class="stack" style="margin-top:20px">
      <label class="field"><span>Your first name</span><input class="input" id="ob-name" placeholder="Name" maxlength="24" autocomplete="given-name"></label>
      <div><div class="label">How fit are you right now?</div>
        <div class="seg" id="ob-level">${Object.entries(LEVELS).map(([k, v]) => `<button data-v="${k}" class="${s.settings.level === k ? 'on' : ''}">${v.name}</button>`).join('')}</div></div>
      <div class="grid2">
        <label class="field"><span>Drinks a week now</span><input class="input" id="ob-base" type="number" inputmode="numeric" min="0" max="100" value="${s.settings.baselineDrinks}"></label>
        <label class="field"><span>Weekly goal</span><input class="input" id="ob-limit" type="number" inputmode="numeric" min="0" max="100" value="${s.settings.drinkLimit}"></label>
      </div>
      <p class="fine">Count standard drinks: 100ml of wine is one, a typical glass about 1.5. Guidelines suggest no more than 10 a week.</p>
      <p class="fine">Your data stays on this phone. You can change these later in your profile.</p>
      <button class="btn block" id="ob-go">Get started</button>
    </div>`);
  const body = UI.sheetBody();
  body.querySelectorAll('#ob-level button').forEach(b => b.onclick = () => {
    body.querySelectorAll('#ob-level button').forEach(x => x.classList.toggle('on', x === b));
  });
  body.querySelector('#ob-go').onclick = () => {
    s.profile.name = body.querySelector('#ob-name').value.trim() || 'Friend';
    s.settings.level = body.querySelector('#ob-level .on')?.dataset.v || 'beginner';
    s.settings.baselineDrinks = Math.max(0, +body.querySelector('#ob-base').value || 0);
    s.settings.drinkLimit = Math.max(0, +body.querySelector('#ob-limit').value || 0);
    s.profile.onboarded = true;
    Store.save();
    UI.closeSheet();
    Game.award('welcome', 25, 'Welcome');
    App.commit();
  };
}

window.addEventListener('DOMContentLoaded', () => {
  App.render();
  if (!Store.state.profile.onboarded) setTimeout(onboard, 300);
  else { Game.evaluate(); Store.save(); }
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => { });
});
