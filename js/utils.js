/* Small helpers shared across the app */
const U = {
  z: n => String(n).padStart(2, '0'),
  key(d = new Date()) { return `${d.getFullYear()}-${U.z(d.getMonth() + 1)}-${U.z(d.getDate())}`; },
  parse(key) { const [y, m, d] = key.split('-').map(Number); return new Date(y, m - 1, d); },
  addDays(key, n) { const d = U.parse(key); d.setDate(d.getDate() + n); return U.key(d); },
  today() { return U.key(); },
  lastDays(n, end = U.today()) { const out = []; for (let i = n - 1; i >= 0; i--) out.push(U.addDays(end, -i)); return out; },
  weekStart(key = U.today()) { const d = U.parse(key); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return U.key(d); },
  weekDays(key = U.today()) { const s = U.weekStart(key); return [0, 1, 2, 3, 4, 5, 6].map(i => U.addDays(s, i)); },
  dow(key) { return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][U.parse(key).getDay()]; },
  pretty(key) { return U.parse(key).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }); },
  ago(key) {
    const diff = Math.round((U.parse(U.today()) - U.parse(key)) / 864e5);
    return diff === 0 ? 'Today' : diff === 1 ? 'Yesterday' : diff < 7 ? `${diff} days ago` : U.pretty(key);
  },
  uid() { return Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4); },
  esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); },
  hash(str) { let h = 2166136261; for (const c of String(str)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; },
  rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  },
  clamp(v, a, b) { return Math.max(a, Math.min(b, v)); },
  mmss(s) { s = Math.max(0, Math.round(s)); return `${Math.floor(s / 60)}:${U.z(s % 60)}`; },
  hm(hours) { const h = Math.floor(hours); const m = Math.round((hours - h) * 60); return m === 60 ? `${h + 1}h` : `${h}h ${U.z(m)}m`; },
  toMin(t) { const [h, m] = t.split(':').map(Number); return h * 60 + m; },
  greeting() { const h = new Date().getHours(); return h < 5 ? ['Late', 'night'] : h < 12 ? ['Good', 'morning'] : h < 18 ? ['Good', 'afternoon'] : ['Good', 'evening']; },
  roman(n) { const m = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]; let s = ''; if (n >= 40) return String(n); for (const [v, r] of m) while (n >= v) { s += r; n -= v; } return s; },
  sum(a) { return a.reduce((x, y) => x + y, 0); },
  avg(a) { return a.length ? U.sum(a) / a.length : 0; },
  pick(arr, r = Math.random) { return arr[Math.floor(r() * arr.length)]; },
  shuffle(arr, r = Math.random) { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
  money(n) { return new Intl.NumberFormat(undefined, { style: 'currency', currency: Store.state.settings.currency || 'USD', maximumFractionDigits: 0 }).format(n); },
  beep(freq = 880, dur = 0.12) {
    try {
      const ctx = U._ctx || (U._ctx = new (window.AudioContext || window.webkitAudioContext)());
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
      o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + dur + 0.02);
    } catch (e) { /* audio is optional */ }
  },
  buzz(p = 40) { try { if (window.Store && Store.state.settings.vibrate === false) return; navigator.vibrate && navigator.vibrate(p); } catch (e) { } }
};
