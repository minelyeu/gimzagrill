/* Gimza Grill — иллюстрации блюд (SVG), пока нет настоящих фото.
 * Единый стиль: блюдо на деревянной доске с полосками от гриля, тёплые цвета, лёгкий пар. */
(function (root) {
  'use strict';
  const C = {
    board: '#efdcc2', boardEdge: '#e3c9a6', stripe: '#e2c7a3',
    lavash: '#ecc68e', lavashEdge: '#c98f4a', lavashIn: '#f7dfb3', mark: '#b8722f',
    meat: '#9b5428', meat2: '#7b3c1b', leaf: '#6cae4d', leaf2: '#4f9038', tomato: '#e5472d', tomatoIn: '#f58b6b',
    bun: '#e2a24f', bun2: '#c8833a', crumb: '#f0bd6e', paper: '#fffaf2', brand: '#d9381e', brand2: '#f2b134',
  };
  const SAUCE = { white: '#fff6e6', salsa: '#e0402a', cheese: '#f5c12d', signature: '#f08a24', shrimp: '#fff6e6' };

  // доска с полосками от гриля (без clipPath — полоски считаются как хорды круга)
  function board() {
    const cx = 120, cy = 126, r = 100;
    let s = `<ellipse cx="${cx}" cy="${cy + 6}" rx="${r}" ry="${r}" fill="${C.boardEdge}"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="${C.board}"/>`;
    for (let d = -72; d <= 72; d += 24) {
      const L = Math.sqrt(r * r - d * d) - 10;
      s += `<line x1="${-L}" y1="${d}" x2="${L}" y2="${d}" stroke="${C.stripe}" stroke-width="7" stroke-linecap="round" transform="translate(${cx} ${cy}) rotate(-32)"/>`;
    }
    return s + `<ellipse cx="120" cy="196" rx="74" ry="11" fill="#5a2c10" opacity=".13"/>`;
  }
  const steam = (x, y) => `<g class="steam" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".75">
    <path d="M${x - 14} ${y} q-6 -9 0 -18 q6 -9 0 -18"/><path d="M${x + 2} ${y - 4} q-6 -9 0 -18 q6 -9 0 -18"/><path d="M${x + 18} ${y} q-6 -9 0 -18 q6 -9 0 -18"/></g>`;
  const flame = (x, y, s = 1, fill = '#fff') => `<path transform="translate(${x} ${y}) scale(${s})" fill="${fill}" d="M0 -12c4 5 9 8 9 15a9 9 0 0 1-18 0c0-4 2-7 4-9 0 3 1 5 3 5 2-4 1-8 2-11z"/>`;
  const crumbs = (pts, col = C.crumb) => pts.map(([x, y, r = 2.2]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/>`).join('');
  const drizzle = (d, col, w = 5) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

  // ---------- шаурма ----------
  function shawarma(o) {
    const sauce = o.sauce || 'white', k = Math.min(1.3, Math.max(0.6, Number(o.size) || 1)), sc = Object.hasOwn(SAUCE, sauce) ? SAUCE[sauce] : SAUCE.white;
    let top = `<ellipse cx="120" cy="72" rx="38" ry="14" fill="${C.lavashIn}"/>
      <path d="M82 72 q6 -22 18 -10 q6 -20 18 -8 q8 -20 20 -6 q12 -14 16 10" fill="${C.leaf}" stroke="${C.leaf2}" stroke-width="2"/>
      <rect x="90" y="50" width="19" height="15" rx="5" fill="${C.meat}"/><rect x="114" y="44" width="18" height="16" rx="5" fill="${C.meat2}"/>
      <rect x="134" y="52" width="16" height="14" rx="5" fill="${C.meat}"/>
      <circle cx="110" cy="58" r="9" fill="${C.tomato}"/><circle cx="110" cy="58" r="4.5" fill="${C.tomatoIn}"/>`;
    if (sauce === 'shrimp') top += `<path d="M118 60 q10 -14 22 -4 q-4 2 -6 6 q-8 -6 -14 2z" fill="#f48a68"/><path d="M96 66 q8 -12 18 -4 q-4 2 -5 5 q-6 -5 -11 1z" fill="#f48a68"/>`;
    if (sauce === 'cheese') top += `<path d="M98 58 l14 -10 l10 12z" fill="#f7cf4a"/>`;
    top += drizzle('M88 60 l9 -8 l9 8 l9 -8 l9 8 l9 -8 l9 7', sc, 5);
    return `<g transform="translate(120 136) rotate(-16) scale(${k}) translate(-120 -128)">
      <rect x="82" y="68" width="76" height="132" rx="36" fill="${C.lavash}" stroke="${C.lavashEdge}" stroke-width="2.5"/>
      <path d="M92 98 l18 -10 M98 120 l26 -14 M120 104 l20 -11" stroke="${C.mark}" stroke-width="5" stroke-linecap="round" opacity=".5"/>
      ${top}
      <path d="M80 150 L160 130 L160 172 Q160 202 120 202 Q80 202 80 172 Z" fill="${C.paper}" stroke="#e8dccb" stroke-width="2"/>
      <path d="M80 160 L160 140 L160 150 L80 170 Z" fill="${C.brand}"/>
      ${flame(120, 184, 0.9, C.brand)}
      ${sauce === 'signature' ? `<circle cx="150" cy="182" r="13" fill="${C.brand2}"/><path d="M150 174 l2.4 5 5.4.6-4 3.7 1.1 5.3-4.9-2.7-4.9 2.7 1.1-5.3-4-3.7 5.4-.6z" fill="#fff"/>` : ''}
    </g>`;
  }

  function burger() {
    const sesame = [[96, 84, -20], [114, 76, 10], [134, 80, -10], [150, 92, 20], [106, 98, 30], [126, 94, -30], [142, 106, 0]]
      .map(([x, y, a]) => `<ellipse cx="${x}" cy="${y}" rx="4.5" ry="2.4" fill="#fff3d4" transform="rotate(${a} ${x} ${y})"/>`).join('');
    return `<path d="M62 160 Q62 184 120 184 Q178 184 178 160 Z" fill="${C.bun}" stroke="${C.bun2}" stroke-width="2"/>
      <rect x="56" y="138" width="128" height="26" rx="13" fill="#c9772f"/>${crumbs([[70, 146], [88, 152], [104, 145], [122, 153], [140, 146], [158, 152], [172, 146], [96, 158, 1.8], [150, 158, 1.8]])}
      <path d="M58 138 q10 -10 20 0 q10 -10 20 0 q10 -10 20 0 q10 -10 20 0 q10 -10 20 0 q10 -10 22 0" fill="${C.leaf}" stroke="${C.leaf2}" stroke-width="2"/>
      <rect x="70" y="122" width="100" height="10" rx="5" fill="${C.tomato}"/>
      ${drizzle('M74 126 q8 8 16 0 q8 8 16 0 q8 8 16 0 q8 8 16 0 q8 8 16 0', SAUCE.white, 4)}
      <path d="M60 124 Q60 62 120 62 Q180 62 180 124 Z" fill="#e7a752" stroke="${C.bun2}" stroke-width="2"/>
      <path d="M80 92 Q92 72 116 70" fill="none" stroke="#f6cf8a" stroke-width="7" stroke-linecap="round"/>${sesame}${steam(120, 52)}`;
  }

  function hotdog() {
    return `<g transform="rotate(-12 120 130)">
      <rect x="42" y="108" width="156" height="44" rx="22" fill="#dc9a48"/>
      <rect x="30" y="104" width="180" height="26" rx="13" fill="#b9472a"/><rect x="40" y="108" width="150" height="6" rx="3" fill="#d9704f"/>
      ${drizzle('M44 117 l10 -6 l10 8 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 6', '#f5c22b', 4.5)}
      <rect x="46" y="124" width="148" height="40" rx="20" fill="#eab066" stroke="${C.bun2}" stroke-width="2"/>
      <path d="M62 136 Q100 128 150 134" fill="none" stroke="#f7d29a" stroke-width="6" stroke-linecap="round"/></g>${steam(120, 82)}`;
  }

  function fries() {
    const sticks = [[84, 64, -10], [98, 54, -4], [112, 48, 2], [126, 52, 6], [140, 58, 10], [154, 68, 16], [104, 70, -2], [132, 68, 4], [118, 62, 0]]
      .map(([x, y, a]) => `<rect x="${x - 6}" y="${y}" width="12" height="80" rx="3" fill="#f4c64c" stroke="#d6a032" stroke-width="2" transform="rotate(${a} ${x} ${y + 80})"/>`).join('');
    return `${sticks}<path d="M74 118 L166 118 L154 198 L86 198 Z" fill="${C.brand}"/>
      <path d="M74 118 L166 118 L164 132 L76 132 Z" fill="#b92c15"/>
      <path d="M79 150 L161 150 L159 162 L81 162 Z" fill="#fff" opacity=".92"/>${flame(120, 184, 1.1, C.brand2)}`;
  }

  function shrimp() {
    const one = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})">
      <path d="M-34 6 C-30 -22 14 -30 34 -6 C22 -6 18 4 22 14 C4 0 -18 4 -34 6Z" fill="#e0a03e" stroke="#c4822a" stroke-width="2"/>
      ${crumbs([[-20, -6], [-8, -14], [6, -16], [-14, 2, 1.8], [2, -6, 1.8], [16, -10, 1.8]], '#f3c46e')}
      <path d="M32 -8 l16 -12 l-4 16 l12 4 l-22 6z" fill="#ef6a3a"/></g>`;
    return `${one(102, 102, -18)}${one(140, 128, 12)}${one(96, 152, 4)}
      <ellipse cx="164" cy="168" rx="22" ry="9" fill="#fff"/><ellipse cx="164" cy="164" rx="18" ry="6" fill="${SAUCE.salsa}"/>`;
  }

  function nuggets() {
    const blob = (x, y, a, s = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">
      <path d="M-24 -6 C-22 -22 2 -24 14 -18 C28 -12 28 6 18 14 C4 24 -20 20 -24 6 Z" fill="#dc9b45" stroke="#c07f2e" stroke-width="2"/>
      ${crumbs([[-12, -8], [0, -14], [10, -4], [-4, 4, 1.8], [8, 8, 1.8], [-14, 6, 1.8]], '#f1c06c')}</g>`;
    return `${blob(92, 108, -10)}${blob(138, 100, 14)}${blob(112, 142, 4, 1.05)}${blob(158, 140, -20, .95)}${blob(80, 154, 24, .9)}
      <ellipse cx="164" cy="182" rx="20" ry="8" fill="#fff"/><ellipse cx="164" cy="178" rx="16" ry="5.5" fill="${SAUCE.cheese}"/>`;
  }

  function doner() {
    return `<path d="M64 120 Q64 96 120 96 Q176 96 176 120 Z" fill="${C.lavashIn}"/>
      <path d="M70 112 q8 -18 20 -6 q8 -18 20 -4 q8 -18 22 -2 q8 -16 20 0 q8 -12 16 6" fill="${C.leaf}" stroke="${C.leaf2}" stroke-width="2"/>
      <path d="M78 104 l20 -16 M96 104 l18 -20 M120 104 l14 -22 M138 104 l18 -18" stroke="${C.meat}" stroke-width="9" stroke-linecap="round"/>
      <path d="M86 100 l16 -12 M128 100 l14 -14" stroke="${C.meat2}" stroke-width="7" stroke-linecap="round"/>
      <circle cx="110" cy="92" r="8" fill="${C.tomato}"/><circle cx="110" cy="92" r="4" fill="${C.tomatoIn}"/>
      <circle cx="146" cy="94" r="7" fill="none" stroke="#9b4a8c" stroke-width="3"/>
      ${drizzle('M76 98 l10 -7 l10 8 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 7', SAUCE.white, 4.5)}
      <path d="M60 116 Q60 192 120 192 Q180 192 180 116 Q150 128 120 128 Q90 128 60 116 Z" fill="${C.lavash}" stroke="${C.lavashEdge}" stroke-width="2.5"/>
      <path d="M84 146 l22 -8 M118 156 l28 -10 M96 172 l20 -7" stroke="${C.mark}" stroke-width="5" stroke-linecap="round" opacity=".45"/>
      <path d="M70 158 Q120 176 170 158 L166 172 Q120 196 74 172 Z" fill="${C.paper}"/><path d="M71 162 Q120 180 169 162 L168 167 Q120 186 72 167 Z" fill="${C.brand}"/>${steam(120, 70)}`;
  }

  function openShawarma() {
    return `<ellipse cx="120" cy="132" rx="82" ry="58" fill="${C.lavash}" stroke="${C.lavashEdge}" stroke-width="2.5"/>
      <path d="M66 118 l24 -12 M70 150 l30 -16 M150 112 l20 -10 M146 160 l24 -12" stroke="${C.mark}" stroke-width="5" stroke-linecap="round" opacity=".45"/>
      <path d="M78 128 q10 -16 22 -4 q10 -16 22 -2 q10 -16 22 0 q10 -12 20 4 q-6 18 -24 14 q-14 12 -30 4 q-18 8 -32 -16z" fill="${C.leaf}" stroke="${C.leaf2}" stroke-width="2"/>
      <rect x="88" y="120" width="18" height="13" rx="4" fill="${C.meat}"/><rect x="112" y="128" width="18" height="13" rx="4" fill="${C.meat2}"/>
      <rect x="136" y="118" width="17" height="13" rx="4" fill="${C.meat}"/><rect x="100" y="140" width="16" height="12" rx="4" fill="${C.meat2}"/><rect x="128" y="146" width="16" height="12" rx="4" fill="${C.meat}"/>
      <circle cx="122" cy="114" r="8" fill="${C.tomato}"/><circle cx="122" cy="114" r="4" fill="${C.tomatoIn}"/>
      <circle cx="150" cy="144" r="8" fill="${C.tomato}"/><circle cx="150" cy="144" r="4" fill="${C.tomatoIn}"/>
      <circle cx="90" cy="146" r="7" fill="#a6d07a"/><circle cx="90" cy="146" r="3.5" fill="#e3f1c9"/>
      ${drizzle('M80 132 l12 -8 l12 9 l12 -9 l12 9 l12 -9 l12 9 l12 -8', SAUCE.white, 4.5)}
      ${drizzle('M86 152 l12 -7 l12 8 l12 -8 l12 8 l12 -7', SAUCE.salsa, 3.5)}${steam(120, 76)}`;
  }

  function pizza() {
    let crimp = '';
    for (let i = 0; i <= 12; i++) {
      const a = Math.PI * (1 - i / 12), x = 120 + Math.cos(a) * 74, y = 156 - Math.sin(a) * 66;
      crimp += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="9" ry="7" fill="#cf8a3e" transform="rotate(${(90 - i * 15)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
    }
    return `<path d="M46 156 A74 66 0 0 1 194 156 Z" fill="#e3a75b"/>${crimp}
      <path d="M60 150 A60 52 0 0 1 180 150 Z" fill="#eab46c"/>
      <path d="M146 156 Q166 128 188 156 Z" fill="#f6cf4a"/><circle cx="160" cy="150" r="4" fill="${C.tomato}"/><circle cx="172" cy="146" r="3.5" fill="${C.tomato}"/><circle cx="178" cy="153" r="3" fill="${C.meat}"/>
      ${crumbs([[92, 126, 3], [112, 116, 2.6], [132, 124, 3], [104, 140, 2.6], [124, 138, 3], [146, 132, 2.4]], '#5f9a3c')}
      <path d="M80 142 Q100 120 126 118" fill="none" stroke="#f6d39c" stroke-width="6" stroke-linecap="round"/>${steam(120, 86)}`;
  }

  // ---------- сэндвич: две половинки с полосками гриля ----------
  function sandwich(o) {
    const sc = Object.hasOwn(SAUCE, o.sauce) ? SAUCE[o.sauce] : SAUCE.white;
    const half = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})">
      <rect x="-64" y="8" width="128" height="22" rx="10" fill="#d4934a"/>
      <rect x="-62" y="-6" width="124" height="18" rx="7" fill="${sc}"/>
      <rect x="-54" y="-4" width="20" height="12" rx="4" fill="${C.meat}"/><rect x="-26" y="-2" width="18" height="11" rx="4" fill="${C.meat2}"/>
      <rect x="2" y="-4" width="20" height="12" rx="4" fill="${C.meat}"/><rect x="30" y="-2" width="18" height="11" rx="4" fill="${C.meat2}"/>
      <circle cx="-10" cy="4" r="5" fill="${C.tomato}"/><circle cx="50" cy="3" r="4.5" fill="${C.leaf}"/>
      <rect x="-66" y="-36" width="132" height="34" rx="15" fill="#ecbd73" stroke="#c98f4a" stroke-width="2.5"/>
      <path d="M-46 -30 l14 22 M-16 -32 l14 24 M14 -32 l14 24 M42 -30 l12 20" stroke="#9a5a22" stroke-width="5.5" stroke-linecap="round" opacity=".5"/></g>`;
    const drip = o.sauce === 'cheese' ? `<path d="M70 168 q4 12 0 16 q-4 -4 0 -16z M150 172 q4 10 0 14 q-4 -4 0 -14z" fill="${sc}"/>` : '';
    const chili = o.sauce === 'salsa' ? `<path d="M168 84 q14 -6 18 8 q-10 -2 -18 -8z" fill="${C.tomato}"/><path d="M168 84 l-6 -6" stroke="${C.leaf2}" stroke-width="3" stroke-linecap="round"/>` : '';
    return `${half(128, 108, -7)}${half(112, 158, 5)}${drip}${chili}${steam(120, 66)}`;
  }

  // ---------- картофельные дольки ----------
  function wedges() {
    const w = (x, y, r, s = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">
      <path d="M-27 8 Q0 -28 27 8 Q0 16 -27 8Z" fill="#b8661f"/><path d="M-22 7 Q0 -17 22 7 Q0 11 -22 7Z" fill="#f2c26a"/><path d="M-12 2 Q0 -6 12 2" fill="none" stroke="#fbe2a6" stroke-width="3" stroke-linecap="round"/></g>`;
    const all = [[84, 116, -20], [110, 104, 10], [140, 112, -8], [72, 146, 24], [100, 140, -30, 1.1], [130, 146, 16, 1.1],
      [160, 140, -14], [88, 172, 6], [118, 174, -18], [150, 168, 28]].map((a) => w(...a)).join('');
    return `${all}${crumbs([[96, 126, 2], [126, 128, 2], [146, 156, 2], [80, 160, 2], [112, 158, 2]], '#5f9a3c')}
      <ellipse cx="170" cy="92" rx="22" ry="9" fill="#ddd2c4"/><path d="M148 92 v14 a22 9 0 0 0 44 0 v-14" fill="${C.paper}"/>
      <ellipse cx="170" cy="92" rx="18" ry="6.5" fill="${C.tomato}"/>${steam(112, 82)}`;
  }

  // ---------- напитки: без логотипов, только цвет упаковки ----------
  const DRINKS = {
    green: { can: true, body: '#5fae2e', band: '#e4f04a', stripe: '#2f7d1c' },
    cola: { can: true, body: '#d42a1f', band: '#fff', stripe: '#a51a12' },
    glass: { can: false, body: '#3a1f14', band: '#d9381e', cap: '#c9c2b8', liquid: '#3a1f14' },
    orange: { can: false, body: '#f39a1e', band: '#2e7fd6', cap: '#f6c234', liquid: '#f6a52c', plastic: true },
  };
  function drink(o) {
    const d = Object.hasOwn(DRINKS, o.kind) ? DRINKS[o.kind] : DRINKS.cola;
    const ice = `<g opacity=".9"><rect x="58" y="160" width="20" height="18" rx="4" fill="#e9f5fb" transform="rotate(-14 68 169)"/><rect x="160" y="166" width="18" height="16" rx="4" fill="#e9f5fb" transform="rotate(12 169 174)"/></g>`;
    if (d.can) {
      return `${ice}<ellipse cx="120" cy="186" rx="30" ry="8" fill="#8f8a84"/>
        <path d="M90 64 h60 v118 a30 8 0 0 1 -60 0z" fill="${d.body}"/>
        <path d="M90 104 q30 14 60 -6 v26 q-30 18 -60 4z" fill="${d.band}"/>
        <path d="M90 140 q30 10 60 -4" fill="none" stroke="${d.stripe}" stroke-width="6"/>
        <ellipse cx="120" cy="64" rx="30" ry="8" fill="#cfcac3"/><ellipse cx="120" cy="64" rx="24" ry="5.5" fill="#b4aea6"/>
        <rect x="112" y="60" width="16" height="5" rx="2.5" fill="#8f8a84"/>
        <rect x="96" y="70" width="7" height="104" rx="3.5" fill="#fff" opacity=".28"/>
        ${crumbs([[104, 90, 2.4], [140, 156, 2.2], [132, 82, 1.8], [110, 166, 1.8]], 'rgba(255,255,255,.7)')}`;
    }
    const neck = d.plastic ? 'M108 50 h24 v16 q14 10 16 28' : 'M110 50 h20 v26 q16 12 18 30';
    return `${ice}<rect x="108" y="38" width="24" height="14" rx="4" fill="${d.cap}"/>
      <path d="${neck} v74 a28 8 0 0 1 -56 0 v-74 ${d.plastic ? 'q2 -18 16 -28' : 'q2 -18 18 -30'} z" fill="${d.liquid}" stroke="rgba(0,0,0,.18)" stroke-width="2"/>
      <rect x="92" y="122" width="56" height="34" fill="${d.band}"/>      <path d="M100 139 h40" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/>
      <rect x="98" y="86" width="7" height="90" rx="3.5" fill="#fff" opacity=".25"/>`;
  }

  // ---------- шашлык стейками в лепёшке ----------
  const MEAT = { pork: ['#8a4520', '#6a3014'], chicken: ['#d9a05a', '#b9782f'] };
  function kebab(o) {
    const [m1, m2] = Object.hasOwn(MEAT, o.kind) ? MEAT[o.kind] : MEAT.pork;
    let steaks = '';
    for (let i = 0; i < 7; i++) {
      const x = 64 + i * 17;
      steaks += `<rect x="${x}" y="${104 + Math.abs(3 - i) * 2}" width="14" height="44" rx="5" fill="${i % 2 ? m2 : m1}" transform="rotate(-24 ${x + 7} 126)"/>
        <path d="M${x + 2} ${116 + Math.abs(3 - i) * 2} l10 6 M${x + 2} ${130 + Math.abs(3 - i) * 2} l10 6" stroke="rgba(40,16,4,.45)" stroke-width="3" stroke-linecap="round" transform="rotate(-24 ${x + 7} 126)"/>`;
    }
    const rings = [[84, 104], [108, 98], [132, 100], [156, 106], [96, 120], [144, 118], [120, 112]]
      .map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="6" fill="none" stroke="#b0458f" stroke-width="3.2" transform="rotate(-10 ${x} ${y})"/>`).join('');
    return `<g transform="rotate(-8 120 130)">
      <ellipse cx="120" cy="150" rx="92" ry="42" fill="#d9a35c"/><ellipse cx="120" cy="140" rx="90" ry="40" fill="#efc07a" stroke="#c98f4a" stroke-width="2.5"/>
      <ellipse cx="120" cy="132" rx="76" ry="24" fill="${SAUCE.white}"/>${steaks}${rings}
      ${crumbs([[78, 150, 2.2], [104, 156, 2.2], [136, 156, 2.2], [160, 146, 2.2]], '#5f9a3c')}
      <path d="M44 156 q76 34 152 0" fill="none" stroke="#c98f4a" stroke-width="3" opacity=".6"/></g>${steam(120, 74)}`;
  }

  // ---------- комбо: открытая шаурма — мясо, дольки, салат, два соуса ----------
  function combo(o) {
    const [m1, m2] = Object.hasOwn(MEAT, o.kind) ? MEAT[o.kind] : MEAT.pork;
    let meat = '';
    for (let i = 0; i < 6; i++) {
      const x = 62 + i * 15, y = 130 + i * 6;
      meat += `<rect x="${x}" y="${y}" width="15" height="46" rx="6" fill="${i % 2 ? m2 : m1}" transform="rotate(-38 ${x + 7} ${y + 23})"/>`;
    }
    const wedge = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-22 7 Q0 -22 22 7 Q0 13 -22 7Z" fill="#b8661f"/><path d="M-18 6 Q0 -13 18 6 Q0 9 -18 6Z" fill="#f2c26a"/></g>`;
    return `<ellipse cx="120" cy="132" rx="88" ry="60" fill="${C.lavash}" stroke="${C.lavashEdge}" stroke-width="2.5"/>
      ${[[96, 92, -10], [122, 86, 14], [146, 96, -24], [108, 104, 30]].map((a) => wedge(...a)).join('')}
      <path d="M144 132 q10 -16 24 -6 q12 -10 18 8 q4 16 -12 20 q-12 10 -24 0 q-14 -4 -6 -22z" fill="#d6ecb0" stroke="#a6cf74" stroke-width="2"/>
      <path d="M150 140 l20 -4 M154 150 l18 -2" stroke="#a6cf74" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="160" cy="118" r="7" fill="${C.tomato}"/><circle cx="160" cy="118" r="3.5" fill="${C.tomatoIn}"/>
      ${meat}
      <ellipse cx="66" cy="94" rx="17" ry="7" fill="#ddd2c4"/><path d="M49 94 v10 a17 7 0 0 0 34 0 v-10" fill="${C.paper}"/><ellipse cx="66" cy="94" rx="14" ry="5" fill="${C.tomato}"/>
      <ellipse cx="176" cy="168" rx="17" ry="7" fill="#ddd2c4"/><path d="M159 168 v10 a17 7 0 0 0 34 0 v-10" fill="${C.paper}"/><ellipse cx="176" cy="168" rx="14" ry="5" fill="${SAUCE.white}"/>
      ${steam(116, 70)}`;
  }

  const DRAW = { shawarma, burger, hotdog, fries, shrimp, nuggets, doner, openShawarma, pizza, sandwich, wedges, drink, kebab, combo };
  function svg(o) {
    o = o || {};
    const f = Object.hasOwn(DRAW, o.art) ? DRAW[o.art] : shawarma;
    return `<svg class="art" viewBox="0 0 240 240" role="img" aria-hidden="true" focusable="false">${board()}${f(o)}</svg>`;
  }
  const logo = (cls = '') => `<svg class="logo-flame ${cls}" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="23" fill="#d9381e"/>
    <path class="fl-out" d="M24 8c5 6 12 10 12 19a12 12 0 0 1-24 0c0-5 3-9 6-12 0 4 1 7 4 7 3-5 1-10 2-14z" fill="#f2b134"/>
    <path class="fl-in" d="M24 22c2.5 3 6 5 6 9a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 .8 3 2 3 1.4-2 .6-4 1-6z" fill="#fff4dc"/></svg>`;

  root.GimzaArt = { svg, logo };
})(typeof window !== 'undefined' ? window : globalThis);
