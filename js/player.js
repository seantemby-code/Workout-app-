/* Workout player */
const Player = (() => {
  let P = null, timer = null, wake = null;
  const el = () => document.getElementById('player');
  const S = () => Store.state;

  function buildSteps(rt) {
    const steps = [];
    rt.exercises.forEach((x, ei) => {
      const ex = EX[x.exId]; if (!ex) return;
      for (let s = 0; s < x.sets; s++) {
        steps.push({ kind: 'work', ei, s, ex, target: x.target, sets: x.sets, phase: x.phase });
        steps.push({ kind: 'rest', secs: rt.rest || 30 });
      }
    });
    steps.pop();
    return steps;
  }
  const stepSecs = st => st.kind === 'rest' ? st.secs : st.ex.type === 'time' ? st.target : st.target * 3 * (st.ex.side ? 2 : 1);

  function keepAwake() { try { navigator.wakeLock && navigator.wakeLock.request('screen').then(w => wake = w).catch(() => { }); } catch (e) { } }
  function run() { clearInterval(timer); timer = setInterval(tick, 200); keepAwake(); }
  function start(rt) {
    if (P && !P.finished && !confirm('A workout is already playing. Start this one instead?')) { open(); return; }
    stop();
    P = { rt, steps: buildSteps(rt), i: 0, logged: {}, started: Date.now(), running: false, remain: 0, val: 0, finished: false, lastTick: 0 };
    if (!P.steps.length) { P = null; return; }
    enter(0);
    open();
    run();
  }
  function stop() {
    clearInterval(timer); timer = null;
    try { wake && wake.release(); } catch (e) { } wake = null;
    try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) { }
  }

  /* ---- survive a reload: the workout in progress is saved after every step ---- */
  const MAX_AGE = 12 * 3600e3;
  function persist() {
    if (!P || P.finished) return;
    S().player = {
      savedAt: Date.now(), elapsed: Date.now() - P.started, i: P.i, logged: P.logged,
      rt: { id: P.rt.id, name: P.rt.name, cover: P.rt.cover, rest: P.rt.rest, exercises: P.rt.exercises },
      steps: P.steps.map(st => st.kind === 'rest' ? { kind: 'rest', secs: st.secs } : { kind: 'work', ei: st.ei, s: st.s, exId: st.ex.id, target: st.target, sets: st.sets, phase: st.phase })
    };
    Store.save();
  }
  function forget() { if (S().player) { S().player = null; Store.save(); } }
  function saved() {
    const sv = S().player;
    if (!sv || P) return null;
    if (!sv.steps || !sv.rt || Date.now() - sv.savedAt > MAX_AGE || !sv.steps[sv.i]) return null;
    const st = sv.steps[sv.i], next = st.kind === 'work' ? st : sv.steps.slice(sv.i).find(x => x.kind === 'work');
    return { name: sv.rt.name, done: Object.keys(sv.logged || {}).length, next: next && EX[next.exId] ? EX[next.exId].name : '', ago: Math.round((Date.now() - sv.savedAt) / 60e3) };
  }
  function resume() {
    const sv = S().player;
    if (!saved()) return;
    const steps = sv.steps.map(st => st.kind === 'rest' ? { ...st } : { ...st, ex: EX[st.exId] });
    if (steps.some(st => st.kind === 'work' && !st.ex)) { forget(); return UI.toast('That workout can\'t be resumed'); }
    P = { rt: sv.rt, steps, i: 0, logged: { ...sv.logged }, started: Date.now() - (sv.elapsed || 0), running: false, remain: 0, val: 0, finished: false, lastTick: 0 };
    enter(Math.min(sv.i, steps.length - 1));
    P.running = false; // come back paused, even mid-rest
    open();
    run();
  }

  /* ---- spoken cues (optional): say what's next so you needn't look at the screen ---- */
  function say(text) {
    try {
      if (!S().settings.voice || !window.speechSynthesis) return;
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text); u.rate = 1; u.lang = navigator.language || 'en-AU';
      speechSynthesis.speak(u);
    } catch (e) { /* speech is optional */ }
  }
  function announceStep(st) {
    if (st.kind === 'rest') { const up = nextWork(P.i); return say(`Rest. ${st.secs} seconds.${up ? ` Next: ${up.ex.name}.` : ''}`); }
    const amount = st.ex.type === 'time' ? `${st.target} seconds` : `${st.target} reps${st.ex.side ? ' each side' : ''}`;
    say(`${st.ex.name}. Set ${st.s + 1} of ${st.sets}. ${amount}.`);
  }

  function enter(i) {
    P.i = i;
    const st = P.steps[i];
    if (st.kind === 'rest') { P.remain = st.secs; P.running = true; }
    else if (st.ex.type === 'time') { P.remain = st.target; P.running = false; }
    else { P.val = P.logged[i] ?? st.target; P.running = false; }
    P.lastTick = Date.now();
    render();
    announceStep(st);
    persist();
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
    const exIdx = rest ? (up ? up.ei : 0) : st.ei;
    const total = P.rt.exercises.length;
    const timed = rest || ex.type === 'time';
    const mainLabel = rest ? (P.running ? 'Pause' : 'Resume') : ex.type === 'reps' ? 'Done' : P.running ? 'Pause' : 'Start timer';
    let main;
    if (rest) main = `<div class="phase">Rest</div><h1>Breathe and recover</h1>
        <div class="np-big num" id="np-timer">${U.mmss(Math.ceil(P.remain))}</div>
        ${up ? `<div class="next-up">Next: <b>${up.ex.name}</b> · set ${up.s + 1} of ${up.sets}</div>` : ''}`;
    else if (ex.type === 'time') main = `<div class="phase">${st.phase ? st.phase + ' · ' : ''}Set ${st.s + 1} of ${st.sets}${ex.side ? ' · switch sides halfway' : ''}</div><h1>${ex.name}</h1>
        <div class="np-big num" id="np-timer">${U.mmss(Math.ceil(P.remain))}</div><div class="np-unit">${P.running ? 'Keep going' : 'Tap start when you\'re ready'}</div>`;
    else main = `<div class="phase">${st.phase ? st.phase + ' · ' : ''}Set ${st.s + 1} of ${st.sets}</div><h1>${ex.name}</h1>
        <div class="np-reps"><button data-act="pRep" data-d="-1" aria-label="One fewer rep">−</button><div class="np-big num" id="np-reps">${P.val}</div><button data-act="pRep" data-d="1" aria-label="One more rep">+</button></div>
        <div class="np-unit">reps${ex.side ? ' each side' : ''} · target ${st.target}</div>`;
    root.innerHTML = `<div class="np">
      <div class="np-top">
        <button class="icon-btn" data-act="pMin" aria-label="Minimise">${I.down}</button>
        <div class="title">${U.esc(P.rt.name)}<small>Exercise ${exIdx + 1} of ${total} · <span id="np-el">${U.mmss((Date.now() - P.started) / 1000)}</span></small></div>
        <button class="link-btn" data-act="pEnd">End</button>
      </div>
      <div class="bar sun"><i class="np-prog" style="width:${(progress() * 100).toFixed(1)}%"></i></div>
      <div class="np-main">${main}
        ${ex ? `<div class="cue">${ex.cue}</div>` : ''}
      </div>
      <div class="np-actions">
        <button class="btn block" data-act="${rest ? 'pNext' : 'pMain'}">${rest ? 'Skip rest' : mainLabel}</button>
        <div class="minor">
          <button class="link-btn" data-act="pPrev">Back</button>
          ${rest ? `<button class="link-btn" data-act="pMain">${P.running ? 'Pause' : 'Resume'}</button>` : '<button class="link-btn" data-act="pSwap">Swap exercise</button><button class="link-btn" data-act="pNext">Skip</button>'}
        </div>
      </div>
    </div>`;
    renderMini();
  }

  function finish() {
    P.finished = true; P.running = false;
    stop();
    const vals = Object.entries(P.logged).sort((a, b) => a[0] - b[0]);
    const ex = [];
    vals.forEach(([i, v]) => {
      const st = P.steps[i];
      let e = ex.find(x => x.exId === st.ex.id);
      if (!e) ex.push(e = { exId: st.ex.id, type: st.ex.type, done: [] });
      e.done.push(v);
    });
    const sets = vals.length;
    const reps = U.sum(ex.filter(e => e.type === 'reps').map(e => U.sum(e.done)));
    const duration = Math.round((Date.now() - P.started) / 1000);
    const pbs = ex.filter(e => e.done.length).map(e => ({ e, prev: Store.q.best(e.exId), now: Math.max(...e.done) })).filter(p => p.prev !== null && p.now > p.prev);
    P.summary = { sets, reps, duration, pbs, xp: 0 };
    if (sets > 0) {
      const xp = Math.min(150, 30 + sets * 4 + pbs.length * 10);
      S().workouts.push({ id: U.uid(), date: U.today(), ts: Date.now(), name: P.rt.name, routineId: P.rt.id, cover: P.rt.cover || P.rt.id, duration, sets, reps, exercises: ex.filter(e => e.done.length), xp });
      P.summary.xp = xp;
      Game.award(null, xp, 'Workout complete');
    }
    S().player = null;
    Store.save();
    say(sets ? 'Workout complete. Well done.' : 'Workout ended.');
    render();
  }
  function renderFinish() {
    const s = P.summary, root = el();
    root.innerHTML = `<div class="np" style="justify-content:center">
      <div class="np-main" style="flex:0">
      ${s.sets ? `<div style="width:84px;height:84px;margin:0 auto" class="check-done pop">${Art.sunCheck().replace('<svg', '<svg style="width:84px;height:84px"')}</div>
        <h1 style="margin-top:16px">Workout complete</h1>
        <p class="muted" style="margin-top:4px">${U.esc(P.rt.name)} · +${s.xp} XP</p>
        <div class="card inline-stats" style="margin-top:22px"><div><b>${U.mmss(s.duration)}</b><span>Time</span></div><div><b>${s.sets}</b><span>Sets</span></div><div><b>${s.reps}</b><span>Reps</span></div></div>
        ${s.pbs.length ? `<div class="card" style="margin-top:12px;text-align:left"><div class="eyebrow">New personal bests</div>${s.pbs.map(p => `<div class="row between" style="margin-top:8px"><span>${EX[p.e.exId].name}</span><span><b>${p.now}</b> <span class="small muted">was ${p.prev}</span></span></div>`).join('')}</div>` : ''}`
      : `<h1>No sets logged</h1><p class="muted" style="margin-top:6px">That's okay. Starting is the hardest part. Try a 10-minute workout next time.</p>`}
      </div>
      <button class="btn block" style="margin-top:28px" data-act="pDone">Done</button>
    </div>`;
  }

  function open() { if (!P) return; el().hidden = false; document.body.style.overflow = 'hidden'; render(); }
  function minimize() { el().hidden = true; document.body.style.overflow = ''; renderMini(); }
  function renderMini() {
    let m = document.getElementById('mini');
    const sv = !P && saved();
    if (!sv && (!P || P.finished || !el().hidden)) { if (m) m.remove(); return; }
    if (!m) { m = document.createElement('div'); m.id = 'mini'; document.body.appendChild(m); }
    if (sv) { // a workout was interrupted (app closed or reloaded): offer to pick it up, on any screen
      m.innerHTML = `<button class="grow" style="text-align:left;min-width:0;min-height:44px" data-act="pResume"><div style="font-weight:600;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">Workout paused: ${U.esc(sv.name)}</div>
        <div style="font-size:13px;opacity:.75">${sv.done} set${sv.done === 1 ? '' : 's'} done · tap to resume</div></button>
        <button class="icon-btn" data-act="pDiscard" aria-label="Discard the paused workout">${I.close}</button>`;
      return;
    }
    const st = P.steps[P.i], rest = st.kind === 'rest';
    const timed = rest || st.ex.type === 'time';
    m.innerHTML = `<button class="grow" style="text-align:left;min-width:0;min-height:44px" data-act="pOpen"><div style="font-weight:600;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${rest ? 'Rest' : st.ex.name}</div>
      <div style="font-size:13px;opacity:.75">${timed ? `<span id="np-timer">${U.mmss(Math.ceil(P.remain))}</span>` : `Set ${st.s + 1} of ${st.sets}`} · tap to open</div></button>
      ${timed ? `<button class="icon-btn" data-act="pMain" aria-label="${P.running ? 'Pause' : 'Start'}">${P.running ? I.pause : I.play}</button>` : ''}`;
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
  App.act.pRep = el => { P.val = U.clamp(P.val + +el.dataset.d, 0, 999); const v = document.getElementById('np-reps'); if (v) v.textContent = P.val; };
  /* swap the current exercise for another of the same kind, for the sets still to do */
  App.act.pSwap = () => {
    const st = P.steps[P.i];
    if (st.kind !== 'work') return;
    const L = LEVELS[S().settings.level] || LEVELS.beginner;
    const inUse = new Set(P.steps.filter(x => x.kind === 'work').map(x => x.ex.id));
    let pool = EXERCISES.filter(e => e.cat === st.ex.cat && !inUse.has(e.id));
    const easy = pool.filter(e => e.diff <= Math.max(L.diff, st.ex.diff));
    if (easy.length) pool = easy;
    if (!pool.length) return UI.toast('No other exercise of this kind to swap to');
    pool.sort((a, b) => Math.abs(a.diff - st.ex.diff) - Math.abs(b.diff - st.ex.diff));
    const body = UI.sheet(`<h2>Swap ${st.ex.name}</h2><p class="muted">Pick another ${CATS[st.ex.cat].name.toLowerCase()} exercise for the rest of this workout.</p>
      <div style="margin-top:14px">${pool.slice(0, 6).map(e => `<button class="opt" data-id="${e.id}"><span class="grow"><span class="t">${e.name}</span><span class="s">${['', 'Easy', 'Medium', 'Hard'][e.diff]} · ${e.cue}</span></span></button>`).join('')}</div>
      <button class="link-btn" style="width:100%;margin-top:8px" data-act="closeSheet">Keep ${st.ex.name}</button>`);
    body.querySelectorAll('.opt').forEach(b => b.onclick = () => {
      const ne = EX[b.dataset.id], target = Train.targetFor(ne, L);
      P.steps.forEach((x, j) => { if (j >= P.i && x.kind === 'work' && x.ei === st.ei) { x.ex = ne; x.target = target; delete P.logged[j]; } });
      UI.closeSheet();
      enter(P.i);
    });
  };
  App.act.pResume = () => resume();
  App.act.pDiscard = () => { if (!confirm('Discard the paused workout? Sets you finished won\'t be saved.')) return; forget(); App.refresh(); };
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
    forget();
    App.commit();
  };

  // the screen lock is dropped whenever the app is hidden: take it again on return, and save on the way out
  document.addEventListener('visibilitychange', () => {
    if (!P || P.finished) return;
    if (document.visibilityState === 'visible') keepAwake(); else persist();
  });
  window.addEventListener('pagehide', () => persist());

  return { start, renderMini, saved, resume, get active() { return !!P; } };
})();
