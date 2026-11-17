/* Coping tools for cravings and hard days, built on CBT and relapse prevention:
   1. Permission thoughts: name the thought that "allows" a drink, answer it in your own words
      (CBT cognitive restructuring; permission-giving beliefs).
   2. Urge rating before and after: proof that cravings fade (urge surfing, self-efficacy).
   3. Body check (HALT): hungry, angry, anxious, lonely, tired, each with a matching fix
      (interoceptive awareness).
   4. The day after: a short plan after a day over your limit
      (relapse prevention; avoids the "abstinence violation" / what-the-hell effect). */
(() => {
  const S = () => Store.state, q = Store.q;

  const HALT = [
    { id: 'hungry', name: 'Hungry', fix: 'Eat something now: fruit, a muesli bar, nuts or a proper meal. Hunger makes cravings much stronger.' },
    { id: 'angry', name: 'Angry or frustrated', fix: 'Move the feeling out of your body: walk fast for 5 minutes, or write down what annoyed you, then close the notebook.' },
    { id: 'anxious', name: 'Anxious or stressed', fix: 'Breathe slowly for 3 minutes. Then write down the one thing worrying you most, and one small next step.' },
    { id: 'lonely', name: 'Lonely', fix: 'Put on a podcast, show or audiobook with voices you like, or go somewhere with people around, like a café or park.' },
    { id: 'tired', name: 'Tired', fix: 'Rest: lie down for 15 minutes with low light, or have a cup of tea and plan an early night.' }
  ];
  const THOUGHTS = [
    { id: 'earned', text: 'I\'ve earned it after today', eg: 'I have earned something good. A drink takes it away from tomorrow morning. A good dinner or a bath is a better reward.' },
    { id: 'one', text: 'Just one won\'t hurt', eg: 'One usually turns into more for me. If I want a nice drink, I can make an alcohol-free one in my favourite glass.' },
    { id: 'switch', text: 'I need it to switch off from work', eg: 'I can switch off another way: shower, comfy clothes and my plan. The wine only switches me off for an hour.' },
    { id: 'tomorrow', text: 'I\'ll start again tomorrow', eg: 'Tomorrow is easier if I start tonight. Future me will be glad I didn\'t.' },
    { id: 'already', text: 'I\'ve already had one, so it doesn\'t matter', eg: 'One drink is one drink. Stopping now still means better sleep and a clearer morning.' },
    { id: 'nothing', text: 'There\'s nothing else to do tonight', eg: 'I can pick something absorbing: a game, a build, cooking something new, or a walk.' }
  ];
  const CHANGES = [
    'Eat something before I leave work',
    'Take the route that avoids the shop',
    'Have an alcohol-free drink ready at home',
    'Plan something absorbing for the evening',
    'Tap "Having a craving?" as soon as it starts',
    'Go to bed earlier tonight',
    'Don\'t keep wine at home this week'
  ];

  const thoughts = () => S().thoughts || (S().thoughts = {});
  const urges = () => S().urges || (S().urges = []);
  const lapses = () => S().lapses || (S().lapses = []);
  const thoughtText = id => (THOUGHTS.find(t => t.id === id) || {}).text || (thoughts()[id] || {}).text || '';
  const haltName = id => (HALT.find(h => h.id === id) || {}).name || id;
  const avg1 = a => (Math.round(U.avg(a) * 10) / 10).toString();
  const chev = () => I.right.replace('<svg', '<svg class="chev"');

  /* ---------- building blocks other screens use ---------- */
  const scale = (id, val) => `<div class="scale" id="${id}" role="group" aria-label="Craving strength from 1 to 10">${Array.from({ length: 10 }, (_, i) => i + 1).map(n => `<button data-v="${n}" class="${val === n ? 'on' : ''}" aria-pressed="${val === n}">${n}</button>`).join('')}</div>
    <div class="scale-ends"><span>1 = barely there</span><span>10 = strongest</span></div>`;
  const haltChips = (id, sel = []) => `<div class="chips" id="${id}">${HALT.map(h => `<button class="chip wrapchip ${sel.includes(h.id) ? 'on' : ''}" data-h="${h.id}" aria-pressed="${sel.includes(h.id)}">${h.name}</button>`).join('')}</div>
    <div class="halt-fixes" aria-live="polite">${haltFixes(sel)}</div>`;
  function haltFixes(sel) {
    if (!sel.length) return '';
    return `<div class="list" style="margin-top:12px">${HALT.filter(h => sel.includes(h.id)).map(h => `<div class="item compact" style="align-items:flex-start"><span class="grow"><span class="t" style="display:block">${h.name}</span><span class="s" style="display:block;white-space:normal">${h.fix}</span></span></div>`).join('')}</div>`;
  }
  /* wire HALT chips inside a container; cb gets the new selection */
  function bindHalt(root, id, sel, cb) {
    const box = root.querySelector('#' + id); if (!box) return;
    box.onclick = e => {
      const b = e.target.closest('[data-h]'); if (!b) return;
      const h = b.dataset.h, i = sel.indexOf(h);
      i < 0 ? sel.push(h) : sel.splice(i, 1);
      b.classList.toggle('on', i < 0); b.setAttribute('aria-pressed', i < 0);
      box.nextElementSibling.innerHTML = haltFixes(sel);
      cb && cb(sel);
    };
  }
  function bindScale(root, id, cb) {
    const box = root.querySelector('#' + id); if (!box) return;
    box.onclick = e => {
      const b = e.target.closest('[data-v]'); if (!b) return;
      box.querySelectorAll('button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
      cb(+b.dataset.v);
    };
  }
  /* your own answers, most used first */
  const answers = () => Object.entries(thoughts()).filter(([, t]) => t.reply).sort((a, b) => (b[1].count || 0) - (a[1].count || 0));

  /* "Cravings fade" summary from your own ratings */
  function urgeStats() {
    const rated = urges().filter(u => u.before && u.after).slice(-20);
    if (rated.length < 2) return null;
    const mins = rated.filter(u => u.mins > 0 && u.mins < 120).map(u => u.mins);
    return { n: rated.length, before: avg1(rated.map(u => u.before)), after: avg1(rated.map(u => u.after)), mins: mins.length ? Math.round(U.avg(mins)) : 0 };
  }
  function haltTop() {
    const c = {}, list = urges().filter(u => u.halt && u.halt.length).slice(-30);
    list.forEach(u => u.halt.forEach(h => { c[h] = (c[h] || 0) + 1; }));
    const top = Object.entries(c).sort((a, b) => b[1] - a[1])[0];
    return top && top[1] >= 2 ? { name: haltName(top[0]).toLowerCase(), n: top[1], of: list.length } : null;
  }
  const statsLine = st => `Across your last ${st.n} rated cravings, the strength went from <b>${st.before}</b> to <b>${st.after}</b> out of 10${st.mins ? `, in about ${st.mins} minutes` : ''}. Cravings pass.`;

  App.coping = {
    HALT, THOUGHTS, scale, haltChips, bindHalt, bindScale, answers, urgeStats,
    /* the Alcohol page section: patterns + your answers */
    section() {
      const st = urgeStats(), top = haltTop(), ans = answers();
      const lp = lapses().filter(l => l.change).slice(-1)[0];
      return `<section class="sec">
        <div class="sec-head"><h2>Your cravings</h2><button data-act="urge">Having one now?</button></div>
        <div class="card">
          ${st ? `<p>${statsLine(st)}</p>` : '<p class="small muted">Rate each craving from 1 to 10 at the start and again at the end. After two, you\'ll see how much they drop, in your own numbers.</p>'}
          ${top ? `<p class="small" style="margin-top:10px">Most common before a craving: <b>${top.name}</b> (${top.n} of ${top.of} times). Check this one first.</p>` : ''}
          ${lp ? `<p class="small muted" style="margin-top:10px">Your last plan after a hard day: ${U.esc(lp.change)}.</p>` : ''}
        </div>
      </section>
      <section class="sec">
        <div class="sec-head"><h2>Your answers</h2><button data-act="thoughtEdit">Add</button></div>
        ${ans.length ? `<div class="list">${ans.map(([id, t]) => `<button class="item" data-act="thoughtEdit" data-id="${U.esc(id)}" style="align-items:flex-start"><span class="grow" style="text-align:left"><span class="s" style="display:block;white-space:normal">When my brain says "${U.esc(thoughtText(id))}"</span><span class="t" style="display:block;white-space:normal;margin-top:2px">${U.esc(t.reply)}</span></span>${chev()}</button>`).join('')}</div>`
        : '<div class="card"><p class="small muted">Cravings come with a thought that gives you permission, like "I\'ve earned it". Write an answer to it once, and the app shows it to you the next time that thought comes up.</p><button class="btn sm secondary" style="margin-top:10px" data-act="thoughtEdit">Write my first answer</button></div>'}
      </section>`;
    },
    /* shown on Way home's SOS sheet */
    sosAnswers() {
      const a = answers().slice(0, 2);
      return a.length ? `<div class="label">Your answers</div><div class="list">${a.map(([id, t]) => `<div class="item compact" style="align-items:flex-start"><span class="grow"><span class="s" style="display:block;white-space:normal">"${U.esc(thoughtText(id))}"</span><span class="t" style="display:block;white-space:normal">${U.esc(t.reply)}</span></span></div>`).join('')}</div>` : '';
    },
    /* ask "how strong is it now?", then save the craving and show the drop */
    askAfter
  };

  /* ---------- 1–3: the craving flow ---------- */
  const newDraft = () => ({ start: Date.now(), before: 0, halt: [], thought: null, need: null });
  const draft = () => S().urgeDraft;

  App.act.urge = el => {
    const s = S();
    s.delayUntil = 0;
    const keep = el && el.dataset && el.dataset.keep && s.urgeDraft && Date.now() - s.urgeDraft.start < 3 * 3600e3;
    if (!keep) s.urgeDraft = newDraft();
    Store.save();
    UI.sheet('<div id="urge-step"></div>');
    step(keep ? 4 : 1);
  };

  function step(n) {
    const box = document.getElementById('urge-step'); if (!box) return;
    const d = draft(), st = urgeStats();
    const head = `<p class="fine" style="margin-bottom:6px">Step ${n} of 4</p>`;
    const nav = (next, label = 'Next') => `<button class="btn block" style="margin-top:20px" data-next="${next}">${label}</button>
      ${n > 1 ? `<button class="link-btn" style="width:100%;margin-top:4px" data-next="${n - 1}">Back</button>` : '<button class="link-btn" style="width:100%;margin-top:4px" data-act="closeSheet">Close</button>'}`;
    if (n === 1) {
      box.innerHTML = `${head}<h2>Having a craving?</h2><p class="muted">How strong is it right now? Tap a number.</p>
        <div style="margin-top:14px">${scale('u-before', d.before)}</div>
        ${st ? `<div class="note-card" style="margin-top:14px">${statsLine(st)}</div>` : ''}
        ${nav(2, d.before ? 'Next' : 'Skip')}`;
      bindScale(box, 'u-before', v => { d.before = v; Store.save(); setTimeout(() => step(2), 180); });
    } else if (n === 2) {
      box.innerHTML = `${head}<h2>Check your body</h2><p class="muted">A craving is often a body need in disguise. Tap any that are true right now.</p>
        <div style="margin-top:14px">${haltChips('u-halt', d.halt)}</div>
        ${nav(3, d.halt.length ? 'Next' : 'None of these')}`;
      bindHalt(box, 'u-halt', d.halt, sel => { Store.save(); box.querySelector('[data-next="3"]').textContent = sel.length ? 'Next' : 'None of these'; });
    } else if (n === 3) {
      const cur = d.thought, saved = cur && thoughts()[cur], preset = THOUGHTS.find(t => t.id === cur);
      const custom = Object.entries(thoughts()).filter(([id]) => id.indexOf('c-') === 0);
      box.innerHTML = `${head}<h2>What is your brain telling you?</h2><p class="muted">Pick the thought that is giving you permission to drink.</p>
        <div class="chips" id="u-th" style="margin-top:14px">${[...THOUGHTS.map(t => [t.id, t.text]), ...custom.map(([id, t]) => [id, t.text])].map(([id, tx]) => `<button class="chip wrapchip ${cur === id ? 'on' : ''}" data-t="${U.esc(id)}" aria-pressed="${cur === id}">${U.esc(tx)}</button>`).join('')}<button class="chip wrapchip ${cur === 'new' ? 'on' : ''}" data-t="new">Something else</button></div>
        <div id="u-reply">${cur === 'new' ? `<label class="field" style="margin-top:14px"><span>The thought, in your words</span><input class="input" id="u-newth" maxlength="80" placeholder="e.g. Everyone else gets to relax"></label>` : ''}
        ${cur ? saved && saved.reply ? `<div class="note-card" style="margin-top:14px"><b>Your answer</b>${U.esc(saved.reply)}</div><button class="link-btn" id="u-change">Change my answer</button>`
          : `<label class="field" style="margin-top:14px"><span>Your answer to it</span><textarea class="input" id="u-ans" rows="3" maxlength="200" style="padding:10px 12px;min-height:84px;resize:vertical" placeholder="Write what you would say to a friend who said this.">${saved && saved.reply ? U.esc(saved.reply) : ''}</textarea></label>
             ${preset ? `<button class="link-btn" id="u-eg">Use an example answer</button>` : ''}` : ''}</div>
        ${nav(4, cur ? 'Next' : 'Skip')}`;
      box.querySelector('#u-th').onclick = e => {
        const b = e.target.closest('[data-t]'); if (!b) return;
        saveReply(box); d.thought = d.thought === b.dataset.t ? null : b.dataset.t; Store.save(); step(3);
      };
      const eg = box.querySelector('#u-eg'); if (eg) eg.onclick = () => { box.querySelector('#u-ans').value = preset.eg; };
      const ch = box.querySelector('#u-change'); if (ch) ch.onclick = () => { thoughts()[cur].reply = ''; Store.save(); step(3); };
    } else {
      const plans = S().plans, need = d.need && NEEDS.find(x => x.id === d.need);
      const ans = d.thought && thoughts()[d.thought] && thoughts()[d.thought].reply;
      box.innerHTML = `${head}<h2>Now let it pass</h2><p class="muted">Cravings peak and fade within 15 to 20 minutes. Pick one way to get through it.</p>
        ${ans ? `<div class="note-card" style="margin-top:14px"><b>Your answer</b>${U.esc(ans)}</div>` : ''}
        ${d.halt.length ? `<div class="note-card" style="margin-top:10px"><b>First</b>${HALT.filter(h => d.halt.includes(h.id)).map(h => h.fix).join('<br>')}</div>` : ''}
        ${plans.length ? `<div class="label">Your plans</div><div class="note-card small">${plans.map(p => `If ${U.esc(p.when)}, then I'll ${U.esc(p.then)}.`).join('<br>')}</div>` : ''}
        <button class="btn block" style="margin-top:20px" data-act="urgeBreathe">Breathe through it · 3 min</button>
        <button class="btn block secondary" style="margin-top:8px" data-act="urgeDelay">Wait 20 minutes</button>
        <div class="label">Or try something instead. What would the drink do for you?</div>
        <div class="chips" id="u-need">${NEEDS.map(x => `<button class="chip ${d.need === x.id ? 'on' : ''}" data-n="${x.id}" aria-pressed="${d.need === x.id}">${x.name}</button>`).join('')}</div>
        <div id="u-swaps">${need ? swaps(need) : ''}</div>
        <button class="btn block secondary" style="margin-top:16px" data-act="urgeDone">It has already passed</button>
        <button class="link-btn" style="width:100%;margin-top:4px" data-next="3">Back</button>`;
      box.querySelector('#u-need').onclick = e => {
        const b = e.target.closest('[data-n]'); if (!b) return;
        d.need = b.dataset.n; Store.save();
        box.querySelectorAll('#u-need .chip').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
        box.querySelector('#u-swaps').innerHTML = swaps(NEEDS.find(x => x.id === d.need));
      };
    }
    box.querySelectorAll('[data-next]').forEach(b => b.onclick = () => { if (n === 3) saveReply(box); step(+b.dataset.next); });
  }
  const swaps = n => `<div class="list" style="margin-top:10px">${n.swaps.map(w => `<div class="item compact"><span class="grow small" style="white-space:normal">${w}</span></div>`).join('')}</div>`;

  /* save the typed answer (and a new custom thought) on step 3 */
  function saveReply(box) {
    const d = draft(); if (!d || !d.thought) return;
    const nt = box.querySelector('#u-newth'), ans = box.querySelector('#u-ans');
    if (d.thought === 'new') {
      const text = nt && nt.value.trim();
      if (!text) { d.thought = null; Store.save(); return; }
      const id = 'c-' + U.uid();
      thoughts()[id] = { text, reply: '', count: 0 };
      d.thought = id;
    }
    const t = thoughts()[d.thought] || (thoughts()[d.thought] = { reply: '', count: 0 });
    if (ans && ans.value.trim()) {
      const first = !t.reply;
      t.reply = ans.value.trim();
      if (first) Game.award(`answer:${d.thought}`, 10, 'Answered a craving thought');
    }
    Store.save();
  }

  App.act.urgeDelay = () => {
    const s = S();
    if (!s.urgeDraft) s.urgeDraft = newDraft();
    s.delayUntil = Date.now() + 20 * 60e3;
    Store.save(); UI.closeSheet();
    UI.toast('Timer set. Do something else for 20 minutes.');
    App.refresh();
  };

  /* end of a craving: ask how strong it is now (if it was rated at the start), then save */
  App.act.urgeDone = () => {
    const s = S(), d = s.urgeDraft;
    s.delayUntil = 0;
    const rec = { ts: Date.now(), date: U.today(), need: d ? d.need : null, before: d ? d.before : 0, halt: d ? d.halt : [], thought: d ? d.thought : null, mins: d ? Math.round((Date.now() - d.start) / 60e3) : 0 };
    s.urgeDraft = null; Store.save();
    if (rec.before) askAfter(rec); else saveUrge(rec, 0);
  };

  function askAfter(rec, title = 'The craving has passed') {
    const body = UI.sheet(`<h2>${title}</h2><p class="muted">You rated it <b>${rec.before}</b> at the start. How strong is it now?</p>
      <div style="margin-top:14px">${scale('u-after', 0)}</div>
      <button class="link-btn" style="width:100%;margin-top:12px" id="u-skip">Skip</button>`);
    bindScale(body, 'u-after', v => setTimeout(() => saveUrge(rec, v), 180));
    body.querySelector('#u-skip').onclick = () => saveUrge(rec, 0);
  }

  function saveUrge(rec, after) {
    const today = U.today();
    const n = urges().filter(u => u.date === today).length;
    if (after) rec.after = after;
    if (rec.thought && thoughts()[rec.thought]) { thoughts()[rec.thought].count = (thoughts()[rec.thought].count || 0) + 1; thoughts()[rec.thought].last = today; }
    urges().push(rec);
    UI.closeSheet();
    if (rec.source !== 'wayhome') {
      if (n < 3) Game.award(`urge:${today}:${n}`, 20, 'Craving beaten');
      else UI.toast('Well done. That takes strength.');
    }
    App.commit();
    if (after && rec.before) {
      const st = urgeStats();
      setTimeout(() => UI.toast(after < rec.before ? `It went from ${rec.before} to ${after}.${st ? ` On average yours drop from ${st.before} to ${st.after}.` : ''}` : 'Thanks for rating it. If it is still strong, try another tool, or wait 20 minutes.'), 1600);
    }
  }

  /* add or edit an answer from the Alcohol page */
  App.act.thoughtEdit = el => {
    const id = el && el.dataset && el.dataset.id;
    const t = id && thoughts()[id];
    const preset = THOUGHTS.find(x => x.id === id);
    const free = THOUGHTS.filter(x => !(thoughts()[x.id] && thoughts()[x.id].reply));
    const body = UI.sheet(`<h2>${id ? 'Your answer' : 'Answer a craving thought'}</h2>
      ${id ? `<p class="muted">When my brain says "${U.esc(thoughtText(id))}"</p>`
        : `<p class="muted">Pick a thought you get, or write your own.</p><div class="chips" id="te-th" style="margin-top:12px">${free.map(x => `<button class="chip wrapchip" data-t="${x.id}" aria-pressed="false">${x.text}</button>`).join('')}</div>
           <label class="field" style="margin-top:12px"><span>Or a thought in your words</span><input class="input" id="te-new" maxlength="80" placeholder="e.g. Everyone else gets to relax"></label>`}
      <label class="field" style="margin-top:14px"><span>Your answer to it</span><textarea class="input" id="te-ans" rows="3" maxlength="200" style="padding:10px 12px;min-height:84px;resize:vertical" placeholder="Write what you would say to a friend who said this.">${t ? U.esc(t.reply || '') : ''}</textarea></label>
      ${preset ? `<button class="link-btn" id="te-eg">Use an example answer</button>` : ''}
      <button class="btn block" style="margin-top:16px" id="te-save">Save</button>
      ${id ? '<button class="btn block danger" style="margin-top:8px" id="te-del">Delete</button>' : ''}
      <button class="link-btn" style="width:100%;margin-top:4px" data-act="closeSheet">Cancel</button>`);
    let pick = id || null;
    const th = body.querySelector('#te-th');
    if (th) th.onclick = e => {
      const b = e.target.closest('[data-t]'); if (!b) return;
      pick = b.dataset.t;
      th.querySelectorAll('.chip').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
      const p = THOUGHTS.find(x => x.id === pick);
      body.querySelector('#te-ans').placeholder = p ? `e.g. ${p.eg}` : '';
    };
    const eg = body.querySelector('#te-eg'); if (eg) eg.onclick = () => { body.querySelector('#te-ans').value = preset.eg; };
    body.querySelector('#te-save').onclick = () => {
      const ans = body.querySelector('#te-ans').value.trim(), nw = body.querySelector('#te-new');
      let key = pick;
      if (!id && nw && nw.value.trim()) { key = 'c-' + U.uid(); thoughts()[key] = { text: nw.value.trim(), reply: '', count: 0 }; }
      if (!key) return UI.toast('Pick a thought or write one');
      if (!ans) return UI.toast('Write your answer first');
      const rec = thoughts()[key] || (thoughts()[key] = { reply: '', count: 0 });
      const first = !rec.reply; rec.reply = ans;
      UI.closeSheet();
      if (first) Game.award(`answer:${key}`, 10, 'Answered a craving thought');
      App.commit();
    };
    const del = body.querySelector('#te-del');
    if (del) del.onclick = () => { if (!confirm('Delete this answer?')) return; delete thoughts()[id]; UI.closeSheet(); App.commit(); };
  };

  /* ---------- 4: the day after a hard day ---------- */
  /* the most recent of the last 2 days that went over the daily max (or broke a planned alcohol-free day) */
  App.coping.lapseDay = () => {
    const s = S(), lim = s.settings.dayLimit;
    for (const back of [1, 2]) {
      const d = U.addDays(U.today(), -back), n = s.drinks[d];
      if (!(n > 0)) continue;
      const over = (lim > 0 && n > lim) || q.plannedDry(d);
      if (over && !lapses().some(l => l.day === d)) return d;
    }
    return null;
  };
  App.coping.todayChange = () => {
    const l = lapses().filter(x => x.date === U.today() && x.change).slice(-1)[0];
    return l ? l.change : '';
  };
  App.coping.lapseCard = () => {
    const d = App.coping.lapseDay(); if (!d) return '';
    const n = S().drinks[d], when = d === U.addDays(U.today(), -1) ? 'Yesterday' : U.pretty(d);
    return `<section class="sec"><div class="card">
      <div style="font-weight:700">${when} was a harder day</div>
      <p class="small muted" style="margin-top:4px">You logged ${n} drink${n === 1 ? '' : 's'}${q.plannedDry(d) ? ' on a planned alcohol-free day' : `, over your ${S().settings.dayLimit}-a-day max`}. One day doesn't undo your progress. Take 1 minute to plan today.</p>
      <div class="row" style="gap:8px;margin-top:12px"><button class="btn sm" data-act="lapse" data-day="${d}">Plan today</button><button class="btn sm secondary" data-act="lapseSkip" data-day="${d}">Not now</button></div>
    </div></section>`;
  };
  App.act.lapseSkip = el => { lapses().push({ day: el.dataset.day, date: U.today(), skipped: true }); Store.save(); App.refresh(); };

  App.act.lapse = el => {
    const day = el.dataset.day, s = S();
    const L = { day, why: [...(s.drinkWhy[day] || [])], thought: null, change: '', plan: '' };
    UI.sheet('<div id="lapse-step"></div>');
    const render = n => {
      const box = document.getElementById('lapse-step'); if (!box) return;
      const head = `<p class="fine" style="margin-bottom:6px">Step ${n} of 3</p>`;
      if (n === 1) {
        box.innerHTML = `${head}<h2>What happened before?</h2><p class="muted">No judgement. Noticing what led to it is how you plan for next time. Tap any that fit.</p>
          <div class="chips" id="lp-why" style="margin-top:14px">${TRIGGERS.map(t => `<button class="chip ${L.why.includes(t.id) ? 'on' : ''}" data-v="${t.id}" aria-pressed="${L.why.includes(t.id)}">${t.name}</button>`).join('')}</div>
          <div class="label">Did a thought give you permission? (optional)</div>
          <div class="chips" id="lp-th">${THOUGHTS.map(t => `<button class="chip wrapchip ${L.thought === t.id ? 'on' : ''}" data-v="${t.id}" aria-pressed="${L.thought === t.id}">${t.text}</button>`).join('')}</div>
          <button class="btn block" style="margin-top:20px" id="lp-next">Next</button>
          <button class="link-btn" style="width:100%;margin-top:4px" data-act="closeSheet">Close</button>`;
        box.querySelector('#lp-why').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; const v = b.dataset.v, i = L.why.indexOf(v); i < 0 ? L.why.push(v) : L.why.splice(i, 1); b.classList.toggle('on', i < 0); b.setAttribute('aria-pressed', i < 0); };
        box.querySelector('#lp-th').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; L.thought = L.thought === b.dataset.v ? null : b.dataset.v; box.querySelectorAll('#lp-th .chip').forEach(x => { const on = x.dataset.v === L.thought; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); };
        box.querySelector('#lp-next').onclick = () => render(2);
      } else if (n === 2) {
        const t = L.thought && thoughts()[L.thought];
        box.innerHTML = `${head}<h2>One thing to try differently</h2><p class="muted">Pick one. One small change is easier to keep than many.</p>
          ${L.thought ? `<div class="note-card" style="margin-top:14px"><b>"${U.esc(thoughtText(L.thought))}"</b>${t && t.reply ? `Your answer: ${U.esc(t.reply)}` : 'Tip: write an answer to this thought in Alcohol → Your answers, so it\'s ready next time.'}</div>` : ''}
          <div class="chips" id="lp-ch" style="margin-top:14px">${CHANGES.map(c => `<button class="chip wrapchip ${L.change === c ? 'on' : ''}" data-v="${U.esc(c)}" aria-pressed="${L.change === c}">${c}</button>`).join('')}</div>
          <label class="field" style="margin-top:12px"><span>Or in your words</span><input class="input" id="lp-own" maxlength="80" value="${CHANGES.includes(L.change) ? '' : U.esc(L.change)}" placeholder="e.g. Leave work 10 minutes earlier"></label>
          <button class="btn block" style="margin-top:20px" id="lp-next">Next</button>
          <button class="link-btn" style="width:100%;margin-top:4px" id="lp-back">Back</button>`;
        box.querySelector('#lp-ch').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; L.change = b.dataset.v; box.querySelector('#lp-own').value = ''; box.querySelectorAll('#lp-ch .chip').forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); };
        const own = () => { const v = box.querySelector('#lp-own').value.trim(); if (v) L.change = v; };
        box.querySelector('#lp-next').onclick = () => { own(); if (!L.change) return UI.toast('Pick one change, or write your own'); render(3); };
        box.querySelector('#lp-back').onclick = () => { own(); render(1); };
      } else {
        const lim = s.settings.dayLimit;
        box.innerHTML = `${head}<h2>Today's plan</h2><p class="muted">Decide now, while it's easy. Today will be:</p>
          <div class="stack" style="margin-top:14px">
            <button class="btn block ${L.plan === 'dry' ? '' : 'secondary'}" data-p="dry">Alcohol-free</button>
            ${lim > 0 ? `<button class="btn block ${L.plan === 'limit' ? '' : 'secondary'}" data-p="limit">No more than ${lim} drink${lim === 1 ? '' : 's'}</button>` : ''}
          </div>
          <button class="link-btn" style="width:100%;margin-top:8px" id="lp-back">Back</button>`;
        box.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { L.plan = b.dataset.p; save(); });
        box.querySelector('#lp-back').onclick = () => render(2);
      }
    };
    const save = () => {
      const today = U.today();
      lapses().push({ day, date: today, ts: Date.now(), why: L.why, thought: L.thought, change: L.change, plan: L.plan });
      if (L.why.length) s.drinkWhy[day] = [...new Set([...(s.drinkWhy[day] || []), ...L.why])];
      if (L.plan === 'dry') { s.dryPlanDates = s.dryPlanDates || []; if (!s.dryPlanDates.includes(today)) s.dryPlanDates.push(today); }
      Game.award(`lapse:${day}`, 15, 'Planned after a hard day');
      const dry = q.totals().dry;
      UI.sheet(`<div class="center"><h2>Your plan is saved</h2></div>
        <div class="note-card" style="margin-top:14px"><b>Today</b>${L.plan === 'dry' ? 'Alcohol-free.' : `No more than ${s.settings.dayLimit} drink${s.settings.dayLimit === 1 ? '' : 's'}.`} Your change: ${U.esc(L.change)}.</div>
        <p style="margin-top:14px">One day doesn't undo your progress.${dry ? ` You've had ${dry} alcohol-free day${dry === 1 ? '' : 's'} so far, and every one of them still counts.` : ''} You'll see your change on Today and on Way home.</p>
        <button class="btn block" style="margin-top:18px" data-act="closeSheet">Done</button>`);
      App.commit();
    };
    render(1);
  };
})();
