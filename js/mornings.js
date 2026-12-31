/* Weekend mornings: getting out of bed as four tiny steps, towards something picked the night before.
   Any time counts. There is no penalty for a slow or missed morning. */
(() => {
  const S = () => Store.state;
  const all = () => S().mornings || (S().mornings = {});
  const STEPS = [
    { id: 'feet', t: 'Feet on the floor', s: 'That\'s the whole job right now. Just sit on the edge of the bed.' },
    { id: 'light', t: 'Let some light in', s: 'Curtains open, or a light on.' },
    { id: 'water', t: 'Drink a glass of water', s: 'Standing up counts double. (It doesn\'t, but well done.)' },
    { id: 'out', t: 'Leave the bedroom', s: 'Still in pyjamas is completely fine.' }
  ];
  const IDEAS = ['Coffee out and a slow walk', 'Market or bakery run', 'Big breakfast with loud music', 'Photo hunt: find something nice', 'Swim, gym or class', 'Coffee with someone', 'Back to a book, but on the couch'];
  const weekend = d => [0, 6].includes(U.parse(d).getDay());
  const isUp = d => STEPS.every(x => ((all()[d] || {}).steps || {})[x.id]);
  /* the next weekend morning after today */
  const next = () => { let d = U.addDays(U.today(), 1); while (!weekend(d)) d = U.addDays(d, 1); return d; };
  const chev = () => I.right.replace('<svg', '<svg class="chev"');

  App.act.mornPlan = () => {
    const d = next(), old = all()[d] || {};
    let pick = old.pick || '';
    const body = UI.sheet(`<h2>${U.pretty(d)}</h2><p class="muted">Pick one small thing worth getting up for. Deciding now means you don't have to in bed.</p>
      <div class="chips" id="mo-ideas" style="margin-top:14px">${IDEAS.map(x => `<button class="chip wrapchip" data-v="${U.esc(x)}">${x}</button>`).join('')}</div>
      <label class="field" style="margin-top:14px"><span>Or your own</span><input class="input" id="mo-own" maxlength="80" value="${IDEAS.includes(pick) ? '' : U.esc(pick)}" placeholder="e.g. New croissant place"></label>
      <label class="field" style="margin-top:14px"><span>Wake me around</span><input class="input" type="time" id="mo-by" value="${U.esc(old.by || Reminders.cfg('weekend').time)}"></label>
      <button class="btn block" style="margin-top:16px" id="mo-save">Save</button>
      <p class="fine" style="margin-top:10px">Set your phone's alarm too, and leave the phone across the room. The app can't reliably wake you when it's closed.</p>`);
    const draw = () => body.querySelectorAll('#mo-ideas button').forEach(b => { b.classList.toggle('on', b.dataset.v === pick); b.setAttribute('aria-pressed', b.dataset.v === pick); });
    draw();
    body.querySelectorAll('#mo-ideas button').forEach(b => b.onclick = () => { pick = b.dataset.v; body.querySelector('#mo-own').value = ''; draw(); });
    body.querySelector('#mo-own').oninput = e => { pick = e.target.value.trim(); draw(); };
    body.querySelector('#mo-save').onclick = () => {
      if (!pick) return UI.toast('Pick one thing, however small');
      const by = body.querySelector('#mo-by').value || '09:00';
      all()[d] = { ...old, pick, by };
      Reminders.cfg('weekend').time = by;
      Game.award(`mornplan:${d}`, 10, 'Morning planned');
      App.commit();
      const h = `${+by.split(':')[0]}:${by.split(':')[1]}`;
      body.innerHTML = `<h2>That's sorted</h2><p style="margin-top:8px">${U.pretty(d)}, around ${h}: <b>${U.esc(pick)}</b>.</p>
        ${App.evenings.textPeople(`Hey! I'm trying to get out more on weekends. Keen for a coffee or a walk on ${U.parse(d).toLocaleDateString(undefined, { weekday: 'long' })} morning?`)}
        <button class="btn block" style="margin-top:16px" data-act="closeSheet">Done</button>`;
    };
  };

  App.act.mornStep = el => {
    const d = U.today(), m = all()[d] || (all()[d] = {});
    (m.steps || (m.steps = {}))[el.dataset.k] = true;
    U.buzz(30);
    Game.award(`morn:${d}:${el.dataset.k}`, 5, 'One step done');
    if (isUp(d)) {
      m.up = Date.now(); Game.award(`morn:${d}:up`, 20, 'You\'re up');
      const n = Object.keys(all()).filter(isUp).length;
      App.commit();
      return UI.celebrate({ title: 'You\'re up!', sub: `${m.pick ? `Next: ${U.esc(m.pick)}.` : 'Hardest part done.'} That's ${n} weekend morning${n === 1 ? '' : 's'} so far.`, icon: I.sun, button: m.pick ? 'Let\'s go' : 'Good morning' });
    }
    App.commit();
  };

  App.mornings = {
    /* Sat/Sun until 2pm: one step at a time. Fri/Sat from 3pm: plan tomorrow */
    card() {
      const d = U.today(), h = new Date().getHours(), m = all()[d] || {};
      if (weekend(d) && h >= 4 && h < 14 && !isUp(d)) {
        const i = STEPS.findIndex(x => !(m.steps || {})[x.id]), st = STEPS[i];
        return `<section class="sec"><div class="ecard flat"><span class="ecard-top"><span>Weekend morning</span><span>${i} of ${STEPS.length}</span></span><span class="ecard-name">${st.t}</span><span class="ecard-how">${st.s}</span>
          ${m.pick ? `<span class="ecard-tag">Then: ${U.esc(m.pick)}</span>` : ''}<button class="btn block" style="margin-top:12px;background:var(--on-signal);color:var(--signal);border-color:var(--on-signal)" data-act="mornStep" data-k="${st.id}">Done</button></div></section>`;
      }
      const t = U.addDays(d, 1);
      if (h >= 15 && weekend(t) && !(all()[t] || {}).pick) return `<section class="sec"><button class="card row" style="width:100%;text-align:left" data-act="mornPlan"><span class="grow"><span style="display:block;font-weight:700">What's worth getting up for tomorrow?</span><span class="small muted" style="display:block">Pick one small thing now. +10 XP</span></span>${chev()}</button></section>`;
      return '';
    },
    row() {
      const n = next(), p = (all()[n] || {}).pick;
      return `<button class="item compact" data-act="mornPlan"><span class="grow"><span class="t" style="display:block">Weekend mornings</span><span class="s" style="display:block">${p ? `${U.pretty(n)}: ${U.esc(p)}` : 'Plan something worth getting up for'}</span></span>${chev()}</button>`;
    },
    plannedTomorrow: () => !!(all()[U.addDays(U.today(), 1)] || {}).pick,
    up: () => isUp(U.today()),
    pick: () => (all()[U.today()] || {}).pick || ''
  };
})();
