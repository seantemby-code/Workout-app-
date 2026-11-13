/* Workouts: generator, library, routine pages, builder */
const Train = (() => {
  const S = () => Store.state;

  function targetFor(ex, L) {
    let t = ex.base * L.mult;
    t = ex.type === 'time' ? Math.round(t / 5) * 5 : Math.round(t);
    const last = Store.q.lastPerf(ex.id);
    // progressive overload: beat your last performance by a little
    if (last && last >= t) t = Math.min(last + (ex.type === 'time' ? 5 : 1), Math.round(ex.base * 2.5));
    return Math.max(ex.type === 'time' ? 15 : 4, t);
  }

  function generate({ focus = 'full', minutes = 20, level = S().settings.level, seed = Date.now(), name, id }) {
    const r = U.rng(typeof seed === 'number' ? seed : U.hash(seed));
    const L = LEVELS[level] || LEVELS.beginner, F = FOCUS[focus] || FOCUS.full;
    const plans = focus === 'mobility' ? { 10: [5, 2], 20: [5, 3], 30: [5, 4], 45: [5, 6] } : { 10: [4, 2], 20: [5, 3], 30: [7, 3], 45: [8, 4] };
    const [n, sets] = plans[minutes] || plans[20];
    const used = new Set(), exercises = [];
    for (let i = 0; i < n; i++) {
      const cat = F.slots[i % F.slots.length];
      let pool = EXERCISES.filter(e => e.cat === cat && !used.has(e.id) && e.diff <= L.diff);
      if (!pool.length) pool = EXERCISES.filter(e => e.cat === cat && !used.has(e.id));
      if (!pool.length && focus !== 'mobility') pool = EXERCISES.filter(e => e.cat !== 'mobility' && !used.has(e.id) && e.diff <= L.diff);
      if (!pool.length) break;
      const weighted = pool.flatMap(e => e.diff === L.diff ? [e, e, e] : [e]);
      const ex = U.pick(weighted, r);
      used.add(ex.id);
      exercises.push({ exId: ex.id, sets, target: targetFor(ex, L) });
    }
    // warm-up before and stretches after (can be switched off on the Workout tab)
    if (focus !== 'mobility' && S().settings.warmup !== false) {
      const n2 = minutes >= 20 ? 2 : 1;
      const take = (ids, phase) => ids.filter(i => EX[i] && !used.has(i)).slice(0, n2).map(i => { used.add(i); return { exId: i, sets: 1, target: EX[i].type === 'time' ? 30 : 6, phase }; });
      const warm = take(['jacks', 'catcow', 'shadow_box'], 'Warm-up'), cool = take(['wgs', 'deep_squat', 'couch'], 'Cool-down');
      exercises.unshift(...warm); exercises.push(...cool);
    } else if (minutes >= 20 && focus !== 'mobility' && !used.has('jacks')) exercises.unshift({ exId: 'jacks', sets: 1, target: 30 });
    const rid = id || 'gen-' + U.uid();
    return { id: rid, cover: rid, name: name || `${minutes}-min ${F.name.toLowerCase()}`, exercises, rest: focus === 'mobility' ? 10 : L.rest, focus, minutes, generated: true };
  }

  function stats(rt) {
    let secs = 0, sets = 0;
    rt.exercises.forEach(x => {
      const ex = EX[x.exId]; if (!ex) return;
      const work = ex.type === 'time' ? x.target : x.target * 3 * (ex.side ? 2 : 1);
      secs += work * x.sets; sets += x.sets;
    });
    secs += Math.max(0, sets - 1) * (rt.rest || 30);
    return { secs, sets, min: Math.max(1, Math.round(secs / 60)), n: rt.exercises.length };
  }

  const target = (ex, x) => ex.type === 'time' ? `${x.target} sec` : `${x.target} reps${ex.side ? ' each side' : ''}`;
  const chev = I.right.replace('<svg', '<svg class="chev"');
  const routineRow = rt => {
    const st = stats(rt);
    return `<a class="item compact" href="#/routine/${rt.id}">${Art.badge(I.dumbbell, 'var(--move)', false, true)}<span class="grow"><span class="t" style="display:block">${U.esc(rt.name)}</span><span class="s" style="display:block">${st.n} exercises · about ${st.min} min</span></span>${chev}</a>`;
  };
  const exRow = x => {
    const ex = EX[x.exId]; if (!ex) return '';
    return `<button class="item compact" data-act="exInfo" data-id="${ex.id}">${Art.glyph(ex.cat, true)}<span class="grow"><span class="t" style="display:block">${ex.name}</span><span class="s" style="display:block">${x.phase ? x.phase + ' · ' : ''}${x.sets} × ${target(ex, x)}</span></span>${chev}</button>`;
  };

  /* ---------- Workout tab ---------- */
  App.views.train = () => {
    const ui = App.ui, s = S();
    return `
    <header class="page-head">
      <div><h1>Workout</h1><div class="muted" style="margin-top:2px">Bodyweight only. No equipment needed.</div></div>
      <a class="avatar" href="#/me" aria-label="Profile and settings">${U.esc((s.profile.name || 'S')[0].toUpperCase())}</a>
    </header>

    <div class="card">
      <h2>Quick start</h2>
      <div class="label">Length</div>
      <div class="seg">${[10, 20, 30, 45].map(m => `<button class="${ui.minutes === m ? 'on' : ''}" data-act="setUi" data-k="minutes" data-v="${m}" data-num="1">${m} min</button>`).join('')}</div>
      <div class="label">Focus</div>
      <div class="chips">${Object.entries(FOCUS).map(([k, v]) => `<button class="chip ${ui.focus === k ? 'on' : ''}" data-act="setUi" data-k="focus" data-v="${k}">${v.name}</button>`).join('')}</div>
      <div class="label">Level</div>
      <div class="seg">${Object.entries(LEVELS).map(([k, v]) => `<button class="${s.settings.level === k ? 'on' : ''}" data-act="setLevel" data-v="${k}">${v.name}</button>`).join('')}</div>
      <div class="row" style="margin-top:16px"><span class="grow"><span style="display:block;font-weight:600">Warm-up and cool-down</span><span class="small muted" style="display:block">A short warm-up first and stretches at the end</span></span><button class="switch ${s.settings.warmup !== false ? 'on' : ''}" data-act="toggleSetting" data-k="warmup" role="switch" aria-checked="${s.settings.warmup !== false}" aria-label="Warm-up and cool-down"></button></div>
      <button class="btn block" style="margin-top:20px" data-act="quickStart">Start workout</button>
      <button class="link-btn" style="width:100%;margin-top:4px" data-act="generate">See the exercises first</button>
    </div>

    <section class="sec">
      <div class="sec-head"><h2>My routines</h2><button data-act="newRoutine">New</button></div>
      ${s.routines.length ? `<div class="list">${s.routines.map(routineRow).join('')}</div>`
      : `<div class="card empty">No routines yet.<br>Build your own, or save a quick-start workout you liked.<br><button class="btn sm secondary" style="margin-top:12px" data-act="newRoutine">Build a routine</button></div>`}
    </section>

    <section class="sec">
      <div class="list">
        <a class="item compact" href="#/library">${Art.badge(I.library, 'var(--move)', false, true)}<span class="grow"><span class="t" style="display:block">Exercise library</span><span class="s" style="display:block">${EXERCISES.length} moves with how-to tips</span></span>${chev}</a>
        <a class="item compact" href="#/progress">${Art.badge(I.chart, 'var(--move)', false, true)}<span class="grow"><span class="t" style="display:block">Workout history</span><span class="s" style="display:block">${s.workouts.length} workout${s.workouts.length === 1 ? '' : 's'} so far</span></span>${chev}</a>
      </div>
    </section>`;
  };

  /* ---------- Routine page ---------- */
  App.views.routine = id => {
    const rt = App.findRoutine(id);
    if (!rt) return `<a class="back" href="#/train">${I.back} Workout</a><div class="card empty">This workout isn't available any more.</div>`;
    const st = stats(rt);
    const own = S().routines.includes(rt);
    const isTemp = App.temp && App.temp.id === rt.id;
    return `
    <a class="back" href="#/train">${I.back} Workout</a>
    <header style="margin:4px 0 16px">
      <h1>${U.esc(rt.name)}</h1>
      <div class="muted" style="margin-top:4px">${st.n} exercises · ${st.sets} sets · about ${st.min} min · ${rt.rest}s rest</div>
    </header>
    <button class="btn block" data-act="play" data-id="${rt.id}">Start</button>
    <div class="row" style="margin-top:8px;gap:8px">
      ${!own ? `<button class="btn sm secondary" data-act="saveRoutine" data-id="${rt.id}">Save to my routines</button>` : ''}
      ${isTemp ? `<button class="btn sm secondary" data-act="generate">Shuffle exercises</button>` : ''}
      ${own ? `<button class="btn sm secondary" data-act="editRoutine" data-id="${rt.id}">Edit</button><button class="btn sm danger" data-act="deleteRoutine" data-id="${rt.id}">Delete</button>` : ''}
    </div>
    <section class="sec"><div class="list">${rt.exercises.map(exRow).join('')}</div>
      <p class="fine" style="margin:10px 4px 0">Targets go up a little each time you beat them.</p></section>`;
  };

  /* ---------- Exercise library ---------- */
  App.views.library = () => {
    const cat = App.ui.exCat;
    return `
    <a class="back" href="#/train">${I.back} Workout</a>
    <h1 style="margin:4px 0 16px">Exercises</h1>
    <input class="input" id="lib-search" type="search" placeholder="Search exercises" value="${U.esc(App.ui.libQ || '')}" aria-label="Search exercises">
    <div class="chips scroll" style="margin:12px -16px 14px">
      <button class="chip ${cat === 'all' ? 'on' : ''}" data-act="setUi" data-k="exCat" data-v="all">All</button>
      ${Object.entries(CATS).map(([k, v]) => `<button class="chip ${cat === k ? 'on' : ''}" data-act="setUi" data-k="exCat" data-v="${k}">${v.name}</button>`).join('')}
    </div>
    <div class="list" id="lib-list"></div>`;
  };
  function libList() {
    const cat = App.ui.exCat, term = (App.ui.libQ || '').trim().toLowerCase();
    const list = EXERCISES.filter(e => (cat === 'all' || e.cat === cat) && (!term || e.name.toLowerCase().includes(term)));
    const el = document.getElementById('lib-list');
    if (el) el.innerHTML = list.map(ex => {
      const pb = Store.q.best(ex.id);
      return `<button class="item compact" data-act="exInfo" data-id="${ex.id}">${Art.glyph(ex.cat, true)}<span class="grow"><span class="t" style="display:block">${ex.name}</span><span class="s" style="display:block">${CATS[ex.cat].name} · ${['', 'Easy', 'Medium', 'Hard'][ex.diff]}${pb ? ` · best ${pb}${ex.type === 'time' ? ' sec' : ''}` : ''}</span></span>${chev}</button>`;
    }).join('') || '<div class="empty">No exercises match.</div>';
  }
  App.views.library.mount = () => {
    libList();
    const inp = document.getElementById('lib-search');
    if (inp) inp.oninput = () => { App.ui.libQ = inp.value; libList(); };
  };

  /* ---------- Actions ---------- */
  App.act.setUi = el => { App.ui[el.dataset.k] = el.dataset.num ? +el.dataset.v : el.dataset.v; App.refresh(); };
  App.act.setLevel = el => { S().settings.level = el.dataset.v; Store.save(); App.refresh(); };
  App.act.generate = () => {
    App.temp = generate({ focus: App.ui.focus, minutes: App.ui.minutes });
    App.go('routine/' + App.temp.id);
  };
  App.act.play = el => { const rt = App.findRoutine(el.dataset.id); if (rt) Player.start(rt); };
  App.act.saveRoutine = el => {
    const rt = App.findRoutine(el.dataset.id); if (!rt) return;
    const copy = JSON.parse(JSON.stringify(rt));
    copy.id = 'r-' + U.uid(); copy.saved = true; copy.createdAt = Date.now(); delete copy.sub;
    S().routines.unshift(copy);
    UI.toast('Saved to my routines');
    Store.save();
    App.go('routine/' + copy.id);
  };
  App.act.deleteRoutine = el => {
    if (!confirm('Delete this routine?')) return;
    S().routines = S().routines.filter(r => r.id !== el.dataset.id);
    Store.save(); App.go('train');
  };
  App.act.exInfo = el => {
    const ex = EX[el.dataset.id]; if (!ex) return;
    const pb = Store.q.best(ex.id), last = Store.q.lastPerf(ex.id), u = ex.type === 'time' ? ' sec' : ' reps';
    UI.sheet(`<h2>${ex.name}</h2><div class="muted">${CATS[ex.cat].name} · ${['', 'Easy', 'Medium', 'Hard'][ex.diff]}${ex.side ? ' · each side' : ''}</div>
      <p style="margin:16px 0;line-height:1.55">${ex.cue}</p>
      <div class="card inline-stats"><div><b>${pb ?? '–'}</b><span>Best${pb ? u : ''}</span></div><div><b>${last ?? '–'}</b><span>Last time</span></div><div><b>${ex.base}</b><span>Typical${u}</span></div></div>
      <button class="btn block secondary" style="margin-top:16px" data-act="closeSheet">Close</button>`);
  };

  /* ---------- Builder ---------- */
  App.act.newRoutine = () => { App.builder = { name: '', rest: 30, exercises: [], cat: 'all', q: '' }; renderBuilder(); };
  App.act.editRoutine = el => {
    const rt = App.findRoutine(el.dataset.id); if (!rt) return;
    App.builder = { id: rt.id, name: rt.name, rest: rt.rest, exercises: rt.exercises.map(x => ({ ...x })), cat: 'all', q: '' };
    renderBuilder();
  };
  function renderBuilder() {
    const b = App.builder;
    const html = `<h2>${b.id ? 'Edit routine' : 'New routine'}</h2>
      <label class="field" style="margin-top:14px"><span>Name</span><input class="input" id="b-name" maxlength="40" placeholder="e.g. Morning routine" value="${U.esc(b.name)}"></label>
      <div class="label">Rest between sets</div>
      <div class="seg">${[15, 30, 45, 60, 90].map(v => `<button class="${b.rest === v ? 'on' : ''}" data-act="bRest" data-v="${v}">${v}s</button>`).join('')}</div>
      <div class="label">Exercises (${b.exercises.length})</div>
      ${b.exercises.length ? `<div class="list">${b.exercises.map((x, i) => {
        const ex = EX[x.exId];
        return `<div class="item" style="flex-wrap:wrap;row-gap:8px"><span class="grow"><span class="t" style="display:block">${ex.name}</span></span>
          <button class="icon-btn" data-act="bMove" data-i="${i}" data-d="-1" aria-label="Move up" style="transform:rotate(90deg)">${I.back}</button>
          <button class="icon-btn" data-act="bRm" data-i="${i}" aria-label="Remove">${I.trash}</button>
          <div class="row" style="width:100%;gap:10px">
            <span class="small muted">Sets</span><div class="stepper"><button data-act="bNum" data-i="${i}" data-f="sets" data-d="-1" aria-label="Fewer sets">−</button><b>${x.sets}</b><button data-act="bNum" data-i="${i}" data-f="sets" data-d="1" aria-label="More sets">+</button></div>
            <span class="small muted">${ex.type === 'time' ? 'Sec' : 'Reps'}</span><div class="stepper"><button data-act="bNum" data-i="${i}" data-f="target" data-d="-1" aria-label="Less">−</button><b>${x.target}</b><button data-act="bNum" data-i="${i}" data-f="target" data-d="1" aria-label="More">+</button></div>
          </div></div>`;
      }).join('')}</div>` : '<div class="note-card">No exercises yet. Add some below.</div>'}
      <div class="label">Add exercises</div>
      <input class="input" id="b-search" type="search" placeholder="Search exercises" value="${U.esc(b.q)}">
      <div class="chips scroll" style="margin:10px -16px">${[['all', 'All'], ...Object.entries(CATS).map(([k, v]) => [k, v.name])].map(([k, n]) => `<button class="chip ${b.cat === k ? 'on' : ''}" data-act="bCat" data-v="${k}">${n}</button>`).join('')}</div>
      <div class="list" id="b-results"></div>
      <div style="position:sticky;bottom:-24px;padding:14px 0 8px;background:var(--bg)">
        <button class="btn block" data-act="bSave" ${b.exercises.length ? '' : 'disabled'}>Save routine</button></div>`;
    const body = document.querySelector('#sheet-root .sheet-body') ? UI.sheetBody() : UI.sheet('');
    const scroll = body.parentElement.scrollTop;
    body.innerHTML = html;
    body.parentElement.scrollTop = scroll;
    body.querySelector('#b-name').oninput = e => { App.builder.name = e.target.value; };
    body.querySelector('#b-search').oninput = e => { App.builder.q = e.target.value; renderResults(); };
    renderResults();
  }
  function renderResults() {
    const b = App.builder, term = b.q.trim().toLowerCase();
    const list = EXERCISES.filter(e => (b.cat === 'all' || e.cat === b.cat) && (!term || e.name.toLowerCase().includes(term)));
    const el = document.getElementById('b-results');
    if (el) el.innerHTML = list.map(ex => `<button class="item compact" data-act="bAdd" data-id="${ex.id}"><span class="grow"><span class="t" style="display:block">${ex.name}</span><span class="s" style="display:block">${CATS[ex.cat].name}</span></span><span class="btn sm secondary" aria-hidden="true">Add</span></button>`).join('') || '<div class="empty">No exercises match.</div>';
  }
  App.act.bAdd = el => {
    const ex = EX[el.dataset.id];
    App.builder.exercises.push({ exId: ex.id, sets: 3, target: targetFor(ex, LEVELS[S().settings.level] || LEVELS.beginner) });
    UI.toast(`Added ${ex.name}`);
    renderBuilder();
  };
  App.act.bRm = el => { App.builder.exercises.splice(+el.dataset.i, 1); renderBuilder(); };
  App.act.bMove = el => {
    const i = +el.dataset.i, j = i + +el.dataset.d, a = App.builder.exercises;
    if (j < 0 || j >= a.length) return;
    [a[i], a[j]] = [a[j], a[i]]; renderBuilder();
  };
  App.act.bNum = el => {
    const x = App.builder.exercises[+el.dataset.i], f = el.dataset.f, ex = EX[x.exId];
    const step = f === 'target' && ex.type === 'time' ? 5 : 1;
    x[f] = U.clamp(x[f] + step * +el.dataset.d, 1, f === 'sets' ? 10 : 300);
    renderBuilder();
  };
  App.act.bRest = el => { App.builder.rest = +el.dataset.v; renderBuilder(); };
  App.act.bCat = el => { App.builder.cat = el.dataset.v; renderBuilder(); };
  App.act.bSave = () => {
    const b = App.builder; if (!b.exercises.length) return;
    const name = b.name.trim() || `My Routine ${S().routines.length + 1}`;
    let rt;
    if (b.id) { rt = S().routines.find(r => r.id === b.id); Object.assign(rt, { name, rest: b.rest, exercises: b.exercises }); }
    else {
      rt = { id: 'r-' + U.uid(), name, rest: b.rest, exercises: b.exercises, createdAt: Date.now(), focus: 'custom' };
      rt.cover = rt.id;
      S().routines.unshift(rt);
      Game.award('routine:' + rt.id, 15, 'New routine');
    }
    UI.closeSheet();
    App.commit();
    App.go('routine/' + rt.id);
  };

  return { generate, stats, targetFor };
})();
