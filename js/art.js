/* Icons + generative mid-century "album art" */
const I = (() => {
  const s = (d, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" ${extra}>${d}</svg>`;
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
      push: f('<path d="M12 3 4 11h5v10h6V11h5z"/>'),
      pull: f('<path d="M12 21l8-8h-5V3H9v10H4z"/>'),
      legs: f('<path d="M4 20V10a8 8 0 0 1 16 0v10h-5v-9a3 3 0 0 0-6 0v9z"/>'),
      core: f('<circle cx="12" cy="12" r="4"/><path d="M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm0 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14z"/>'),
      cardio: f('<path d="M13.5 2 4 13.5h6.5L9.5 22 20 9.5h-6.5z"/>'),
      mobility: f('<path d="M2 13c3.5 0 4-6 7.5-6s4 10 7.5 10c2.6 0 3.5-3 5-3v3c-.8 0-1.8 3-5 3-4.8 0-5.3-10-7.5-10S6.3 16 2 16z"/>')
    }
  };
})();

const Art = (() => {
  const PAL = ['#e8a93a', '#d9622b', '#2f9a8f', '#9aa63f', '#cf5d4f', '#f4ecdc', '#26465c', '#79b1c2', '#7a4d6e', '#3b2f2a'];
  const BGS = ['#26465c', '#3b2f2a', '#2f9a8f', '#d9622b', '#e8a93a', '#7a4d6e', '#1d2b26', '#cf5d4f', '#f4ecdc'];

  function starPts(cx, cy, n, ro, ri, rot = 0) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const r = i % 2 ? ri : ro, a = rot + (Math.PI * i) / n;
      p.push(`${(cx + r * Math.sin(a)).toFixed(1)},${(cy - r * Math.cos(a)).toFixed(1)}`);
    }
    return p.join(' ');
  }
  function boomerang(cx, cy, size, rot, color) {
    const s = size;
    return `<path transform="translate(${cx} ${cy}) rotate(${rot})" d="M${-s} ${s * .3} Q 0 ${-s * 1.1} ${s} ${s * .3} Q ${s * .55} ${s * .05} 0 ${-s * .25} Q ${-s * .55} ${s * .05} ${-s} ${s * .3}z" fill="${color}"/>`;
  }
  function colors(r, bg, n) {
    return U.shuffle(PAL.filter(c => c !== bg), r).slice(0, n);
  }

  function cover(seed, label = '', sub = '') {
    const r = U.rng(U.hash(seed));
    const bg = U.pick(BGS, r);
    const [c1, c2, c3, c4] = colors(r, bg, 4);
    const style = Math.floor(r() * 5);
    let g = '';
    if (style === 0) { // sun over hills
      g += `<circle cx="${60 + r() * 80}" cy="${70 + r() * 20}" r="${38 + r() * 14}" fill="${c1}"/>`;
      g += `<ellipse cx="40" cy="200" rx="120" ry="${70 + r() * 20}" fill="${c2}"/>`;
      g += `<ellipse cx="190" cy="210" rx="110" ry="${60 + r() * 25}" fill="${c3}"/>`;
    } else if (style === 1) { // atomic
      const cx = 100, cy = 92;
      g += `<g fill="none" stroke="${c1}" stroke-width="5">`;
      for (let i = 0; i < 3; i++) g += `<ellipse cx="${cx}" cy="${cy}" rx="78" ry="26" transform="rotate(${i * 60 + r() * 10} ${cx} ${cy})"/>`;
      g += `</g><polygon points="${starPts(cx, cy, 8, 30, 8, r())}" fill="${c2}"/><circle cx="${cx}" cy="${cy}" r="9" fill="${c3}"/>`;
      g += `<circle cx="${30 + r() * 30}" cy="${150 + r() * 20}" r="7" fill="${c2}"/><circle cx="${150 + r() * 30}" cy="${30 + r() * 20}" r="5" fill="${c3}"/>`;
    } else if (style === 2) { // boomerangs
      for (let i = 0; i < 4; i++) g += boomerang(30 + r() * 140, 30 + r() * 110, 22 + r() * 22, r() * 360, [c1, c2, c3, c4][i]);
      g += `<polygon points="${starPts(40 + r() * 120, 40 + r() * 100, 4, 14, 3)}" fill="${c4}"/>`;
    } else if (style === 3) { // quarter-circle tiles
      const cs = [c1, c2, c3, c4];
      [[0, 0], [100, 0], [0, 100], [100, 100]].forEach(([x, y], i) => {
        const corner = Math.floor(r() * 4);
        const ox = x + (corner % 2 ? 100 : 0), oy = y + (corner > 1 ? 100 : 0);
        g += `<clipPath id="q${i}${seed.length}"><rect x="${x}" y="${y}" width="100" height="100"/></clipPath>`;
        g += `<circle cx="${ox}" cy="${oy}" r="100" fill="${cs[i]}" clip-path="url(#q${i}${seed.length})"/>`;
        if (r() > .5) g += `<circle cx="${x + 50}" cy="${y + 50}" r="14" fill="${cs[(i + 2) % 4]}"/>`;
      });
    } else { // stripes + orb
      g += `<g transform="rotate(${-20 - r() * 20} 100 100)">`;
      [c1, c2, c3].forEach((c, i) => g += `<rect x="-60" y="${110 + i * 22}" width="320" height="16" fill="${c}"/>`);
      g += `</g><circle cx="${70 + r() * 60}" cy="${70}" r="${34 + r() * 10}" fill="${c4}"/>`;
    }
    const light = bg === '#f4ecdc' || bg === '#e8a93a';
    const tc = light ? '#1b140b' : '#f4ecdc';
    const text = label ? `<rect x="0" y="146" width="200" height="54" fill="${bg}" opacity=".0"/>
      <text x="14" y="${sub ? 172 : 184}" font-family="Jost, Futura, sans-serif" font-weight="700" font-size="${label.length > 14 ? 16 : 20}" fill="${tc}" style="paint-order:stroke" stroke="${bg}" stroke-width="5" stroke-linejoin="round">${U.esc(label)}</text>
      ${sub ? `<text x="14" y="189" font-family="Jost, Futura, sans-serif" font-weight="500" font-size="11" letter-spacing="2" fill="${tc}" opacity=".85" style="paint-order:stroke" stroke="${bg}" stroke-width="4">${U.esc(sub.toUpperCase())}</text>` : ''}` : '';
    return `<svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice"><rect width="200" height="200" fill="${bg}"/>${g}${text}</svg>`;
  }

  function burst(color = '#e8a93a', n = 12) {
    return `<svg viewBox="0 0 100 100"><polygon points="${starPts(50, 50, n, 48, 22)}" fill="${color}"/><circle cx="50" cy="50" r="12" fill="#1b140b" opacity=".18"/></svg>`;
  }
  function bigBurst(color = '#e8a93a', text = '') {
    let rays = '';
    for (let i = 0; i < 16; i++) { const a = i * 22.5; rays += `<line x1="100" y1="100" x2="100" y2="6" stroke="${i % 2 ? '#f4ecdc' : color}" stroke-width="3" stroke-linecap="round" transform="rotate(${a} 100 100)" opacity=".55"/>`; }
    return `<svg class="burst-big" viewBox="0 0 200 200"><g class="rays">${rays}</g><polygon points="${starPts(100, 100, 12, 70, 50)}" fill="${color}"/><circle cx="100" cy="100" r="44" fill="#1b140b"/><text x="100" y="${text.length > 3 ? 108 : 114}" text-anchor="middle" font-family="Jost, Futura, sans-serif" font-weight="800" font-size="${text.length > 3 ? 26 : 40}" fill="#f4ecdc">${U.esc(text)}</text></svg>`;
  }
  function medal(color, glyph, n = 10) {
    return `<svg class="medal" viewBox="0 0 100 100"><polygon points="${starPts(50, 50, n, 49, 40)}" fill="${color}"/><circle cx="50" cy="50" r="33" fill="#1b140b" opacity=".85"/><circle cx="50" cy="50" r="28" fill="none" stroke="${color}" stroke-width="1.5" stroke-dasharray="2 3"/><g transform="translate(34 34) scale(1.33)" style="color:${color}">${glyph.replace('<svg', '<svg width="24" height="24"')}</g></svg>`;
  }
  function vinyl(pct, level, color = '#e8a93a') {
    const R = 46, C = 2 * Math.PI * R;
    let grooves = '';
    for (let r = 20; r <= 38; r += 3.5) grooves += `<circle cx="50" cy="50" r="${r}" fill="none" stroke="#f4ecdc" stroke-opacity=".07"/>`;
    return `<svg class="vinyl" viewBox="0 0 100 100">
      <circle cx="50" cy="50" r="${R}" fill="none" stroke="rgba(244,236,220,.14)" stroke-width="4"/>
      <circle cx="50" cy="50" r="${R}" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" stroke-dasharray="${(C * pct).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 50 50)"/>
      <g class="disc"><circle cx="50" cy="50" r="40" fill="#0d0c0b"/>${grooves}
      <path d="M50 12 A38 38 0 0 1 82 30" stroke="#f4ecdc" stroke-opacity=".18" stroke-width="2" fill="none"/>
      <circle cx="50" cy="50" r="15" fill="${color}"/><circle cx="50" cy="50" r="2" fill="#0d0c0b"/></g>
      <text x="50" y="55" text-anchor="middle" font-family="Jost, Futura, sans-serif" font-weight="800" font-size="13" fill="#1b140b">${level}</text>
    </svg>`;
  }
  function ring(pct, size = 120, stroke = 10, color = 'var(--accent)', track = 'rgba(244,236,220,.12)') {
    const r = (size - stroke) / 2, c = 2 * Math.PI * r, p = U.clamp(pct, 0, 1);
    return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${track}" stroke-width="${stroke}"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${(c * p).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 ${size / 2} ${size / 2})" style="transition:stroke-dasharray .6s"/></svg>`;
  }
  function glyph(cat, sm = false) {
    const c = CATS[cat] || CATS.core;
    return `<div class="glyph${sm ? ' sm' : ''}" style="--c:${c.color};color:#1b140b">${I.cat[cat] || I.cat.core}</div>`;
  }
  return { cover, burst, bigBurst, medal, vinyl, ring, glyph, starPts };
})();
