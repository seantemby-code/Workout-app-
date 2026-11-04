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
    const tab = { routine: 'train', me: 'home' }[view] || view;
    document.querySelectorAll('#tabbar a[data-tab]').forEach(a => a.classList.toggle('on', a.dataset.tab === tab));
    fn.mount && fn.mount(...args);
    if (scrollTop) window.scrollTo(0, 0);
    Player.renderMini();
  },
  refresh() { App.render(false); },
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

function onboard() {
  const s = Store.state;
  UI.sheet(`
    <div class="center" style="padding:8px 0 6px">
      <img src="icons/icon.svg" alt="" width="96" height="96" style="display:block;margin:0 auto;border-radius:24px;box-shadow:0 18px 40px rgba(0,0,0,.6)">
      <h1 style="margin-top:14px">Welcome to <em>Solstice</em></h1>
      <p class="muted" style="margin-top:8px;line-height:1.5">Move, nourish, sleep and drink less, in rhythm with your day. Every good choice lights another star.</p>
    </div>
    <div class="stack" style="margin-top:16px">
      <label class="field"><span>What should we call you?</span><input class="input" id="ob-name" placeholder="Your name" maxlength="24" autocomplete="given-name"></label>
      <div><div class="label">Fitness level</div>
        <div class="seg" id="ob-level">${Object.entries(LEVELS).map(([k, v]) => `<button data-v="${k}" class="${s.settings.level === k ? 'on' : ''}">${v.name}</button>`).join('')}</div></div>
      <div class="grid2">
        <label class="field"><span>Drinks / week now</span><input class="input" id="ob-base" type="number" min="0" max="100" value="${s.settings.baselineDrinks}"></label>
        <label class="field"><span>Weekly goal</span><input class="input" id="ob-limit" type="number" min="0" max="100" value="${s.settings.drinkLimit}"></label>
      </div>
      <p class="tiny dim">Everything stays on this device. You can change these any time in your profile.</p>
      <button class="btn block" id="ob-go">Begin</button>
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
    Game.award('welcome', 25, 'Welcome aboard', '#f2c38a');
    App.commit();
  };
}

window.addEventListener('DOMContentLoaded', () => {
  App.render();
  if (!Store.state.profile.onboarded) setTimeout(onboard, 300);
  else { Game.evaluate(); Store.save(); }
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => { });
});
