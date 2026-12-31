/* Tonight: two things for the trip home.
   1. Tonight's number: while stepping down, decide before the shop and buy only that much.
      Used by Way home when S().mode isn't 'normal' (stopping altogether isn't the aim then).
   2. Hello: a short written check-in when you get in, leading to a person, a photo or a card. */
(() => {
  const S = () => Store.state, q = Store.q;
  const half = n => Math.round(n * 2) / 2;
  const usual = () => {
    const r = S().ready || {};
    if (S().mode === 'plan') return S().gpPlan.dayMax || Math.max(.5, Math.floor(q.limit() / (r.days || 7) * 2) / 2);
    return r.perDay || 0;
  };
  const saved = () => (S().tonight || {})[U.today()];
  const number = () => saved() ?? usual();
  const about = n => n > 0 ? `That's about ${Math.round(n * 100)}ml of wine (a bottle is about 7.5 drinks), or ${half(n / 1.4)} full-strength 375ml beers.` : 'Nothing to buy tonight.';
  const bigDrop = n => usual() >= 4 && n < usual() * .7;

  App.act.tnSet = el => {
    const t = S().tonight || (S().tonight = {});
    t[U.today()] = U.clamp(half(number() + +el.dataset.d), 0, 40); App.commit();
  };
  App.act.tnShop = () => UI.sheet(`<h2>Tonight's number is ${number()}</h2><p style="margin-top:8px">${about(number())}</p>
    <div class="note-card" style="margin-top:14px"><b>In the shop</b>Buy only that much. No spare for tomorrow, even if two is cheaper. Then pick up one nice thing that isn't alcohol.</div>
    <button class="btn block" style="margin-top:16px" data-act="tnDone" data-ok="1">I bought what I planned</button>
    <button class="btn block secondary" style="margin-top:8px" data-act="tnDone" data-ok="0">I bought more</button>
    <button class="link-btn" style="width:100%;margin-top:4px" data-act="urgeBreathe">Breathe for 3 minutes first</button>`);
  App.act.tnDone = el => {
    const d = U.today(), ok = el.dataset.ok === '1', trips = S().trips || (S().trips = []);
    if (!trips.some(t => t.date === d)) trips.push({ date: d, ok, pace: true, number: number(), ts: Date.now() });
    Game.award(`trip:${d}`, ok ? 30 : 5, ok ? 'Stuck to tonight\'s number' : 'Honest check-in');
    UI.closeSheet(); App.commit();
    if (!ok) UI.toast('Thanks for being honest. Put the extra away before you sit down.');
  };

  App.tonight = {
    on: () => S().mode !== 'normal',
    block: () => usual() || saved() !== undefined ? `<div class="card" style="margin-bottom:12px"><div style="font-weight:700">Tonight's number</div>
      <div class="counter" style="margin-top:8px"><button class="round-btn" data-act="tnSet" data-d="-0.5" aria-label="Half a drink fewer">−</button><div class="big" aria-live="polite">${number()}</div><button class="round-btn" data-act="tnSet" data-d="0.5" aria-label="Half a drink more">+</button></div>
      <p class="small muted center">${about(number())}</p>
      ${bigDrop(number()) ? '<p class="small" style="margin-top:10px"><b>That\'s a big drop from your usual.</b> Smaller steps are safer.</p>' : ''}
      ${S().mode === 'plan' && number() > usual() ? `<p class="small" style="margin-top:10px">Your plan works out at about ${usual()} a night this week.</p>` : ''}</div>`
      : '<button class="btn block secondary" style="margin-bottom:12px" data-act="rdUsual">Set what\'s usual for you first</button>',
    buttons: () => `<button class="btn block" data-act="tnDone" data-ok="1">I stuck to tonight's number</button>
      <button class="link-btn" style="width:100%;margin-top:4px" data-act="tnDone" data-ok="0">I bought more</button>`
  };

  /* ---------- hello ---------- */
  const MOODS = {
    good: ['Good', 'Love that. Worth keeping a bit of it.'],
    okay: ['Okay', 'Okay is a perfectly good kind of day.'],
    flat: ['Flat or lonely', 'Quiet evenings can feel long. You don\'t have to fill the whole night, just the next half hour.'],
    rough: ['Rough', 'Sorry it was a hard one. Food and a shower first. Everything else can wait.'],
    dark: ['Really dark', '']
  };
  App.act.hello = () => {
    const nm = S().profile.name, body = UI.sheet(`<h2>Hey${nm && nm !== 'Friend' ? ` ${U.esc(nm)}` : ''}. How was today?</h2><p class="muted">No right answer.</p>
      <div class="stack" style="margin-top:16px">${Object.entries(MOODS).map(([k, m]) => `<button class="btn block secondary" data-m="${k}">${m[0]}</button>`).join('')}</div>`);
    body.querySelectorAll('[data-m]').forEach(b => b.onclick = () => {
      const m = b.dataset.m; (S().hello || (S().hello = {}))[U.today()] = m;
      if (m === 'dark') {
        Store.save(); App.refresh();
        body.innerHTML = `<h2>I'm glad you said so</h2><p style="margin-top:8px">You don't have to get through tonight on your own. Talking to a person can help, even if you're not sure what to say.</p>
          <a class="btn block" style="margin-top:16px" href="tel:131114">Call Lifeline 13 11 14</a>
          <a class="btn block secondary" style="margin-top:8px" href="sms:0477131114">Text Lifeline 0477 13 11 14</a>
          <p style="margin-top:14px">If you might hurt yourself or you're in danger, call <a href="tel:000" style="font-weight:700;text-decoration:underline">000</a>. These numbers are for Australia.</p>
          ${App.evenings.textPeople('Hey, I\'m having a hard night. Can you talk?')}<button class="link-btn" style="width:100%;margin-top:8px" data-act="closeSheet">Close</button>`;
        return;
      }
      Game.award(`hello:${U.today()}`, 10, 'Checked in'); App.commit();
      const low = m === 'flat' || m === 'rough';
      body.innerHTML = `<h2>${MOODS[m][1]}</h2><p class="muted" style="margin-top:6px">Pick one thing for now:</p>
        <div class="stack" style="margin-top:14px"><button class="btn block" data-act="evDeal">Deal me a card</button>
        ${App.nice.has() ? '' : '<button class="btn block secondary" data-act="niceAdd">Save one nice thing from today</button>'}
        ${low && Object.keys(S().nice || {}).some(d => d !== U.today()) ? '<button class="btn block secondary" data-act="niceMemory">Show me a good memory</button>' : ''}</div>
        ${App.evenings.textPeople('Hey! Just got home and thought of you. How was your day?')}
        ${low ? '<p class="small muted" style="margin-top:14px">Want to talk to someone? Lifeline is there day and night: <a href="tel:131114" style="font-weight:700;text-decoration:underline">13 11 14</a>.</p>' : ''}
        <button class="link-btn" style="width:100%;margin-top:4px" data-act="closeSheet">Just wanted to say hi</button>`;
    });
  };
  App.hello = {
    due: () => new Date().getHours() >= 16 && !(S().hello || {})[U.today()],
    card: () => `<section class="sec"><button class="card row" style="width:100%;text-align:left" data-act="hello"><span class="grow"><span style="display:block;font-weight:700">Home? Say hello</span><span class="small muted" style="display:block">How was today? Then one nice idea for tonight</span></span>${I.right.replace('<svg', '<svg class="chev"')}</button></section>`
  };
})();
