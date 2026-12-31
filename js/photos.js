/* One nice thing a day: a photo and/or a short caption.
   Captions live in S().nice[date] = {c, img, ts}. Images live in IndexedDB (too big for localStorage),
   resized and re-encoded, which also strips the photo's location. Nothing is uploaded. */
const Photos = (() => {
  let dbp = null;
  const db = () => dbp || (dbp = new Promise((ok, no) => {
    const r = indexedDB.open('solstice-photos', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('photos', { keyPath: 'date' });
    r.onsuccess = () => ok(r.result); r.onerror = () => { dbp = null; no(r.error); };
  }));
  const run = async (mode, fn) => {
    const t = (await db()).transaction('photos', mode), rq = fn(t.objectStore('photos'));
    return new Promise((ok, no) => { t.oncomplete = () => ok(rq && rq.result); t.onerror = t.onabort = () => no(t.error); });
  };
  const okUrl = u => typeof u === 'string' && /^data:image\/(jpeg|png|webp);base64,/.test(u);
  return {
    get: d => run('readonly', s => s.get(d)),
    all: () => run('readonly', s => s.getAll()),
    put: p => run('readwrite', s => s.put(p)),
    del: d => run('readwrite', s => s.delete(d)),
    clear: () => run('readwrite', s => s.clear()),
    async restore(list) { await Photos.clear(); for (const p of list || []) if (p && /^\d{4}-\d\d-\d\d$/.test(p.date) && okUrl(p.url) && okUrl(p.thumb)) await Photos.put({ date: p.date, url: p.url, thumb: p.thumb }); },
    /* file -> {url, thumb}, longest side 1200 and 320 */
    async shrink(file) {
      const src = URL.createObjectURL(file);
      try {
        const img = new Image(); img.src = src; await img.decode();
        const at = (max, qual) => {
          const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
          c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
          const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
          return c.toDataURL('image/jpeg', qual);
        };
        return { url: at(1200, .8), thumb: at(320, .75) };
      } finally { URL.revokeObjectURL(src); }
    }
  };
})();

(() => {
  const S = () => Store.state;
  const nice = () => S().nice || (S().nice = {});
  const chev = () => I.right.replace('<svg', '<svg class="chev"');
  const days = () => Object.keys(nice()).sort().reverse();
  const pic = (d, size = 'thumb') => `<img data-photo="${d}" data-size="${size}" alt="${U.esc(nice()[d].c || `Photo from ${U.pretty(d)}`)}">`;

  /* images arrive after each render */
  async function fill(root = document) {
    for (const el of root.querySelectorAll('img[data-photo]:not([src])')) {
      try { const p = await Photos.get(el.dataset.photo); if (p) el.src = p[el.dataset.size]; else el.classList.add('gone'); } catch (e) { el.classList.add('gone'); }
    }
  }
  const render = App.render;
  App.render = (...a) => { render(...a); fill(); };

  App.act.niceAdd = el => {
    const d = (el && el.dataset && el.dataset.day) || U.today(), old = nice()[d];
    let shot = null;
    const body = UI.sheet(`<h2>${d === U.today() ? 'One nice thing today' : U.pretty(d)}</h2><p class="muted">Something you saw, ate, heard or did. Small counts.</p>
      <div class="nice-prev" id="nc-prev">${old && old.img ? pic(d, 'url') : ''}</div>
      <label class="btn block secondary" style="margin-top:14px;cursor:pointer">${old && old.img ? 'Change the photo' : 'Take or choose a photo'}<input type="file" accept="image/*" id="nc-file" class="sr"></label>
      <label class="field" style="margin-top:14px"><span>Caption</span><input class="input" id="nc-cap" maxlength="140" value="${U.esc(old ? old.c : '')}" placeholder="e.g. The light on the river"></label>
      <button class="btn block" style="margin-top:16px" id="nc-save">Save</button>
      ${old ? '<button class="btn block danger" style="margin-top:4px" id="nc-del">Delete</button>' : ''}
      <p class="fine" style="margin-top:10px">No photo? A caption alone is fine. Photos stay on this phone.</p>`);
    fill(body);
    body.querySelector('#nc-file').onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      try {
        shot = await Photos.shrink(f);
        const img = new Image(); img.src = shot.url; img.alt = 'Your chosen photo';
        body.querySelector('#nc-prev').replaceChildren(img);
      } catch (err) { UI.toast('That photo couldn\'t be opened. Try another.'); }
    };
    body.querySelector('#nc-save').onclick = async () => {
      const c = body.querySelector('#nc-cap').value.trim();
      if (!shot && !c && !(old && old.img)) return UI.toast('Add a photo or a few words');
      let img = !!(old && old.img);
      if (shot) {
        try { await Photos.put({ date: d, ...shot }); img = true; if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { }); }
        catch (e) { UI.toast('No room to save the photo.'); if (!c && !img) return; }
      }
      nice()[d] = { c, img, ts: Date.now() };
      Store.save(); UI.closeSheet();
      Game.award(`nice:${d}`, 10, 'Noticed something nice');
      App.commit();
    };
    const del = body.querySelector('#nc-del');
    if (del) del.onclick = async () => {
      if (!confirm('Delete this day\'s photo and caption?')) return;
      try { await Photos.del(d); } catch (e) { return UI.toast('Couldn\'t delete it. Try again.'); }
      delete nice()[d]; UI.closeSheet(); App.commit();
    };
  };
  App.act.niceOpen = el => {
    const d = el.dataset.day, n = nice()[d]; if (!n) return;
    const body = UI.sheet(`${n.img ? `<div class="nice-prev">${pic(d, 'url')}</div>` : ''}<h2 style="margin-top:14px">${U.esc(n.c) || 'A nice thing'}</h2><p class="muted">${U.pretty(d)}</p>
      <button class="btn block" style="margin-top:16px" data-act="closeSheet">Close</button>
      <button class="link-btn" style="width:100%;margin-top:4px" data-act="niceAdd" data-day="${d}">Edit</button>`);
    fill(body);
  };
  /* a random one from an earlier day */
  App.act.niceMemory = () => {
    const old = days().filter(d => d !== U.today());
    if (!old.length) return UI.toast('Your collection starts today');
    App.act.niceOpen({ dataset: { day: U.pick(old) } });
  };

  let shown = 30;
  App.act.niceMore = () => { shown += 30; App.refresh(); };
  App.views.nice = () => {
    const all = days();
    return `<a class="back" href="#/home">${I.back} Today</a>
    <h1 style="margin:4px 0 4px">Nice things</h1><p class="muted">One a day. Your own proof of good moments, for evenings when it's hard to remember any.</p>
    <button class="btn block" style="margin-top:16px" data-act="niceAdd">${nice()[U.today()] ? 'Edit today\'s' : 'Add today\'s'}</button>
    ${all.some(d => d !== U.today()) ? '<button class="btn block secondary" style="margin-top:8px" data-act="niceMemory">Show me a good one</button>' : ''}
    <section class="sec">${all.length ? `<div class="nice-grid">${all.slice(0, shown).map(d => `<button data-act="niceOpen" data-day="${d}">${nice()[d].img ? pic(d) : `<span class="words">${U.esc(nice()[d].c)}</span>`}<span class="cap">${U.pretty(d)}</span></button>`).join('')}</div>${all.length > shown ? '<button class="btn block secondary" style="margin-top:14px" data-act="niceMore">Show more</button>' : ''}` : '<p class="muted">Nothing here yet. A good coffee is a perfectly good start.</p>'}</section>
    <p class="fine" style="margin-top:20px">Photos stay on this phone. Export a backup in Profile now and then so you don't lose them.</p>`;
  };
  App.nice = {
    has: () => !!nice()[U.today()],
    today() {
      const d = U.today(), n = nice()[d];
      return `<section class="sec"><div class="sec-head"><h2>One nice thing</h2>${days().length ? '<a href="#/nice">See all</a>' : ''}</div>
        <button class="card row nice-row" data-act="niceAdd">${n && n.img ? pic(d) : ''}<span class="grow"><span style="display:block;font-weight:700">${n ? U.esc(n.c) || 'Saved for today' : 'What was nice today?'}</span><span class="small muted" style="display:block">${n ? 'Tap to edit' : 'A photo and a few words. +10 XP'}</span></span>${chev()}</button></section>`;
    }
  };
})();
