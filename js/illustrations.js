/* =====================================================================
   Illustration library — hand-built SVG so the app works offline and
   every graphic scales crisply. Exposes window.TWArt.
   ===================================================================== */
window.TWArt = (function () {
  'use strict';

  const C = {
    green: '#1FAF6A', greenD: '#0B7A45', greenL: '#6FE3A6',
    red: '#E5484D', redD: '#A81E2C', redL: '#FF9A9D',
    yellow: '#FFC83D', yellowD: '#D99A00',
    navy: '#0B1B3F', sky: '#4CC3FF', orange: '#FF8A3D', purple: '#8B5CF6',
    cream: '#FFF6E5'
  };

  let n = 0;
  const uid = p => 'tw' + p + (++n);
  const f1 = v => v.toFixed(1);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function mix(a, b, t) {
    const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const A = p(a), B = p(b);
    return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
  }

  function starPath(cx, cy, R, r, pts = 5) {
    let d = '';
    for (let i = 0; i < pts * 2; i++) {
      const rr = i % 2 ? r : R;
      const a = (i * Math.PI) / pts - Math.PI / 2;
      d += (i ? 'L' : 'M') + f1(cx + Math.cos(a) * rr) + ' ' + f1(cy + Math.sin(a) * rr);
    }
    return d + 'Z';
  }

  const sparklePath = 'M0 -10C1.2 -2.4 2.4 -1.2 10 0C2.4 1.2 1.2 2.4 0 10C-1.2 2.4 -2.4 1.2 -10 0C-2.4 -1.2 -1.2 -2.4 0 -10Z';

  /* ---------- Choice glyphs (48 x 48 box) ---------- */
  const GLYPHS = {
    sun: f => {
      let r = '';
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        r += `<line x1="${f1(24 + Math.cos(a) * 14.5)}" y1="${f1(24 + Math.sin(a) * 14.5)}" x2="${f1(24 + Math.cos(a) * 21)}" y2="${f1(24 + Math.sin(a) * 21)}"/>`;
      }
      return `<g stroke="${f}" stroke-width="4.5" stroke-linecap="round">${r}</g><circle cx="24" cy="24" r="9.5" fill="${f}"/>`;
    },
    moon: f => `<path fill="${f}" d="M29 4a20 20 0 1 0 15 30A16 16 0 0 1 29 4z"/><path fill="${f}" d="${starPath(40, 10, 4, 1.6)}"/>`,
    coffee: f => `<path fill="${f}" d="M7 18h27v11a11 11 0 0 1-11 11h-5A11 11 0 0 1 7 29z"/><path fill="none" stroke="${f}" stroke-width="4" d="M34 21h2a6 6 0 0 1 0 12h-3"/><path fill="none" stroke="${f}" stroke-width="3.5" stroke-linecap="round" d="M15 3c-3 3 3 6 0 9M24 3c-3 3 3 6 0 9"/><rect x="4" y="42" width="33" height="4" rx="2" fill="${f}"/>`,
    leaf: (f, d) => `<path fill="${f}" d="M7 41C5 19 20 6 43 5c1 23-12 37-36 36z"/><path fill="none" stroke="${d}" stroke-width="3" stroke-linecap="round" d="M11 37L33 15M20 28h9M24 23v-8"/>`,
    mountain: (f, d) => `<path fill="${f}" d="M2 42L17 14l8 13 6-9 15 24z"/><path fill="${d}" opacity=".4" d="M17 14l-5 10 5-2 4 3z"/><circle cx="38" cy="9" r="4.5" fill="${f}"/>`,
    wave: f => `<g fill="none" stroke="${f}" stroke-width="5" stroke-linecap="round"><path d="M4 17c5-6 9-6 13 0s9 6 14 0 9-6 13 0"/><path d="M4 31c5-6 9-6 13 0s9 6 14 0 9-6 13 0"/></g>`,
    plane: f => `<path fill="${f}" d="M24 3c2 0 3.5 2.5 3.5 6v9l16 9v5l-16-5v10l5 4v4l-8.5-2-8.5 2v-4l5-4V27l-16 5v-5l16-9V9c0-3.5 1.5-6 3.5-6z"/>`,
    home: (f, d) => `<path fill="${f}" d="M24 5l20 17h-5v20H9V22H4z"/><rect x="19" y="29" width="10" height="13" rx="2" fill="${d}"/>`,
    book: f => `<path fill="${f}" d="M5 9c7-2 13-1 18 3v30c-5-4-11-5-18-3zM25 12c5-4 11-5 18-3v30c-7-2-13-1-18 3z"/>`,
    music: f => `<path fill="none" stroke="${f}" stroke-width="4.5" stroke-linejoin="round" d="M18 36V10l22-5v26"/><circle cx="12.5" cy="36.5" r="6.5" fill="${f}"/><circle cx="34.5" cy="31.5" r="6.5" fill="${f}"/>`,
    city: (f, d) => `<path fill="${f}" d="M4 44V20h11v24zM17 44V6h14v38zM33 44V15h11v29z"/><g fill="${d}"><rect x="21" y="11" width="6" height="4" rx="1"/><rect x="21" y="19" width="6" height="4" rx="1"/><rect x="21" y="27" width="6" height="4" rx="1"/><rect x="7" y="25" width="5" height="4" rx="1"/><rect x="36" y="20" width="5" height="4" rx="1"/><rect x="36" y="28" width="5" height="4" rx="1"/></g>`,
    tree: (f, d) => `<rect x="20.5" y="28" width="7" height="16" rx="2" fill="${f}"/><circle cx="24" cy="18" r="15" fill="${f}"/><circle cx="18" cy="14" r="4" fill="${d}" opacity=".3"/>`,
    rocket: (f, d) => `<path fill="${C.orange}" d="M19 35l5 11 5-11z"/><path fill="${f}" d="M24 2c11 7 12 20 8 31H16C12 22 13 9 24 2z"/><path fill="${f}" d="M16 25l-8 10 9-2zM32 25l8 10-9-2z"/><circle cx="24" cy="17" r="4.5" fill="${d}"/>`,
    heart: f => `<path fill="${f}" d="M24 43C10 33 3 25 3 16 3 9 8 4.5 14.5 4.5c4 0 7.5 2.3 9.5 6 2-3.7 5.5-6 9.5-6C40 4.5 45 9 45 16c0 9-7 17-21 27z"/>`,
    globe: f => `<g fill="none" stroke="${f}" stroke-width="3.5"><circle cx="24" cy="24" r="19"/><ellipse cx="24" cy="24" rx="8" ry="19"/><path d="M5 24h38M8 14h32M8 34h32"/></g>`,
    star: f => `<path fill="${f}" stroke="${f}" stroke-width="3" stroke-linejoin="round" d="${starPath(24, 25, 21, 9)}"/>`
  };

  /** 3D badge illustration for a choice card. */
  function icon(name, side) {
    const pal = side === 'b' ? [C.redL, C.red, C.redD] : [C.greenL, C.green, C.greenD];
    const g = uid('ig');
    const glyph = GLYPHS[name] || GLYPHS.star;
    return `<svg viewBox="0 0 120 120" class="illu" aria-hidden="true" focusable="false">
      <defs><radialGradient id="${g}" cx="34%" cy="28%" r="78%">
        <stop offset="0" stop-color="#ffffff" stop-opacity=".95"/>
        <stop offset=".22" stop-color="${pal[0]}"/>
        <stop offset=".72" stop-color="${pal[1]}"/>
        <stop offset="1" stop-color="${pal[2]}"/></radialGradient></defs>
      <ellipse cx="60" cy="110" rx="34" ry="6" fill="#000" opacity=".22"/>
      <circle cx="60" cy="58" r="46" fill="${pal[2]}"/>
      <circle cx="60" cy="55" r="46" fill="url(#${g})"/>
      <ellipse cx="42" cy="30" rx="15" ry="8" fill="#fff" opacity=".35" transform="rotate(-32 42 30)"/>
      <g transform="translate(36 32)">
        <g transform="translate(0 3)" opacity=".45">${glyph(pal[2], pal[2])}</g>
        ${glyph(C.cream, pal[2])}
      </g>
    </svg>`;
  }

  /** Emoji, built-in icon name, or image path/URL. */
  function illustration(value, side) {
    if (!value) return icon('star', side);
    if (GLYPHS[value]) return icon(value, side);
    if (/^[\w\-]+\.(png|jpe?g|gif|webp|svg)$/i.test(value) || /[\/:]/.test(value)) return `<img src="${esc(value)}" alt="" loading="lazy" decoding="async">`;
    return `<span class="emoji">${esc(value)}</span>`;
  }

  /* ---------- Characters (bust, 120 x 150 box) ---------- */
  const TEAM = [
    { skin: '#F3D2B5', hair: '#231A1A', style: 'bun', shirt: '#4CC3FF', glasses: true },
    { skin: '#8A5536', hair: '#17100E', style: 'curly', shirt: '#FF8A3D' },
    { skin: '#E2A67C', hair: '#2A1C15', style: 'short', shirt: '#8B5CF6', wave: 'right' },
    { skin: '#C88A60', style: 'hijab', cloth: '#2F6FDE', shirt: '#2F6FDE' },
    { skin: '#F1CBA9', hair: '#9A5A2A', style: 'long', shirt: '#14B8A6' },
    { skin: '#5C3825', hair: '#120C0A', style: 'buzz', beard: true, shirt: '#FFC83D' }
  ];

  function bust(o, x, y, s, bob) {
    const gH = uid('hd'), gS = uid('sh');
    const skin = o.skin, skinD = mix(skin, '#000000', 0.16);
    const shirt = o.shirt, shirtD = mix(shirt, '#000000', 0.28);
    const hair = o.hair || '#222';
    const hijab = o.style === 'hijab';
    const ey = hijab ? 64 : 62;
    let back = '', front = '', beard = '';

    switch (o.style) {
      case 'short':
        front = `<path fill="${hair}" d="M30 60C26 32 43 22 61 22c20 0 33 13 29 38-3-11-11-18-24-18-9 6-25 6-36 18z"/>`;
        break;
      case 'bun':
        back = `<circle cx="60" cy="22" r="13" fill="${hair}"/>`;
        front = `<path fill="${hair}" d="M30 62C27 36 42 26 60 26s33 10 30 36c-6-14-18-20-30-20S36 48 30 62z"/>`;
        break;
      case 'long':
        back = `<path fill="${hair}" d="M27 60C24 32 41 21 60 21s36 11 33 39l3 50c-8 7-22 6-26-2H50c-4 8-18 9-26 2z"/>`;
        front = `<path fill="${hair}" d="M30 58c0-23 15-32 31-32 18 0 30 11 29 32-8-12-22-18-38-14-8 2-16 7-22 14z"/>`;
        break;
      case 'curly':
        back = [[32, 50, 12], [36, 34, 12], [50, 24, 13], [68, 23, 13], [84, 32, 12], [89, 48, 11], [29, 64, 8], [91, 64, 8]]
          .map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${hair}"/>`).join('');
        front = [[40, 37, 9], [52, 32, 9], [66, 32, 9], [79, 38, 9]]
          .map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${hair}"/>`).join('');
        break;
      case 'buzz':
        front = `<path fill="${hair}" d="M31 56c0-20 13-29 29-29s29 9 29 29c-6-9-16-13-29-13s-23 4-29 13z"/>`;
        if (o.beard) beard = `<path fill="${hair}" d="M32 62c1 22 13 32 28 32s27-10 28-32c-4 10-10 14-14 14-3-4-8-5-14-5s-11 1-14 5c-4 0-10-4-14-14z"/>`;
        break;
    }

    const shoulders = `<path fill="url(#${gS})" d="M8 152c0-34 20-52 52-52s52 18 52 52z"/>`;
    const collar = hijab ? '' : `<path fill="${C.cream}" d="M47 101l13 15 13-15-6-3-7 8-7-8z"/>`;
    const lanyard = hijab
      ? `<rect x="52" y="128" width="16" height="20" rx="3" fill="#fff"/><rect x="55" y="132" width="10" height="3" rx="1.5" fill="${shirtD}"/>`
      : `<path fill="none" stroke="${C.yellow}" stroke-width="3" d="M47 106l13 24 13-24"/><rect x="52" y="128" width="16" height="20" rx="3" fill="#fff"/><rect x="55" y="132" width="10" height="3" rx="1.5" fill="${shirtD}"/>`;

    const head = hijab
      ? `<path fill="${o.cloth}" d="M60 20C33 20 22 42 24 70c1 22-4 40-14 60h100c-10-20-15-38-14-60 2-28-9-50-36-50z"/>
         <path fill="none" stroke="${mix(o.cloth, '#000000', 0.3)}" stroke-width="2.5" opacity=".55" d="M30 104c14 12 46 12 60 0"/>
         <path fill="#fff" opacity=".18" d="M40 30c8-6 18-8 26-6-14 2-22 8-28 18z"/>
         <ellipse cx="60" cy="64" rx="23" ry="26" fill="url(#${gH})"/>`
      : `<rect x="51" y="80" width="18" height="24" rx="7" fill="${skinD}"/>
         <circle cx="30.5" cy="63" r="6" fill="${skinD}"/><circle cx="89.5" cy="63" r="6" fill="${skinD}"/>
         ${back}<circle cx="60" cy="60" r="30" fill="url(#${gH})"/>`;

    const glasses = o.glasses
      ? `<g fill="#ffffff" fill-opacity=".14" stroke="#1E1420" stroke-width="2.2"><circle cx="48" cy="${ey}" r="8"/><circle cx="72" cy="${ey}" r="8"/><path d="M56 ${ey}h8" fill="none"/></g>`
      : '';

    const face = `
      <ellipse cx="45" cy="${ey + 9}" rx="5" ry="3" fill="#FF6B6B" opacity=".28"/>
      <ellipse cx="75" cy="${ey + 9}" rx="5" ry="3" fill="#FF6B6B" opacity=".28"/>
      <path d="M43 ${ey - 9}q5-3.5 10 0M67 ${ey - 9}q5-3.5 10 0" stroke="${hijab ? '#2A1C15' : hair}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <ellipse cx="48" cy="${ey}" rx="3.4" ry="4" fill="#1E1420"/><ellipse cx="72" cy="${ey}" rx="3.4" ry="4" fill="#1E1420"/>
      <circle cx="49.3" cy="${ey - 1.5}" r="1.3" fill="#fff"/><circle cx="73.3" cy="${ey - 1.5}" r="1.3" fill="#fff"/>
      <path d="M60 ${ey + 3}q-2.5 4 1 5" stroke="${skinD}" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M50 ${ey + 11}Q60 ${ey + 21} 70 ${ey + 11}Q60 ${ey + 14} 50 ${ey + 11}Z" fill="#5B1F24"/>
      <path d="M53 ${ey + 12.3}Q60 ${ey + 14.5} 67 ${ey + 12.3}l-1 1.8Q60 ${ey + 15.8} 54 ${ey + 14}z" fill="#fff"/>
      ${glasses}`;

    let arm = '';
    if (o.wave) {
      const right = o.wave === 'right';
      const px = right ? 98 : 22;
      const d = right ? 'M96 124C104 100 110 86 116 74' : 'M24 124C16 100 10 86 4 74';
      const hx = right ? 118 : 2;
      arm = `<g><animateTransform attributeName="transform" type="rotate" values="-7 ${px} 120;9 ${px} 120;-7 ${px} 120" dur="1.3s" repeatCount="indefinite"/>
        <path d="${d}" stroke="${shirt}" stroke-width="18" stroke-linecap="round" fill="none"/>
        <circle cx="${hx}" cy="66" r="10.5" fill="${skin}"/>
        <path d="M${hx - 6} 58q6-6 12 0" stroke="${skinD}" stroke-width="2" fill="none" opacity=".5"/></g>`;
    }

    const bobAnim = bob ? `<animateTransform attributeName="transform" type="translate" values="0 0;0 ${-bob.amp};0 0" dur="${bob.dur}s" begin="${bob.begin}s" repeatCount="indefinite"/>` : '';

    return `<g transform="translate(${x} ${y}) scale(${s})"><g>${bobAnim}
      <defs>
        <radialGradient id="${gH}" cx="40%" cy="34%" r="72%"><stop offset="0" stop-color="${mix(skin, '#ffffff', 0.28)}"/><stop offset=".6" stop-color="${skin}"/><stop offset="1" stop-color="${mix(skin, '#000000', 0.14)}"/></radialGradient>
        <linearGradient id="${gS}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(shirt, '#ffffff', 0.18)}"/><stop offset="1" stop-color="${shirtD}"/></linearGradient>
      </defs>
      ${arm}${shoulders}${collar}${head}${front}${beard}${face}${lanyard}
    </g></g>`;
  }

  function archCard(x, y, letter, grad, s, begin) {
    const rot = letter === 'A' ? -10 : 10;
    return `<g transform="translate(${x} ${y}) scale(${s})"><g>
      <animateTransform attributeName="transform" type="translate" values="0 0;0 -12;0 0" dur="5s" begin="${begin}s" repeatCount="indefinite"/>
      <g transform="rotate(${rot} 32 50)">
        <path d="M2 36a30 30 0 0 1 60 0v50a8 8 0 0 1-8 8H10a8 8 0 0 1-8-8z" fill="#000" opacity=".25" transform="translate(4 8)"/>
        <path d="M2 36a30 30 0 0 1 60 0v50a8 8 0 0 1-8 8H10a8 8 0 0 1-8-8z" fill="url(#${grad})" stroke="${C.cream}" stroke-width="4"/>
        <circle cx="32" cy="36" r="15" fill="${C.cream}"/>
        <text x="32" y="45" text-anchor="middle" font-family="Lilita One, Arial Rounded MT Bold, sans-serif" font-size="25" fill="${letter === 'A' ? C.greenD : C.redD}">${letter}</text>
        <rect x="14" y="62" width="36" height="6" rx="3" fill="${C.cream}" opacity=".85"/>
        <rect x="20" y="73" width="24" height="5" rx="2.5" fill="${C.cream}" opacity=".5"/>
      </g></g></g>`;
  }

  function sparkles(list) {
    return list.map(([x, y, s, c], i) =>
      `<g transform="translate(${x} ${y}) scale(${s / 10})"><path d="${sparklePath}" fill="${c}"><animate attributeName="opacity" values="1;.15;1" dur="${2 + (i % 3) * 0.6}s" begin="-${i * 0.45}s" repeatCount="indefinite"/></path></g>`
    ).join('');
  }

  /* ---------- Welcome hero: globe + team ---------- */
  function hero() {
    const gG = uid('gl'), gS = uid('gs'), clip = uid('gc'), gA = uid('ca'), gB = uid('cb'), glow = uid('glw'), land = uid('ld');
    const cx = 280, cy = 228, R = 168, P = 340;
    const tile = ox => `<g transform="translate(${ox} 0)" fill="url(#${land})">
      <path d="M20 120C40 90 90 85 110 110c15 20-10 40-5 65 5 25-25 40-45 25-20-15-15-40-30-50-15-10-20-20-10-30z"/>
      <path d="M90 230c20-10 40 5 38 30-2 30-13 60-28 75-8-15-5-40-15-60-7-17-7-37 5-45z"/>
      <path d="M170 110c20-15 60-18 80-5 12 10 5 25-10 30-15 5-25 15-20 35 5 25-10 60-25 70-13-15-10-40-20-55-10-15-15-35-7-50-8-10-6-20 2-25z"/>
      <path d="M255 95c30-10 70 0 80 25 7 20-10 35-30 40-15 5-20 20-30 15-13-7-10-25-20-35-10-12-15-35 0-45z"/>
      <path d="M290 250c15-8 38-2 40 12 2 14-15 22-30 18-14-4-20-22-10-30z"/>
    </g>`;
    const pins = [[196, 168], [338, 140], [374, 262], [226, 302], [300, 214]];
    const links = [[0, 1], [1, 2], [3, 4], [4, 0], [2, 3]];
    const arcs = links.map(([a, b], i) => {
      const [x1, y1] = pins[a], [x2, y2] = pins[b];
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 - 70;
      return `<path d="M${x1} ${y1}Q${mx} ${my} ${x2} ${y2}" fill="none" stroke="${C.yellow}" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="4 8"><animate attributeName="stroke-dashoffset" from="0" to="-24" dur="1.2s" begin="-${i * 0.3}s" repeatCount="indefinite"/></path>`;
    }).join('');
    const pinEls = pins.map(([x, y], i) => `
      <circle cx="${x}" cy="${y}" r="5" fill="none" stroke="${C.yellow}" stroke-width="2"><animate attributeName="r" values="5;17" dur="2.2s" begin="-${i * 0.4}s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur="2.2s" begin="-${i * 0.4}s" repeatCount="indefinite"/></circle>
      <circle cx="${x}" cy="${y}" r="6" fill="${C.yellow}" stroke="${C.navy}" stroke-width="2.5"/>`).join('');
    const orbit = `M${cx - 238} ${cy}A238 62 0 1 0 ${cx + 238} ${cy}A238 62 0 1 0 ${cx - 238} ${cy}`;

    const people = [
      [TEAM[0], 6, 384, 1.1, -0.2], [TEAM[4], 422, 384, 1.1, -1.1],
      [TEAM[1], 98, 364, 1.2, -0.7], [TEAM[3], 318, 364, 1.2, -1.6],
      [TEAM[2], 200, 344, 1.33, -0.4]
    ].map(([o, x, y, s, b]) => bust(o, x, y, s, { amp: 3, dur: 3.2, begin: b })).join('');

    return `<svg viewBox="0 0 560 540" class="hero-svg" role="img" aria-label="A smiling international team gathered in front of a glowing globe, with floating A and B cards">
      <defs>
        <radialGradient id="${gG}" cx="36%" cy="30%" r="78%"><stop offset="0" stop-color="#A6E8FF"/><stop offset=".45" stop-color="#3BA8F0"/><stop offset="1" stop-color="#173E9C"/></radialGradient>
        <radialGradient id="${gS}" cx="34%" cy="28%" r="80%"><stop offset=".5" stop-color="#06123A" stop-opacity="0"/><stop offset="1" stop-color="#06123A" stop-opacity=".6"/></radialGradient>
        <radialGradient id="${glow}"><stop offset="0" stop-color="#4CC3FF" stop-opacity=".5"/><stop offset="1" stop-color="#4CC3FF" stop-opacity="0"/></radialGradient>
        <linearGradient id="${land}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8CF0B8"/><stop offset="1" stop-color="#2FBF78"/></linearGradient>
        <clipPath id="${clip}"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath>
        <linearGradient id="${gA}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3BD68A"/><stop offset="1" stop-color="${C.greenD}"/></linearGradient>
        <linearGradient id="${gB}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF7A7E"/><stop offset="1" stop-color="${C.redD}"/></linearGradient>
      </defs>
      <circle cx="${cx}" cy="${cy}" r="${R + 90}" fill="url(#${glow})"/>
      <g transform="rotate(-14 ${cx} ${cy})"><ellipse cx="${cx}" cy="${cy}" rx="238" ry="62" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="2" stroke-dasharray="3 7"/></g>
      <circle cx="${cx}" cy="${cy + 6}" r="${R}" fill="#0A1E5C"/>
      <circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#${gG})"/>
      <g clip-path="url(#${clip})">
        <g transform="translate(${cx - R} ${cy - R})"><g>
          ${tile(0)}${tile(P)}
          <animateTransform attributeName="transform" type="translate" from="0 0" to="-${P} 0" dur="30s" repeatCount="indefinite"/>
        </g></g>
        <g fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="1.5">
          <ellipse cx="${cx}" cy="${cy}" rx="${R}" ry="34"/><ellipse cx="${cx}" cy="${cy - 84}" rx="${R - 24}" ry="22"/><ellipse cx="${cx}" cy="${cy + 84}" rx="${R - 24}" ry="22"/>
          <ellipse cx="${cx}" cy="${cy}" rx="62" ry="${R}"/><ellipse cx="${cx}" cy="${cy}" rx="124" ry="${R}"/>
        </g>
      </g>
      <circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#${gS})"/>
      <ellipse cx="${cx - 66}" cy="${cy - 92}" rx="54" ry="24" fill="#fff" opacity=".2" transform="rotate(-32 ${cx - 66} ${cy - 92})"/>
      ${arcs}${pinEls}
      <g transform="rotate(-14 ${cx} ${cy})">
        <path d="M${cx - 238} ${cy}A238 62 0 0 0 ${cx + 238} ${cy}" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="2.5" stroke-dasharray="3 7"/>
        <g><path d="M13 0L-9 -8L-4 0L-9 8Z" fill="${C.cream}"/><path d="M-4 0L-9 8L-1 2Z" fill="#B9C6E6"/>
          <animateMotion path="${orbit}" dur="14s" rotate="auto" repeatCount="indefinite"/></g>
      </g>
      ${sparkles([[120, 34, 11, C.yellow], [452, 22, 9, C.sky], [534, 236, 10, C.orange], [36, 236, 8, C.purple], [440, 336, 7, C.yellow], [136, 318, 7, C.sky], [262, 26, 7, C.cream]])}
      <ellipse cx="${cx}" cy="545" rx="300" ry="70" fill="#4CC3FF" opacity=".12"/>
      ${people}
    </svg>`;
  }

  /* ---------- Celebration team (thanks screen) ---------- */
  function team() {
    const waves = [{ wave: 'left' }, {}, { wave: 'right' }, {}, {}, { wave: 'right' }];
    const people = TEAM.map((o, i) => bust(Object.assign({}, o, waves[i]), i * 104, 70 - (i % 2) * 12, 1.1, { amp: 6, dur: 1.6, begin: -i * 0.27 })).join('');
    return `<svg viewBox="-24 0 700 250" class="team-svg" role="img" aria-label="Six smiling colleagues from around the world cheering together">
      ${sparkles([[20, 30, 12, C.yellow], [180, 14, 9, C.sky], [330, 26, 13, C.orange], [480, 12, 9, C.purple], [640, 36, 12, C.yellow], [600, 120, 7, C.sky], [70, 130, 7, C.orange]])}
      ${people}
    </svg>`;
  }

  /* ---------- Completion medal ---------- */
  function medal() {
    const g = uid('md');
    return `<svg viewBox="0 0 140 150" class="medal-svg" aria-hidden="true" focusable="false">
      <defs><radialGradient id="${g}" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#FFF1B8"/><stop offset=".5" stop-color="#FFC83D"/><stop offset="1" stop-color="#C98A00"/></radialGradient></defs>
      <path d="M44 80L22 142l22-11 12 18 14-60z" fill="${C.green}"/><path d="M44 80L22 142l22-11 4 6 8-55z" fill="${C.greenD}" opacity=".5"/>
      <path d="M96 80l22 62-22-11-12 18-14-60z" fill="${C.red}"/><path d="M96 80l22 62-22-11-4 6-8-55z" fill="${C.redD}" opacity=".5"/>
      <circle cx="70" cy="62" r="50" fill="#B87A00"/>
      <circle cx="70" cy="57" r="50" fill="url(#${g})"/>
      <circle cx="70" cy="57" r="39" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-dasharray="2 6"/>
      <path d="${starPath(70, 59, 25, 10.5)}" fill="#fff"/>
      <ellipse cx="52" cy="32" rx="14" ry="7" fill="#fff" opacity=".45" transform="rotate(-30 52 32)"/>
    </svg>`;
  }

  /* ---------- Small brand globe ---------- */
  function miniGlobe() {
    const g = uid('mg');
    return `<svg viewBox="0 0 44 44" class="mini-globe" aria-hidden="true" focusable="false">
      <defs><radialGradient id="${g}" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#A6E8FF"/><stop offset=".5" stop-color="#3BA8F0"/><stop offset="1" stop-color="#173E9C"/></radialGradient></defs>
      <circle cx="22" cy="22" r="17" fill="url(#${g})"/>
      <g fill="none" stroke="#FFF6E5" stroke-opacity=".75" stroke-width="1.6"><ellipse cx="22" cy="22" rx="7" ry="17"/><path d="M5 22h34M8 13.5h28M8 30.5h28"/></g>
      <ellipse cx="22" cy="22" rx="21" ry="6.5" fill="none" stroke="${C.yellow}" stroke-width="2" transform="rotate(-20 22 22)"/>
    </svg>`;
  }

  return { icon, illustration, hero, team, medal, miniGlobe, colors: C };
})();
