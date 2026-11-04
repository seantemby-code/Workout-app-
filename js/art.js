/* Icons + generative celestial cover art */
const I = (() => {
  const s = (d, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" ${extra}>${d}</svg>`;
  const f = d => `<svg viewBox="0 0 24 24" fill="currentColor">${d}</svg>`;
  return {
    home: s('<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>'),
    train: s('<circle cx="12" cy="4.5" r="2"/><path d="M5 9.5h14M12 9.5v5.5m0 0-3.5 6M12 15l3.5 6"/>'),
    sleep: s('<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>'),
    fuel: s('<path d="M5 19c0-8 5-14 15-15-1 10-7 15-15 15z"/><path d="M5 19 13 11"/>'),
    sip: s('<path d="M6 3h12l-6 8z"/><path d="M12 11v9M8 21h8"/>'),
    me: s('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>'),
    play: f('<path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z"/>'),
    pause: f('<rect x="6" y="4" width="4.5" height="16" rx="1.2"/><rect x="13.5" y="4" width="4.5" height="16" rx="1.2"/>'),
    check: s('<path d="m5 12.5 4.5 4.5L19 7.5"/>', 'stroke-width="2.6"'),
    prev: f('<path d="M6 5h2v14H6zM19 5.8v12.4a.8.8 0 0 1-1.25.66L9.5 12.66a.8.8 0 0 1 0-1.32l8.25-6.2A.8.8 0 0 1 19 5.8z"/>'),
    next: f('<path d="M16 5h2v14h-2zM5 5.8v12.4a.8.8 0 0 0 1.25.66l8.25-6.2a.8.8 0 0 0 0-1.32L6.25 5.14A.8.8 0 0 0 5 5.8z"/>'),
    down: s('<path d="m6 9 6 6 6-6"/>'),
    back: s('<path d="m15 18-6-6 6-6"/>'),
    right: s('<path d="m9 18 6-6-6-6"/>'),
    plus: s('<path d="M12 5v14M5 12h14"/>'),
    minus: s('<path d="M5 12h14"/>'),
    heart: s('<path d="M12 20s-7.5-4.6-9.2-9.4C1.6 7.2 3.8 4 7.2 4c2 0 3.6 1.2 4.8 3 1.2-1.8 2.8-3 4.8-3 3.4 0 5.6 3.2 4.4 6.6C19.5 15.4 12 20 12 20z"/>'),
    heartFill: f('<path d="M12 20s-7.5-4.6-9.2-9.4C1.6 7.2 3.8 4 7.2 4c2 0 3.6 1.2 4.8 3 1.2-1.8 2.8-3 4.8-3 3.4 0 5.6 3.2 4.4 6.6C19.5 15.4 12 20 12 20z"/>'),
    edit: s('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>'),
    trash: s('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'),
    flame: f('<path d="M12 2c1 3.5 5.5 6 5.5 11a5.5 5.5 0 0 1-11 0c0-2.4 1.3-4 2.4-5 .1 1.6.9 2.8 2.1 3.3C10.3 8.6 11 5 12 2z"/>'),
    drop: s('<path d="M12 3s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11z"/>'),
    dropFill: f('<path d="M12 3s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11z"/>'),
    leaf: s('<path d="M5 19c0-8 5-14 15-15-1 10-7 15-15 15z"/>'),
    leafFill: f('<path d="M5 19c0-8 5-14 15-15-1 10-7 15-15 15z"/>'),
    star: f('<path d="m12 2.8 2.7 5.9 6.4.6-4.8 4.3 1.4 6.3L12 16.7l-5.7 3.2 1.4-6.3L2.9 9.3l6.4-.6z"/>'),
    close: s('<path d="M6 6l12 12M18 6 6 18"/>'),
    wave: s('<path d="M2 14c2.5 0 2.5-4 5-4s2.5 4 5 4 2.5-4 5-4 2.5 4 5 4"/><path d="M2 19c2.5 0 2.5-3 5-3s2.5 3 5 3 2.5-3 5-3 2.5 3 5 3" opacity=".5"/>'),
    plate: s('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/>'),
    bolt: f('<path d="M13.5 2 4 13.5h6.5L9.5 22 20 9.5h-6.5z"/>'),
    bell: s('<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>'),
    clock: s('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    trophy: s('<path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v4M8 21h8"/>'),
    shuffle: s('<path d="M3 7h3.5c4 0 6 10 10 10H21M3 17h3.5c1.5 0 2.6-1.4 3.6-3M14 9c1-1.2 1.8-2 3-2H21M18 4l3 3-3 3M18 14l3 3-3 3"/>'),
    library: s('<path d="M4 4v16M9 4v16M14 4l6 16"/>'),
    moonFill: f('<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>'),
    glass: s('<path d="M7 3h10l-1 17H8z"/><path d="M7.5 9h9"/>'),
    gear: s('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>'),
    // category glyphs (bold, filled, geometric)
    cat: {
      push: s('<path d="M12 20V5M6 11l6-6 6 6"/>'),
      pull: s('<path d="M12 4v15M6 13l6 6 6-6"/>'),
      legs: s('<path d="M6 20v-8a6 6 0 0 1 12 0v8"/>'),
      core: s('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>'),
      cardio: s('<path d="M13 3 5 13.5h6L10 21l8-10.5h-6z"/>'),
      mobility: s('<path d="M3 13c3 0 3-5 6-5s3 8 6 8 3-5 6-5"/>')
    }
  };
})();

const Art = (() => {
  let uid = 0;
  const nid = p => `${p}${++uid}`;
  const SKIES = [['#1b1f4a', '#07070c'], ['#2b1f4a', '#0b0a12'], ['#3a2c6e', '#0b0b14'], ['#16263a', '#07090d'], ['#3e2a3a', '#0a080c'], ['#20203a', '#08080e']];
  const GLOW = ['#ffd7b0', '#f29c8a', '#a86fb8', '#9db5e6', '#8fc9c0', '#f2c38a', '#e39aa8'];
  const chromeDef = id => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#9da3ae"/><stop offset=".6" stop-color="#f4f5f7"/><stop offset="1" stop-color="#6e7480"/></linearGradient>`;
  const sparkle = (cx, cy, r, fill) => { cx = +cx; cy = +cy; const f = n => +n.toFixed(2); return `<path d="M${cx} ${cy - r} L${cx + r * .18} ${cy - r * .18} L${cx + r} ${cy} L${cx + r * .18} ${cy + r * .18} L${cx} ${cy + r} L${cx - r * .18} ${cy + r * .18} L${cx - r} ${cy} L${cx - r * .18} ${cy - r * .18}Z" fill="${fill}"/>`.replace(/-?\d+\.\d{3,}/g, m => f(+m)); };

  function starPts(cx, cy, n, ro, ri, rot = 0) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const r = i % 2 ? ri : ro, a = rot + (Math.PI * i) / n;
      p.push(`${(cx + r * Math.sin(a)).toFixed(1)},${(cy - r * Math.cos(a)).toFixed(1)}`);
    }
    return p.join(' ');
  }

  /* generative "night sky" cover for a session */
  function cover(seed, label = '', sub = '') {
    const r = U.rng(U.hash(seed));
    const [top, bot] = U.pick(SKIES, r);
    const g1 = U.pick(GLOW, r), g2 = U.pick(GLOW.filter(c => c !== g1), r);
    const sky = nid('s'), ch = nid('c'), gl = nid('g');
    const style = Math.floor(r() * 5);
    let defs = `<linearGradient id="${sky}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bot}"/></linearGradient>${chromeDef(ch)}`;
    let g = '';
    let stars = '';
    for (let i = 0; i < 14; i++) stars += `<circle cx="${(r() * 200).toFixed(1)}" cy="${(r() * 120).toFixed(1)}" r="${(.4 + r() * .9).toFixed(2)}" fill="#fff" opacity="${(.3 + r() * .6).toFixed(2)}"/>`;
    if (style === 0) { // setting sun over a chrome horizon
      const hy = 118 + r() * 20, cx = 60 + r() * 80;
      defs += `<radialGradient id="${gl}" cx="${cx / 200}" cy="${hy / 200}" r=".6"><stop offset="0" stop-color="#ffe7c8"/><stop offset=".18" stop-color="${g1}"/><stop offset=".45" stop-color="${g2}" stop-opacity=".55"/><stop offset="1" stop-color="${top}" stop-opacity="0"/></radialGradient>`;
      g += stars + `<rect width="200" height="200" fill="url(#${gl})"/><circle cx="${cx}" cy="${hy}" r="${26 + r() * 12}" fill="#ffe7c8" opacity=".9"/>`;
      g += `<rect y="${hy}" width="200" height="${200 - hy}" fill="${bot}"/><line x1="0" y1="${hy}" x2="200" y2="${hy}" stroke="url(#${ch})" stroke-width="1.2"/>`;
      for (let i = 1; i < 5; i++) g += `<line x1="${cx - 30 + i * 4}" y1="${hy + i * 9}" x2="${cx + 30 - i * 4}" y2="${hy + i * 9}" stroke="${g1}" stroke-opacity="${.5 - i * .09}" stroke-width="1.5" stroke-linecap="round"/>`;
    } else if (style === 1) { // orbits
      const cx = 100, cy = 92 + r() * 16;
      defs += `<radialGradient id="${gl}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="${g1}"/><stop offset="1" stop-color="${g2}"/></radialGradient>`;
      g += stars + `<circle cx="${cx}" cy="${cy}" r="60" fill="${g1}" opacity=".12"/>`;
      for (let i = 0; i < 3; i++) g += `<ellipse cx="${cx}" cy="${cy}" rx="${84 - i * 18}" ry="${26 - i * 4}" fill="none" stroke="url(#${ch})" stroke-width="${1 - i * .2}" transform="rotate(${-18 + i * 14 + r() * 6} ${cx} ${cy})" opacity="${.9 - i * .2}"/>`;
      g += `<circle cx="${cx}" cy="${cy}" r="${20 + r() * 6}" fill="url(#${gl})"/><circle cx="${cx + 58}" cy="${cy - 22}" r="4" fill="url(#${ch})"/>`;
    } else if (style === 2) { // phases of the moon
      g += stars + `<circle cx="100" cy="78" r="42" fill="${g1}" opacity=".12"/><circle cx="100" cy="78" r="30" fill="url(#${ch})"/>`;
      [-2, -1, 0, 1, 2].forEach((k, i) => {
        const x = 100 + k * 32, y = 150, w = [9, 5, 0, -5, -9][i];
        g += `<circle cx="${x}" cy="${y}" r="10" fill="none" stroke="#6e7480" stroke-width=".8"/>`;
        g += i === 2 ? `<circle cx="${x}" cy="${y}" r="10" fill="url(#${ch})"/>` : `<path d="M${x} ${y - 10} A10 10 0 0 ${k < 0 ? 1 : 0} ${x} ${y + 10} A${Math.abs(w)} 10 0 0 ${w > 0 === k < 0 ? 0 : 1} ${x} ${y - 10}Z" fill="url(#${ch})"/>`;
      });
    } else if (style === 3) { // the day's arc
      defs += `<radialGradient id="${gl}" cx=".5" cy="1" r=".75"><stop offset="0" stop-color="${g1}" stop-opacity=".9"/><stop offset=".5" stop-color="${g2}" stop-opacity=".35"/><stop offset="1" stop-color="${top}" stop-opacity="0"/></radialGradient>`;
      const t = .3 + r() * .55, a = Math.PI * (1 - t), bx = 100 + 80 * Math.cos(a), by = 170 - 110 * Math.sin(a);
      g += stars + `<rect width="200" height="200" fill="url(#${gl})"/>`;
      g += `<path d="M20 170 A80 110 0 0 1 180 170" fill="none" stroke="#fff" stroke-opacity=".25" stroke-dasharray="1 4"/>`;
      g += `<path d="M20 170 A80 110 0 0 1 ${bx.toFixed(1)} ${by.toFixed(1)}" fill="none" stroke="url(#${ch})" stroke-width="1.6"/>`;
      g += `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="12" fill="#ffe7c8" opacity=".25"/><circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="5.5" fill="url(#${ch})"/>`;
      g += `<line x1="0" y1="170" x2="200" y2="170" stroke="url(#${ch})" stroke-width=".8" opacity=".7"/>`;
    } else { // constellation
      defs += `<radialGradient id="${gl}" cx="${.3 + r() * .4}" cy="${.3 + r() * .3}" r=".6"><stop offset="0" stop-color="${g1}" stop-opacity=".5"/><stop offset=".6" stop-color="${g2}" stop-opacity=".12"/><stop offset="1" stop-color="${top}" stop-opacity="0"/></radialGradient>`;
      g += `<rect width="200" height="200" fill="url(#${gl})"/>` + stars;
      const pts = Array.from({ length: 6 }, () => [30 + r() * 140, 30 + r() * 110]);
      g += `<polyline points="${pts.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="url(#${ch})" stroke-width=".8" opacity=".85"/>`;
      pts.forEach((p, i) => { g += sparkle(p[0].toFixed(1), p[1].toFixed(1), i % 2 ? 5 : 8, `url(#${ch})`); });
    }
    const text = label ? `<text x="14" y="${sub ? 172 : 182}" font-family="Instrument Serif, Georgia, serif" font-size="${label.length > 14 ? 19 : 23}" fill="#fff">${U.esc(label)}</text>
      ${sub ? `<text x="14" y="188" font-family="Geist, sans-serif" font-size="8.5" letter-spacing="2.2" fill="#fff" opacity=".8">${U.esc(sub.toUpperCase())}</text>` : ''}` : '';
    const shade = label ? `<rect y="130" width="200" height="70" fill="url(#${sky}f)"/>` : '';
    if (label) defs += `<linearGradient id="${sky}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient>`;
    return `<svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice"><defs>${defs}</defs><rect width="200" height="200" fill="url(#${sky})"/>${g}${shade}${text}</svg>`;
  }

  /* small chrome sparkle (toasts, tips) */
  function burst(color = '#f2c38a') {
    const ch = nid('b');
    return `<svg viewBox="0 0 100 100"><defs>${chromeDef(ch)}</defs><circle cx="50" cy="50" r="34" fill="${color}" opacity=".18"/>${sparkle(50, 50, 46, `url(#${ch})`)}</svg>`;
  }
  /* celebration: chrome star with slow-turning rays */
  function bigBurst(color = '#f2c38a', text = '') {
    const ch = nid('B'), gl = nid('G');
    let rays = '';
    for (let i = 0; i < 24; i++) rays += `<line x1="100" y1="100" x2="100" y2="${i % 2 ? 22 : 8}" stroke="url(#${ch})" stroke-width="${i % 2 ? .6 : 1}" transform="rotate(${i * 15} 100 100)" opacity="${i % 2 ? .4 : .75}"/>`;
    return `<svg class="burst-big" viewBox="0 0 200 200"><defs>${chromeDef(ch)}<radialGradient id="${gl}"><stop offset="0" stop-color="${color}" stop-opacity=".55"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient></defs>
      <circle cx="100" cy="100" r="95" fill="url(#${gl})"/><g class="rays">${rays}</g>${sparkle(100, 100, 80, `url(#${ch})`)}
      <circle cx="100" cy="100" r="40" fill="#0b0b12" stroke="url(#${ch})" stroke-width="1.2"/>
      <text x="100" y="${text.length > 3 ? 108 : 114}" text-anchor="middle" font-family="Instrument Serif, Georgia, serif" font-size="${text.length > 3 ? 26 : 40}" fill="#fff">${U.esc(text)}</text></svg>`;
  }
  /* badge: dark disc, chrome ring, coloured line icon */
  function medal(color, glyph) {
    const ch = nid('m');
    return `<svg class="medal" viewBox="0 0 100 100"><defs>${chromeDef(ch)}</defs>
      <circle cx="50" cy="50" r="46" fill="${color}" opacity=".1"/><circle cx="50" cy="50" r="38" fill="#111118" stroke="url(#${ch})" stroke-width="1.6"/>
      <circle cx="50" cy="50" r="32" fill="none" stroke="#3a3b45" stroke-width=".6" stroke-dasharray="1 3"/>
      ${sparkle(50, 8, 6, `url(#${ch})`)}
      <g transform="translate(36 36) scale(1.17)" style="color:${color}">${glyph.replace('<svg', '<svg width="24" height="24"')}</g></svg>`;
  }
  /* level = a phase of the moon inside a chrome progress ring */
  function moonPath(level, cx, cy, r) {
    const ph = ((level - 1) % 8) / 8;            // 0 new … .5 full
    const lit = ph <= .5 ? ph * 2 : (1 - ph) * 2; // 0..1 illuminated
    if (lit <= .02) return '';
    if (lit >= .98) return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#ede3d2"/>`;
    const waxing = ph < .5, w = Math.abs(1 - 2 * lit) * r;
    const outerSweep = waxing ? 1 : 0, innerSweep = (lit > .5) === waxing ? 1 : 0;
    return `<path d="M${cx} ${cy - r} A${r} ${r} 0 0 ${outerSweep} ${cx} ${cy + r} A${w.toFixed(2)} ${r} 0 0 ${innerSweep} ${cx} ${cy - r}Z" fill="#ede3d2"/>`;
  }
  function vinyl(pct, level) {
    const ch = nid('v'), R = 46, C = 2 * Math.PI * R;
    return `<svg class="vinyl" viewBox="0 0 100 100" role="img" aria-label="Level ${level}"><defs>${chromeDef(ch)}</defs>
      <circle cx="50" cy="50" r="${R}" fill="none" stroke="rgba(237,238,242,.12)" stroke-width="2"/>
      <circle cx="50" cy="50" r="${R}" fill="none" stroke="url(#${ch})" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="${(C * U.clamp(pct, 0, 1)).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 50 50)"/>
      <circle cx="50" cy="50" r="34" fill="#1c1c26"/>${moonPath(level, 50, 50, 34)}</svg>`;
  }
  function ring(pct, size = 120, stroke = 10, color = 'chrome', track = 'rgba(237,238,242,.1)') {
    const r = (size - stroke) / 2, c = 2 * Math.PI * r, p = U.clamp(pct, 0, 1), ch = nid('r');
    const col = color === 'chrome' || color === 'var(--accent)' ? `url(#${ch})` : color;
    return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><defs>${chromeDef(ch)}</defs><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${track}" stroke-width="${stroke}"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${col}" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${(c * p).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 ${size / 2} ${size / 2})" style="transition:stroke-dasharray .6s"/></svg>`;
  }
  function glyph(cat, sm = false) {
    const c = CATS[cat] || CATS.core;
    return `<div class="glyph${sm ? ' sm' : ''}" style="--c:${c.color};color:#0b0b12">${I.cat[cat] || I.cat.core}</div>`;
  }
  /* chrome four-point star used for the quest constellation */
  function star(lit) {
    if (!lit) return `<svg viewBox="0 0 24 24"><path d="M12 1.5 13.6 10.4 22.5 12 13.6 13.6 12 22.5 10.4 13.6 1.5 12 10.4 10.4z" fill="none" stroke="#6e7480" stroke-width="1"/></svg>`;
    const ch = nid('st');
    return `<svg viewBox="0 0 24 24"><defs>${chromeDef(ch)}</defs><circle cx="12" cy="12" r="9" fill="#ffe7c8" opacity=".12"/><path d="M12 1.5 13.6 10.4 22.5 12 13.6 13.6 12 22.5 10.4 13.6 1.5 12 10.4 10.4z" fill="url(#${ch})"/></svg>`;
  }
  return { cover, burst, bigBurst, medal, vinyl, ring, glyph, star, starPts, chromeDef, moonPath, sparkle };
})();
