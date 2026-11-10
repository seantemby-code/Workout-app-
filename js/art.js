/* Icons + small visual helpers */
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
    sun: s('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
    dumbbell: s('<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>'),
    apple: s('<path d="M12 7c-1.5-1.5-5-1.6-6.4 1.2C4 11.5 6 18 8.6 19.6c1.3.8 2.3.2 3.4.2s2.1.6 3.4-.2C18 18 20 11.5 18.4 8.2 17 5.4 13.5 5.5 12 7z"/><path d="M12 7c0-2 1-3.5 3-4"/>'),
    glassW: s('<path d="M7 3h10l-1.2 9.2A3.8 3.8 0 0 1 12 15.5a3.8 3.8 0 0 1-3.8-3.3z"/><path d="M12 15.5V21M8.5 21h7"/>'),
    chart: s('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
    phone: s('<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2"/>'),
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
  /* rounded-square icon in a goal colour; done = filled with a tick */
  function badge(icon, color, done = false, sm = false) {
    return `<span class="ibadge${done ? ' done' : ''}${sm ? ' sm' : ''}" style="--c:${color}" aria-hidden="true">${done ? I.check : icon}</span>`;
  }
  function glyph(cat, sm = false) { return badge(I.cat[cat] || I.cat.core, 'var(--move)', false, sm); }
  function medal(color, glyph) { return `<div class="medal" style="--c:${color}">${glyph}</div>`; }
  /* finished-item tick: a little sun */
  function sunCheck() {
    let rays = '';
    for (let i = 0; i < 8; i++) rays += `<line x1="17" y1="2.5" x2="17" y2="6" transform="rotate(${i * 45} 17 17)"/>`;
    return `<svg viewBox="0 0 34 34" aria-hidden="true"><g stroke="#ffb877" stroke-width="2.6" stroke-linecap="round">${rays}</g><circle cx="17" cy="17" r="10.5" fill="#ff9a5c"/><path d="m12.5 17.2 3 3 6-6.4" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }
  /* the sun companion: sleepy, calm, happy, beaming, cool */
  function buddy(mood) {
    const ink = '#5a2a14';
    let rays = '';
    for (let i = 0; i < 12; i++) rays += `<line x1="32" y1="${i % 2 ? 6 : 3}" x2="32" y2="9.5" transform="rotate(${i * 30} 32 32)"/>`;
    const eyes = {
      sleepy: `<path d="M22.5 29.5q3 2.2 6 0M35.5 29.5q3 2.2 6 0" stroke="${ink}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,
      calm: `<circle cx="25.5" cy="29" r="2.2" fill="${ink}"/><circle cx="38.5" cy="29" r="2.2" fill="${ink}"/>`,
      happy: `<circle cx="25.5" cy="29" r="2.4" fill="${ink}"/><circle cx="38.5" cy="29" r="2.4" fill="${ink}"/><circle cx="26.3" cy="28.2" r=".8" fill="#fff"/><circle cx="39.3" cy="28.2" r=".8" fill="#fff"/>`,
      beaming: `<path d="M22.5 30q3-3.4 6 0M35.5 30q3-3.4 6 0" stroke="${ink}" stroke-width="2.3" fill="none" stroke-linecap="round"/>`,
      cool: `<rect x="19.5" y="25" width="11" height="7.5" rx="3" fill="#2b1e19"/><rect x="33.5" y="25" width="11" height="7.5" rx="3" fill="#2b1e19"/><path d="M30.5 27.5h3" stroke="#2b1e19" stroke-width="2"/><path d="M21.5 26.5l3 0" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".7"/>`
    }[mood];
    const mouth = {
      sleepy: `<path d="M29.5 38.5h5" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/><text x="47" y="16" font-family="Nunito, sans-serif" font-weight="800" font-size="10" fill="#9a7bd1">z</text><text x="53" y="9" font-family="Nunito, sans-serif" font-weight="800" font-size="7" fill="#9a7bd1">z</text>`,
      calm: `<path d="M28 37.5q4 3 8 0" stroke="${ink}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,
      happy: `<path d="M26.5 36.5q5.5 5.5 11 0" stroke="${ink}" stroke-width="2.3" fill="none" stroke-linecap="round"/>`,
      beaming: `<path d="M26 35.5q6 9 12 0z" fill="${ink}"/><path d="M28.6 39.2q3.4 2.2 6.8 0" stroke="#ff7385" stroke-width="2" fill="none" stroke-linecap="round"/>`,
      cool: `<path d="M27 37q6 5 11-1" stroke="${ink}" stroke-width="2.3" fill="none" stroke-linecap="round"/>`
    }[mood];
    const cheeks = mood === 'sleepy' || mood === 'calm' ? '' : `<circle cx="21.5" cy="36" r="3.2" fill="#ff7385" opacity=".45"/><circle cx="42.5" cy="36" r="3.2" fill="#ff7385" opacity=".45"/>`;
    return `<svg viewBox="0 0 64 64" role="img" aria-label="Your sun is feeling ${mood}">
      <defs><radialGradient id="buddyFace" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#ffe3ad"/><stop offset=".6" stop-color="#ffb46b"/><stop offset="1" stop-color="#ff9466"/></radialGradient></defs>
      <g class="rays" stroke="#ffb877" stroke-width="3.2" stroke-linecap="round" opacity="${mood === 'sleepy' ? .45 : 1}">${rays}</g>
      <circle cx="32" cy="32" r="19.5" fill="url(#buddyFace)"/>${cheeks}${eyes}${mouth}</svg>`;
  }
  return { badge, glyph, medal, sunCheck, buddy };
})();
