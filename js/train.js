/* Workouts: generator, library, routine pages, builder */
const Train = (() => {
  const S = () => Store.state;
  const HUE = { full: 'var(--teal)', upper: 'var(--orange)', lower: 'var(--mustard)', core: 'var(--rose)', hiit: 'var(--olive)', mobility: 'var(--sky)', custom: 'var(--plum)' };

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
    if (minutes >= 20 && focus !== 'mobility' && !used.has('jacks')) exercises.unshift({ exId: 'jacks', sets: 1, target: 30 });
    const rid = id || 'gen-' + U.uid();
    return { id: rid, cover: rid, name: name || `${U.pick(MIX_WORDS, r)} ${F.name}`, exercises, rest: focus === 'mobility' ? 10 : L.rest, focus, minutes, generated: true };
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

  let mixDay = null;
  function dailyMixes() {
    const d = U.today();
    if (mixDay !== d) {
      App.mixes = {}; mixDay = d;
      const rot = ['upper', 'lower', 'core', 'hiit'][U.hash(d) % 4];
      const defs = [
        { name: 'Sunrise Flow', focus: 'full', minutes: 20, sub: 'Full body, fresh each day' },
        { name: 'Midday Session', focus: rot, minutes: 20, sub: `${FOCUS[rot].name} focus` },
        { name: 'Quick 10', focus: U.hash(d + 'q') % 2 ? 'hiit' : 'full', minutes: 10, sub: 'Short on time? Start here.' },
        { name: 'Wind-down Stretch', focus: 'mobility', minutes: 10, sub: 'Loosen up before bed' },
        { name: 'The Long Arc', focus: 'full', minutes: 30, sub: 'A full, unhurried session' }
      ];
      defs.forEach((m, i) => {
        const id = `mix-${d}-${i}`;
        App.mixes[id] = { ...generate({ ...m, seed: id, id }), sub: m.sub, cover: `mixart-${i}-${d}` };
      });
    }
    return Object.values(App.mixes);
  }

  const albumCard = rt => {
    const st = stats(rt);
    return `<button class="album" data-act="go" data-to="routine/${rt.id}">
      <div class="cover">${Art.cover(rt.cover || rt.id, rt.name.length < 18 ? rt.name : '', rt.generated ? `${st.min} min` : '')}</div>
      <div class="t">${U.esc(rt.name)}</div><div class="s">${U.esc(rt.sub || `${st.n} exercises · ${st.min} min`)}</div></button>`;
  };
  const routineRow = rt => {
    const st = stats(rt);
    return `<button class="li" data-act="go" data-to="routine/${rt.id}"><div class="thumb">${Art.cover(rt.cover || rt.id)}</div>
      <div class="grow"><div class="t">${U.esc(rt.name)}</div><div class="s">${rt.saved ? 'Saved session' : 'Routine'} · ${st.n} exercises · ~${st.min} min</div></div></button>`;
  };
  const target = (ex, x) => ex.type === 'time' ? `${x.target}s` : `${x.target} reps${ex.side ? ' / side' : ''}`;
  const exRow = (x, i) => {
    const ex = EX[x.exId]; if (!ex) return '';
    return `<button class="li" data-act="exInfo" data-id="${ex.id}"><span class="idx">${i + 1}</span>${Art.glyph(ex.cat, true)}
      <div class="grow"><div class="t">${ex.name}</div><div class="s">${x.sets} × ${target(ex, x)} · ${CATS[ex.cat].name}</div></div></button>`;
  };

  /* ---------- Train tab ---------- */
  App.views.train = () => {
    const ui = App.ui, s = S();
    const mixes = dailyMixes();
    const lib = s.routines;
    const cat = ui.exCat;
    const exList = EXERCISES.filter(e => cat === 'all' || e.cat === cat);
    const hist = s.workouts.slice(-6).reverse();
    return `
    <header class="hero" style="--hue:var(--orange)">
      <div class="hero-top"><div><div class="eyebrow">Bodyweight · anywhere</div><h1 style="margin-top:6px">Move</h1></div><a class="avatar" href="#/me">${U.esc((s.profile.name || 'H')[0].toUpperCase())}</a></div>
      <div class="card" style="margin-top:18px;background:rgba(0,0,0,.25)">
        <div class="label">Focus</div>
        <div class="chips">${Object.entries(FOCUS).map(([k, v]) => `<button class="chip ${ui.focus === k ? 'on' : ''}" data-act="setUi" data-k="focus" data-v="${k}">${v.name}</button>`).join('')}</div>
        <div class="label">Time</div>
        <div class="chips">${[10, 20, 30, 45].map(m => `<button class="chip ${ui.minutes === m ? 'on' : ''}" data-act="setUi" data-k="minutes" data-v="${m}" data-num="1">${m} min</button>`).join('')}</div>
        <div class="label">Level</div>
        <div class="chips">${Object.entries(LEVELS).map(([k, v]) => `<button class="chip ${s.settings.level === k ? 'on' : ''}" data-act="setLevel" data-v="${k}">${v.name}</button>`).join('')}</div>
        <button class="btn block" style="margin-top:16px" data-act="generate">${I.shuffle.replace('<svg', '<svg width="20" height="20"')} Compose a session</button>
      </div>
    </header>

    <section class="sec">
      <div class="sec-head"><h2>Today’s <em>sessions</em></h2></div>
      <div class="shelf">${mixes.map(albumCard).join('')}</div>
    </section>

    <section class="sec">
      <div class="sec-head"><h2>Your library</h2><button class="link" data-act="newRoutine">+ New routine</button></div>
      <div class="list">
        <button class="li" data-act="newRoutine"><div class="glyph" style="--c:var(--card-3);color:var(--mustard)">${I.plus}</div><div class="grow"><div class="t">Build a routine</div><div class="s">Pick your tracks, set your reps</div></div></button>
        ${lib.map(routineRow).join('')}
      </div>
    </section>

    ${hist.length ? `<section class="sec"><div class="sec-head"><h2>Recent sessions</h2></div><div class="list">
      ${hist.map(w => `<div class="li"><div class="thumb">${Art.cover(w.cover || w.name)}</div><div class="grow"><div class="t">${U.esc(w.name)}</div>
        <div class="s">${U.ago(w.date)} · ${Math.max(1, Math.round(w.duration / 60))} min · ${w.sets} sets · <span style="color:var(--mustard)">+${w.xp} XP</span></div></div></div>`).join('')}
    </div></section>` : ''}

    <section class="sec">
      <div class="sec-head"><h2>Exercise library</h2><span class="small muted">${EXERCISES.length} moves</span></div>
      <div class="chips scroll" style="margin-bottom:10px">
        <button class="chip ${cat === 'all' ? 'on' : ''}" data-act="setUi" data-k="exCat" data-v="all">All</button>
        ${Object.entries(CATS).map(([k, v]) => `<button class="chip ${cat === k ? 'on' : ''}" data-act="setUi" data-k="exCat" data-v="${k}">${v.name}</button>`).join('')}
      </div>
      <div class="list">${exList.map(ex => {
        const pb = Store.q.best(ex.id);
        return `<button class="li" data-act="exInfo" data-id="${ex.id}">${Art.glyph(ex.cat)}<div class="grow"><div class="t">${ex.name}</div>
          <div class="s">${CATS[ex.cat].name} · ${'●'.repeat(ex.diff)}${'○'.repeat(3 - ex.diff)}${pb ? ` · PB ${pb}${ex.type === 'time' ? 's' : ''}` : ''}</div></div><span class="icon-btn">${I.right}</span></button>`;
      }).join('')}</div>
    </section>`;
  };

  /* ---------- Routine (playlist) page ---------- */
  App.views.routine = id => {
    const rt = App.findRoutine(id);
    if (!rt) return `<div class="sec"><div class="empty">${I.library}This session has drifted out of view.<br><br><a class="btn sm" href="#/train">Back to Train</a></div></div>`;
    const st = stats(rt);
    const own = S().routines.includes(rt);
    const hue = HUE[rt.focus] || HUE.custom;
    const plays = S().workouts.filter(w => w.routineId === rt.id).length;
    return `<div style="position:relative">
      <button class="back" data-act="back" aria-label="Back">${I.back}</button>
      <header class="hero" style="--hue:${hue};padding-top:calc(58px + var(--safe-t))">
        <div class="playlist-hero">
          <div class="cover">${Art.cover(rt.cover || rt.id, rt.name.length < 18 ? rt.name : '', rt.generated ? `${st.min} min` : '')}</div>
          <div>
            <div class="eyebrow">${rt.generated && !own ? 'Today’s session' : own && rt.saved ? 'Saved session' : 'Routine'}</div>
            <h1 style="margin-top:6px">${U.esc(rt.name)}</h1>
            <p class="sub">${st.n} exercises · ${st.sets} sets · about ${st.min} min${plays ? ` · done ${plays}×` : ''}</p>
          </div>
        </div>
      </header>
      <div class="actions">
        ${!own ? `<button class="icon-btn" data-act="saveRoutine" data-id="${rt.id}" title="Save to library">${I.heart}</button>` : `<button class="icon-btn on" title="In your library">${I.heartFill}</button>`}
        ${App.temp && App.temp.id === rt.id ? `<button class="icon-btn" data-act="generate" title="Recompose">${I.shuffle}</button>` : ''}
        ${own ? `<button class="icon-btn" data-act="editRoutine" data-id="${rt.id}" title="Edit">${I.edit}</button><button class="icon-btn" data-act="deleteRoutine" data-id="${rt.id}" title="Delete">${I.trash}</button>` : ''}
        <div class="grow"></div>
        <button class="play-btn" data-act="play" data-id="${rt.id}" aria-label="Play">${I.play}</button>
      </div>
      <section class="sec"><div class="list">${rt.exercises.map(exRow).join('')}</div>
        <p class="small dim" style="margin-top:14px">${rt.rest}s rest between sets. Targets adapt to your last performance — beat them and they grow.</p>
      </section>
    </div>`;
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
    UI.toast('Saved to your library', '#8fc9c0');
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
    const pb = Store.q.best(ex.id), last = Store.q.lastPerf(ex.id), u = ex.type === 'time' ? 's' : ' reps';
    UI.sheet(`<div class="row">${Art.glyph(ex.cat)}<div class="grow"><div class="eyebrow">${CATS[ex.cat].name} · ${['', 'Easy', 'Medium', 'Hard'][ex.diff]}</div><h2>${ex.name}</h2></div></div>
      <p style="margin:16px 0;line-height:1.55">${ex.cue}</p>
      <div class="grid2"><div class="stat" style="--c:${CATS[ex.cat].color}"><div class="k">Personal best</div><div class="v">${pb ?? '—'}<small>${pb ? u : ''}</small></div></div>
      <div class="stat" style="--c:${CATS[ex.cat].color}"><div class="k">Last time</div><div class="v">${last ?? '—'}<small>${last ? u : ''}</small></div></div></div>
      <p class="small muted" style="margin-top:12px">Default target: ${ex.base}${u}${ex.side ? ' per side' : ''}</p>
      <button class="btn block dark" style="margin-top:18px" data-act="closeSheet">Close</button>`);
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
    const html = `<h2>${b.id ? 'Edit routine' : 'New routine'}</h2><p class="small muted">Choose your moves, set your reps, make it yours.</p>
      <label class="field" style="margin-top:14px"><span>Name</span><input class="input" id="b-name" maxlength="40" placeholder="e.g. Morning Side A" value="${U.esc(b.name)}"></label>
      <div class="label">Rest between sets</div>
      <div class="chips">${[15, 30, 45, 60, 90].map(v => `<button class="chip ${b.rest === v ? 'on' : ''}" data-act="bRest" data-v="${v}">${v}s</button>`).join('')}</div>
      <div class="label">Moves · ${b.exercises.length}</div>
      <div class="list">${b.exercises.length ? b.exercises.map((x, i) => {
        const ex = EX[x.exId];
        return `<div class="li" style="flex-wrap:wrap">${Art.glyph(ex.cat, true)}<div class="grow"><div class="t">${ex.name}</div><div class="s">${CATS[ex.cat].name}</div></div>
          <button class="icon-btn" data-act="bMove" data-i="${i}" data-d="-1" title="Move up" style="transform:rotate(90deg)">${I.back}</button>
          <button class="icon-btn" data-act="bRm" data-i="${i}" title="Remove">${I.close}</button>
          <div class="row" style="width:100%;padding-left:48px;gap:8px">
            <span class="tiny muted">SETS</span><div class="stepper"><button data-act="bNum" data-i="${i}" data-f="sets" data-d="-1">−</button><b>${x.sets}</b><button data-act="bNum" data-i="${i}" data-f="sets" data-d="1">+</button></div>
            <span class="tiny muted">${ex.type === 'time' ? 'SECS' : 'REPS'}</span><div class="stepper"><button data-act="bNum" data-i="${i}" data-f="target" data-d="-1">−</button><b>${x.target}</b><button data-act="bNum" data-i="${i}" data-f="target" data-d="1">+</button></div>
          </div></div>`;
      }).join('') : '<div class="empty" style="padding:12px">No moves yet — add some below.</div>'}</div>
      <div class="label">Add exercises</div>
      <input class="input" id="b-search" placeholder="Search moves" value="${U.esc(b.q)}">
      <div class="chips scroll" style="margin:10px -18px;padding:0 18px">${[['all', 'All'], ...Object.entries(CATS).map(([k, v]) => [k, v.name])].map(([k, n]) => `<button class="chip ${b.cat === k ? 'on' : ''}" data-act="bCat" data-v="${k}">${n}</button>`).join('')}</div>
      <div class="list" id="b-results"></div>
      <div style="position:sticky;bottom:-24px;padding:14px 0 6px;background:linear-gradient(transparent,var(--bg-2) 30%)">
        <button class="btn block" data-act="bSave" ${b.exercises.length ? '' : 'disabled style="opacity:.5"'}>Save routine</button></div>`;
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
    if (el) el.innerHTML = list.map(ex => `<button class="li" data-act="bAdd" data-id="${ex.id}">${Art.glyph(ex.cat, true)}<div class="grow"><div class="t">${ex.name}</div><div class="s">${CATS[ex.cat].name} · ${ex.type === 'time' ? ex.base + 's' : ex.base + ' reps'}</div></div><span class="icon-btn" style="color:var(--mustard)">${I.plus}</span></button>`).join('') || '<div class="empty">No moves match.</div>';
  }
  App.act.bAdd = el => {
    const ex = EX[el.dataset.id];
    App.builder.exercises.push({ exId: ex.id, sets: 3, target: targetFor(ex, LEVELS[S().settings.level] || LEVELS.beginner) });
    UI.toast(`Added ${ex.name}`, CATS[ex.cat].hex);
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
      Game.award('routine:' + rt.id, 15, 'New routine', '#8fc9c0');
    }
    UI.closeSheet();
    App.commit();
    App.go('routine/' + rt.id);
  };

  return { generate, stats, dailyMixes, targetFor, albumCard };
})();
