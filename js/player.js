/* "Now Playing" workout player */
const Player = (() => {
  let P = null, timer = null, wake = null;
  const el = () => document.getElementById('player');
  const S = () => Store.state;

  function buildSteps(rt) {
    const steps = [];
    rt.exercises.forEach((x, ei) => {
      const ex = EX[x.exId]; if (!ex) return;
      for (let s = 0; s < x.sets; s++) {
        steps.push({ kind: 'work', ei, s, ex, target: x.target, sets: x.sets });
        steps.push({ kind: 'rest', secs: rt.rest || 30 });
      }
    });
    steps.pop();
    return steps;
  }
  const stepSecs = st => st.kind === 'rest' ? st.secs : st.ex.type === 'time' ? st.target : st.target * 3 * (st.ex.side ? 2 : 1);

  function start(rt) {
    if (P && !P.finished && !confirm('A workout is already playing. Start this one instead?')) { open(); return; }
    stop();
    P = { rt, steps: buildSteps(rt), i: 0, logged: {}, started: Date.now(), running: false, remain: 0, val: 0, finished: false, lastTick: 0 };
    if (!P.steps.length) { P = null; return; }
    enter(0);
    open();
    timer = setInterval(tick, 200);
    try { navigator.wakeLock && navigator.wakeLock.request('screen').then(w => wake = w).catch(() => { }); } catch (e) { }
  }
  function stop() {
    clearInterval(timer); timer = null;
    try { wake && wake.release(); } catch (e) { } wake = null;
  }

  function enter(i) {
    P.i = i;
    const st = P.steps[i];
    if (st.kind === 'rest') { P.remain = st.secs; P.running = true; }
    else if (st.ex.type === 'time') { P.remain = st.target; P.running = false; }
    else { P.val = P.logged[i] ?? st.target; P.running = false; }
    P.lastTick = Date.now();
    render();
  }

  function tick() {
    if (!P || P.finished) return;
    const now = Date.now(), dt = (now - P.lastTick) / 1000; P.lastTick = now;
    if (!P.running) { updateLive(); return; }
    const before = Math.ceil(P.remain);
    P.remain -= dt;
    const after = Math.ceil(P.remain);
    if (after !== before && after <= 3 && after > 0 && S().settings.sound) U.beep(660, .08);
    if (P.remain <= 0) {
      const st = P.steps[P.i];
      if (S().settings.sound) U.beep(st.kind === 'rest' ? 1046 : 880, .25);
      U.buzz(st.kind === 'rest' ? [60, 60, 60] : 120);
      if (st.kind === 'work') P.logged[P.i] = st.target;
      return next();
    }
    updateLive();
  }

  function next() { if (P.i < P.steps.length - 1) enter(P.i + 1); else finish(); }
  function prev() {
    let j = P.i - 1;
    while (j > 0 && P.steps[j].kind === 'rest') j--;
    if (j < 0) j = 0;
    delete P.logged[j];
    enter(j);
  }
  function complete() {
    const st = P.steps[P.i];
    if (st.kind !== 'work') return next();
    if (st.ex.type === 'time') P.logged[P.i] = Math.max(1, Math.round(st.target - Math.max(0, P.remain)));
    else P.logged[P.i] = P.val;
    U.buzz(30);
    next();
  }

  function remainingEst() {
    let s = P.steps[P.i].kind === 'rest' || P.steps[P.i].ex.type === 'time' ? Math.max(0, P.remain) : stepSecs(P.steps[P.i]);
    for (let j = P.i + 1; j < P.steps.length; j++) s += stepSecs(P.steps[j]);
    return s;
  }

  function updateLive() {
    if (!P) return;
    const t = document.getElementById('np-timer'); if (t) t.textContent = U.mmss(Math.ceil(P.remain));
    const e = document.getElementById('np-el'); if (e) e.textContent = U.mmss((Date.now() - P.started) / 1000);
    const r = document.getElementById('np-rem'); if (r) r.textContent = '-' + U.mmss(remainingEst());
    const pct = progress();
    document.querySelectorAll('.np-prog').forEach(b => b.style.width = (pct * 100).toFixed(1) + '%');
  }
  function progress() {
    const st = P.steps[P.i];
    const within = st.kind === 'rest' || st.ex.type === 'time' ? 1 - P.remain / stepSecs(st) : 0;
    return U.clamp((P.i + within) / P.steps.length, 0, 1);
  }

  function nextWork(i) { for (let j = i + 1; j < P.steps.length; j++) if (P.steps[j].kind === 'work') return P.steps[j]; return null; }

  function render() {
    if (!P) return;
    const root = el();
    if (P.finished) return renderFinish();
    const st = P.steps[P.i], rest = st.kind === 'rest';
    const ex = rest ? null : st.ex;
    const up = nextWork(P.i);
    const timed = rest || ex.type === 'time';
    root.style.setProperty('--hue', rest ? 'var(--teal)' : CATS[ex.cat].color);
    const mainIcon = !rest && ex.type === 'reps' ? I.check : P.running ? I.pause : I.play;
    root.innerHTML = `<div class="np">
      <div class="np-top">
        <button class="icon-btn" data-act="pMin" aria-label="Minimise" style="color:var(--cream)">${I.down}</button>
        <div><div class="from">Playing from ${P.rt.generated ? 'Hi-Fi mix' : 'your library'}</div><div class="rname">${U.esc(P.rt.name)}</div></div>
        <button class="icon-btn" data-act="pEnd" aria-label="End workout" style="color:var(--cream)">${I.close}</button>
      </div>
      <div class="np-art">${Art.cover(P.rt.cover || P.rt.id)}
        <div class="overlay" style="${timed ? 'background:rgba(0,0,0,.28)' : ''}">
          ${rest ? `<div class="breath"><div class="np-timer timer" id="np-timer" style="font-size:64px">${U.mmss(Math.ceil(P.remain))}</div></div>`
          : ex.type === 'time' ? `<div class="timer" id="np-timer">${U.mmss(Math.ceil(P.remain))}</div>`
          : `<div style="width:38%;color:#1b140b">${Art.glyph(ex.cat).replace('class="glyph"', 'class="glyph" style="width:100%;height:auto;aspect-ratio:1;border-radius:50%;box-shadow:0 10px 30px rgba(0,0,0,.35);--c:' + CATS[ex.cat].color + '"')}</div>`}
        </div>
      </div>
      <div class="np-meta">
        <div class="grow">
          <h1>${rest ? 'Rest &amp; <em>breathe</em>' : ex.name}</h1>
          <div class="s">${rest ? `In for 4, hold, out for 6${up ? ` · next: ${up.ex.name}` : ''}` : `Set ${st.s + 1} of ${st.sets} · ${CATS[ex.cat].name}${ex.side ? ' · each side' : ''}`}</div>
        </div>
        ${ex ? `<button class="icon-btn" data-act="exInfo" data-id="${ex.id}" style="color:var(--cream)" aria-label="How to"><span style="font-weight:700;font-family:var(--serif);font-size:22px;font-style:italic">i</span></button>` : ''}
      </div>
      ${!rest && ex.type === 'reps' ? `<div class="np-reps">
        <button data-act="pRep" data-d="-1" aria-label="Fewer">−</button>
        <div class="val">${P.val}<small>target ${st.target}${ex.side ? '/side' : ''}</small></div>
        <button data-act="pRep" data-d="1" aria-label="More">+</button></div>` : ''}
      <div class="scrub"><div class="bar"><i class="np-prog" style="width:${(progress() * 100).toFixed(1)}%"></i></div>
        <div class="times"><span id="np-el">${U.mmss((Date.now() - P.started) / 1000)}</span><span id="np-rem">-${U.mmss(remainingEst())}</span></div></div>
      <div class="controls">
        <button class="icon-btn" data-act="pPrev" aria-label="Previous">${I.prev}</button>
        <button class="main" data-act="pMain" aria-label="${!rest && ex.type === 'reps' ? 'Complete set' : P.running ? 'Pause' : 'Play'}">${mainIcon.replace('stroke="currentColor"', 'stroke="#1b140b"')}</button>
        <button class="icon-btn" data-act="pNext" aria-label="Skip">${I.next}</button>
      </div>
      ${up && !rest ? `<div class="upnext">${Art.glyph(up.ex.cat)}<div class="grow"><div class="eyebrow" style="color:rgba(244,236,220,.7)">Up next</div><div style="font-weight:600">${up.ex === ex ? `${up.ex.name} · set ${up.s + 1}` : up.ex.name}</div></div><span class="small" style="opacity:.75">${up.ex.type === 'time' ? up.target + 's' : up.target + ' reps'}</span></div>` : ''}
      ${ex ? `<p class="cue">${ex.cue}</p>` : `<p class="cue">Shake it out, sip some water. Tap ⏭ to skip the rest.</p>`}
    </div>`;
    renderMini();
  }

  function finish() {
    P.finished = true; P.running = false;
    stop();
    const ex = P.rt.exercises.map(x => ({ exId: x.exId, type: (EX[x.exId] || {}).type, done: [] }));
    const vals = Object.entries(P.logged);
    vals.forEach(([i, v]) => { const st = P.steps[i]; ex[st.ei].done.push(v); });
    const sets = vals.length;
    const reps = U.sum(ex.filter(e => e.type === 'reps').map(e => U.sum(e.done)));
    const duration = Math.round((Date.now() - P.started) / 1000);
    const pbs = ex.filter(e => e.done.length).map(e => ({ e, prev: Store.q.best(e.exId), now: Math.max(...e.done) })).filter(p => p.prev !== null && p.now > p.prev);
    P.summary = { sets, reps, duration, pbs, xp: 0 };
    if (sets > 0) {
      const xp = Math.min(150, 30 + sets * 4 + pbs.length * 10);
      S().workouts.push({ id: U.uid(), date: U.today(), ts: Date.now(), name: P.rt.name, routineId: P.rt.id, cover: P.rt.cover || P.rt.id, duration, sets, reps, exercises: ex.filter(e => e.done.length), xp });
      P.summary.xp = xp;
      Game.award(null, xp, 'Workout complete', '#d9622b');
      Store.save();
    }
    render();
  }
  function renderFinish() {
    const s = P.summary, root = el();
    root.style.setProperty('--hue', 'var(--mustard)');
    root.innerHTML = `<div class="np" style="justify-content:center;text-align:center">
      ${s.sets ? `<div style="width:200px;margin:0 auto">${Art.bigBurst('#e8a93a', '+' + s.xp)}</div>
      <div class="eyebrow" style="margin-top:16px;color:var(--cream)">That's a wrap</div>
      <h1 style="font-size:36px;margin-top:6px">Encore-worthy <em>performance</em></h1>
      <p class="muted" style="margin-top:8px">${U.esc(P.rt.name)}</p>
      <div class="grid3" style="margin-top:22px">
        <div class="stat" style="--c:var(--orange)"><div class="k">Time</div><div class="v">${U.mmss(s.duration)}</div></div>
        <div class="stat" style="--c:var(--teal)"><div class="k">Sets</div><div class="v">${s.sets}</div></div>
        <div class="stat" style="--c:var(--mustard)"><div class="k">Reps</div><div class="v">${s.reps}</div></div>
      </div>
      ${s.pbs.length ? `<div class="card" style="margin-top:12px;text-align:left"><div class="eyebrow" style="color:var(--mustard)">New personal bests</div>${s.pbs.map(p => `<div class="row" style="margin-top:8px">${Art.glyph(EX[p.e.exId].cat, true)}<div class="grow">${EX[p.e.exId].name}</div><b>${p.now}${p.e.type === 'time' ? 's' : ''}</b><span class="small muted">was ${p.prev}</span></div>`).join('')}</div>` : ''}`
      : `<div style="width:120px;margin:0 auto">${Art.burst('#79b1c2')}</div><h1 style="margin-top:16px">No sets logged</h1><p class="muted" style="margin-top:8px">No worries — even pressing play counts as showing up. Try a Quick 10 next time.</p>`}
      <button class="btn block" style="margin-top:24px" data-act="pDone">Done</button>
    </div>`;
    if (s.sets) UI.confetti(90);
  }

  function open() { if (!P) return; el().hidden = false; document.body.style.overflow = 'hidden'; render(); }
  function minimize() { el().hidden = true; document.body.style.overflow = ''; renderMini(); }
  function renderMini() {
    let m = document.getElementById('mini');
    if (!P || P.finished || !el().hidden) { if (m) m.remove(); return; }
    if (!m) { m = document.createElement('div'); m.id = 'mini'; document.body.appendChild(m); }
    const st = P.steps[P.i], rest = st.kind === 'rest';
    const timed = rest || st.ex.type === 'time';
    m.innerHTML = `<div class="thumb">${Art.cover(P.rt.cover || P.rt.id)}</div>
      <button class="grow" style="text-align:left;min-width:0" data-act="pOpen"><div style="font-weight:600;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${rest ? 'Rest' : st.ex.name}</div>
      <div class="tiny" style="opacity:.8">${U.esc(P.rt.name)}${timed ? ` · <span id="np-timer">${U.mmss(Math.ceil(P.remain))}</span>` : ` · set ${st.s + 1}/${st.sets}`}</div></button>
      ${timed ? `<button class="icon-btn" style="color:var(--cream)" data-act="pMain">${P.running ? I.pause : I.play}</button>` : `<button class="icon-btn" style="color:var(--cream)" data-act="pOpen">${I.right}</button>`}
      <div class="bar"><i class="np-prog" style="width:${(progress() * 100).toFixed(1)}%"></i></div>`;
  }

  App.act.pMain = () => {
    const st = P.steps[P.i];
    if (st.kind === 'work' && st.ex.type === 'reps') return complete();
    P.running = !P.running; P.lastTick = Date.now();
    if (P.running) U.beep(520, .05);
    el().hidden ? renderMini() : render();
  };
  App.act.pNext = () => {
    const st = P.steps[P.i];
    if (st.kind === 'work' && st.ex.type === 'time' && P.remain < st.target) P.logged[P.i] = Math.max(1, Math.round(st.target - P.remain));
    next();
  };
  App.act.pPrev = () => prev();
  App.act.pRep = el => { P.val = U.clamp(P.val + +el.dataset.d, 0, 999); const v = document.querySelector('.np-reps .val'); if (v) v.firstChild.textContent = P.val; };
  App.act.pMin = () => minimize();
  App.act.pOpen = () => open();
  App.act.pEnd = () => {
    const done = Object.keys(P.logged).length;
    if (done === 0) { if (!confirm('End this workout? Nothing has been logged yet.')) return; }
    else if (!confirm(`End workout now? Your ${done} completed set${done > 1 ? 's' : ''} will be saved.`)) return;
    finish();
  };
  App.act.pDone = () => {
    el().hidden = true; el().innerHTML = ''; document.body.style.overflow = '';
    P = null; renderMini();
    App.commit();
  };

  return { start, renderMini, get active() { return !!P; } };
})();
