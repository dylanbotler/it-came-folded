// The printing. Each side is 1200 by 900: four panels across, two down.
// Side B is drawn as you see it once the sheet has been turned over.

export const PW = 300, PH = 450;

const T = (x, y, s, size = 17, o = '') => `<text x="${x}" y="${y}" font-size="${size}" ${o}>${s}</text>`;
const mid = 'text-anchor="middle"';
const bold = 'font-weight="700"';

// ---------- side A, the map ----------

const PLACES = [
  // name, x, y, label dx, dy, anchor, size
  ['Quay Hinnock', 215, 690, -16, 6, 'end', 19],
  ['Long Wait', 440, 640, 0, 34, 'middle', 18],
  ['Gantry Cross', 600, 450, 26, -22, 'start', 18],
  ['Great Marrable', 760, 700, 0, 34, 'middle', 15],
  ['Little Marrable', 735, 590, 26, 8, 'start', 24],
  ['Mugwell', 1080, 640, 0, -20, 'middle', 19],
  ['Thrupple', 1000, 330, 0, 34, 'middle', 19],
  ['Upper Stint', 810, 330, 0, 32, 'middle', 16],
  ['Nether Stint', 770, 110, 0, -18, 'middle', 16],
  ['Fennick', 1050, 120, 0, -18, 'middle', 17],
  ['Oddmarsh', 480, 810, 0, 32, 'middle', 17],
];

const road = (d, w, fill, edge) =>
  `<path d="${d}" fill="none" stroke="${edge}" stroke-width="${w + 3}"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="${w}"/>`;

const RED = '#d8392b', YEL = '#ffd95a', LANE = '#ffffff', INK = '#2c2a33';

const MAIN = ['M1200 610 L1080 640 C990 680 860 670 760 700 C700 660 650 540 600 450',
  'M600 450 C560 540 500 600 440 640 C370 680 290 650 215 690'];
const SECOND = ['M600 450 C580 330 520 240 440 190 C390 200 370 290 345 400 C330 520 270 610 215 690',
  'M600 450 C680 420 740 370 810 330 C890 310 940 340 1000 330 C1080 320 1120 270 1200 250',
  'M810 330 C850 240 800 170 770 110 C860 60 960 140 1050 120 L1200 90'];
const LANES = ['M760 700 L735 590 L660 555', 'M440 640 C430 720 460 760 480 810 C600 850 690 790 760 700',
  'M1000 330 C1030 420 1100 520 1080 640', 'M1050 120 C1020 190 1040 270 1000 330',
  'M480 810 L500 900', 'M1080 640 C1100 740 1060 820 1080 900'];

const COAST = 'M330 0 C300 60 225 90 235 160 C245 230 300 260 285 330 C270 400 190 420 190 490 C190 560 255 590 235 640 C225 670 180 680 175 710 C170 760 225 790 210 840 L205 900';

const tree = (x, y) => `<path d="M${x} ${y}l-9 17h18zM${x} ${y + 9}l-11 18h22z" fill="#7fb069"/>`;

export const A = `
<rect width="1200" height="900" fill="#f1f3d9"/>
<path d="M300 40 C420 10 600 60 590 190 C580 300 470 330 400 290 C330 250 250 110 300 40z" fill="#e4d3ab"/>
<path d="M350 80 C430 50 550 100 540 180 C530 260 460 270 410 240 C360 200 310 120 350 80z" fill="#d8c08f"/>
<path d="M920 720 C980 690 1040 740 1030 800 C1010 860 930 860 900 820 C880 780 880 740 920 720z" fill="#e6dcc4"/>
<path d="M900 420 C960 400 1010 450 990 510 C960 560 880 560 860 510 C850 460 860 430 900 420z" fill="#cfe3b0"/>
${[[890, 440], [925, 430], [950, 470], [905, 490], [940, 510], [1130, 400], [1155, 430], [350, 760], [380, 780], [345, 800], [640, 50], [665, 70]].map(p => tree(...p)).join('')}
<path d="${COAST} L0 900 L0 0z" fill="#a7d6e6"/>
<path d="${COAST}" fill="none" stroke="#4d9ab8" stroke-width="3"/>
<path d="${COAST}" fill="none" stroke="#4d9ab8" stroke-width="1" transform="translate(-12 0)" opacity=".6"/>
<path d="M660 200 C700 180 720 220 710 270 C705 310 660 320 650 280 C640 250 640 215 660 200z" fill="#a7d6e6" stroke="#4d9ab8" stroke-width="2"/>
<path d="M665 312 C650 400 540 420 520 520 C500 640 330 720 208 740" fill="none" stroke="#5fb0d0" stroke-width="5"/>
<path d="M1200 760 L850 770 C700 790 560 730 440 662 C350 620 330 480 390 380 C450 300 560 120 600 0" fill="none" stroke="${INK}" stroke-width="5"/>
<path d="M1200 760 L850 770 C700 790 560 730 440 662 C350 620 330 480 390 380 C450 300 560 120 600 0" fill="none" stroke="#f1f3d9" stroke-width="2.4" stroke-dasharray="12 12"/>
${LANES.map(d => road(d, 4, LANE, '#8d8778')).join('')}
${SECOND.map(d => road(d, 6, YEL, '#8a7430')).join('')}
${MAIN.map(d => road(d, 8, RED, '#7d1b14')).join('')}
<g stroke="#3a6f8c" stroke-width="1" opacity=".35">${[1, 2, 3].map(i => `<path d="M${i * 300} 0V900"/>`).join('')}<path d="M0 450H1200"/></g>
<g fill="${INK}">
${PLACES.map(([n, x, y, dx, dy, a, s]) => `<circle cx="${x}" cy="${y}" r="8" fill="#fff" stroke="${INK}" stroke-width="3"/><text x="${x + dx}" y="${y + dy}" font-size="${s}" text-anchor="${a}" ${bold} stroke="#f1f3d9" stroke-width="5" paint-order="stroke">${n}</text>`).join('')}
${T(455, 135, 'MOOR', 34, mid + ' letter-spacing="8" fill="#8a6b2f"')}
${T(683, 250, 'Reservoir', 13, mid + ' font-style="italic" fill="#1f5f7d"')}
${T(683, 266, '(no fishing)', 11, mid + ' font-style="italic" fill="#1f5f7d"')}
${T(966, 812, 'Gravel', 20, mid + ' fill="#7a6a45"')}${T(966, 834, 'pits', 20, mid + ' fill="#7a6a45"')}
${T(925, 545, 'Hanger Wood', 13, mid + ' font-style="italic" fill="#3f6b2c"')}
${T(432, 612, 'Level crossing', 13, mid + ' font-style="italic"')}
${T(1186, 175, 'Continued on Sheet 15', 14, 'transform="rotate(90 1186 175)" ' + mid)}
${T(1186, 520, 'Continued on Sheet 15', 14, 'transform="rotate(90 1186 520)" ' + mid)}
</g>
<g fill="#1f5f7d">
${T(110, 300, 'S E A', 38, mid + ' font-style="italic" letter-spacing="6"')}
${T(95, 585, 'More sea', 24, mid + ' font-style="italic"')}
</g>
<g transform="translate(115 125)" stroke="#1f5f7d" fill="none" stroke-width="2"><circle r="46"/><circle r="38" stroke-width="1"/><path d="M0-62 L11 0 L0 62 L-11 0z" fill="#fff"/><path d="M0-62 L11 0 L-11 0z" fill="${RED}"/><path d="M-46 0H-11M11 0H46"/></g>
${T(115, 58, 'N', 20, mid + ' fill="#1f5f7d" ' + bold)}
<g transform="translate(40 440)" fill="none" stroke="#1f5f7d" stroke-width="3"><path d="M0 0q12-16 24 0t24 0t24 0t24 0"/></g>
<g transform="translate(60 800)" stroke="${INK}" stroke-width="2"><path d="M-20 10h50l-9 14h-32z" fill="#fff"/><path d="M4 8V-26L28 4z" fill="${RED}"/></g>
<g fill="#fff" stroke="${INK}" stroke-width="2"><rect x="26" y="858" width="60" height="9" fill="${INK}"/><rect x="86" y="858" width="60" height="9"/></g>
${T(26, 850, '0', 13)}${T(86, 850, '2', 13, mid)}${T(146, 850, '4 miles', 13, mid)}
<g fill="#3a6f8c" ${bold}>${['A', 'B', 'C', 'D'].map((l, i) => T(i * 300 + 150, 22, l, 18, mid)).join('')}${T(12, 232, '1', 18)}${T(12, 760, '2', 18)}</g>
`;

// ---------- side B, everything else ----------

const at = (c, r, s, over = false) =>
  `<g transform="translate(${c * PW} ${r * PH})${over ? ` rotate(180 ${PW / 2} ${PH / 2})` : ''}">${s}</g>`;
const head = (s, col = '#1d6fb0') => `<rect x="18" y="20" width="264" height="42" fill="${col}"/>${T(150, 49, s, 22, mid + ' fill="#fff" ' + bold)}`;

const car = (body) => `<path d="M-74 0 Q-76-28-46-30 L-26-56 Q-22-60-14-60 H22 Q30-60 36-54 L56-30 Q78-28 76 0z" fill="${body}"/><path d="M-32-32 L-18-51 H2 V-32zM9-32 V-51 H22 Q26-51 30-47 L42-32z" fill="#dff1f8"/><circle cx="-44" cy="2" r="15" fill="#2c2a33"/><circle cx="44" cy="2" r="15" fill="#2c2a33"/><circle cx="-44" cy="2" r="6" fill="#fff"/><circle cx="44" cy="2" r="6" fill="#fff"/>`;

const cover = `<rect width="300" height="450" fill="#1d7fc6"/>
<path d="M0 300 C70 250 130 320 190 280 C240 250 270 262 300 250 V450 H0z" fill="#8cc63f"/>
<path d="M0 360 C90 300 170 390 300 320 V450 H0z" fill="#6aa82e"/>
<path d="M120 450 C130 400 190 380 170 340 C160 315 190 300 196 282 L204 280 C204 305 186 318 196 340 C215 385 180 410 200 450z" fill="#fff"/>
<circle cx="236" cy="222" r="26" fill="#ffe14d"/>
<g transform="translate(112 352) rotate(-4) scale(.92)">${car('#e2472f')}</g>
<rect x="0" y="30" width="300" height="128" fill="#fff"/>
${T(150, 62, "HALFPENNY'S", 24, mid + ' fill="#1d7fc6" ' + bold + ' letter-spacing="3"')}
${T(150, 103, 'ROAD MAP', 43, mid + ' fill="#e2472f" ' + bold)}
${T(150, 141, 'Sheet 14', 27, mid + ' fill="#2c2a33"')}
${T(24, 196, 'The Marrables', 24, 'fill="#fff" ' + bold)}${T(24, 224, 'and the Coast', 24, 'fill="#fff" ' + bold)}`;

const back = `<rect width="300" height="450" fill="#1d7fc6"/>
<rect x="24" y="30" width="252" height="118" fill="#fff"/>
${T(150, 66, "HALFPENNY'S", 23, mid + ' fill="#1d7fc6" ' + bold + ' letter-spacing="2"')}
${T(150, 98, 'maps lie flat', 24, mid + ' fill="#2c2a33"')}${T(150, 128, 'in any weather', 24, mid + ' fill="#2c2a33"')}
<g fill="#fff">${T(150, 200, 'Also in this series', 20, mid + ' ' + bold)}
${T(150, 232, 'Sheet 13: The Sea', 19, mid)}${T(150, 260, 'Sheet 15: More Marrables', 19, mid)}${T(150, 288, 'Sheet 16: Out of print', 19, mid)}</g>
<g transform="translate(150 368)"><circle r="46" fill="#ffe14d"/>${T(0, -8, 'PRICE', 17, mid + ' ' + bold)}${T(0, 24, '3/6', 32, mid + ' ' + bold)}</g>
${T(150, 438, 'Halfpenny & Daughter', 15, mid + ' fill="#fff"')}`;

const tyres = `<rect width="300" height="450" fill="#ffd23f"/>
<circle cx="150" cy="218" r="104" fill="#2c2a33"/><circle cx="150" cy="218" r="60" fill="#ffd23f"/><circle cx="150" cy="218" r="48" fill="#f7f4ea"/><circle cx="150" cy="218" r="11" fill="#2c2a33"/>
<g stroke="#ffd23f" stroke-width="3">${Array.from({ length: 24 }, (_, i) => `<path d="M150 116v14" transform="rotate(${i * 15} 150 218)"/>`).join('')}</g>
${T(150, 56, 'PUMMERY', 42, mid + ' fill="#c62f1d" ' + bold)}${T(150, 90, 'TYRES', 30, mid + ' ' + bold + ' letter-spacing="8"')}
${T(150, 372, 'Still round', 34, mid + ' ' + bold)}${T(150, 404, 'when you get there', 24, mid)}`;

const INDEX = [['Fennick', 'D1'], ['Gantry Cross', 'C1'], ['Gravel pits', 'D2'], ['Great Marrable', 'C2'], ['Hanger Wood', 'D2'], ['Little Marrable', 'C2'], ['Long Wait', 'B2'],
  ['Moor', 'B1'], ['Mugwell', 'D2'], ['Nether Stint', 'C1'], ['Oddmarsh', 'B2'], ['Quay Hinnock', 'A2'], ['Reservoir', 'C1'], ['Sea', 'A1'], ['Sea, more', 'A2'], ['Thrupple', 'D1'], ['Upper Stint', 'C1']];
const list = (rows, gap) => rows.map(([n, g], i) => T(26, 104 + i * gap, n, 23) + T(274, 104 + i * gap, g, 23, 'text-anchor="end" ' + bold)).join('');

const keyRows = [
  [road('M0 0H56', 8, RED, '#7d1b14'), 'Main road'],
  [road('M0 0H56', 6, YEL, '#8a7430'), 'Other road'],
  [road('M0 0H56', 4, LANE, '#8d8778'), 'Lane, with cow'],
  [`<path d="M0 0H56" stroke="${INK}" stroke-width="6"/><path d="M0 0H56" stroke="#fffdf4" stroke-width="3" stroke-dasharray="10 10"/>`, 'Railway'],
  [tree(28, -14), 'Tree (not to scale)'],
  [`<circle cx="28" r="9" fill="#fff" stroke="${INK}" stroke-width="3"/>`, 'Place'],
  ['', 'No place'],
];
const DN = ['Gantry Cross', 'Great Marrable', 'Mugwell', 'Quay Hinnock', 'Thrupple'];
const DD = [[], [12], [25, 13], [18, 22, 35], [16, 26, 13, 34]];

export const B = `<rect width="1200" height="900" fill="#fffdf4"/><g fill="#2c2a33">
${at(0, 0, tyres)}
${at(1, 0, head('INDEX: F to L') + list(INDEX.slice(0, 7), 40))}
${at(2, 0, head('INDEX: M to U') + list(INDEX.slice(7), 34))}
${at(3, 0, cover)}
${at(0, 1, head('KEY', '#3f8f3a') + keyRows.map(([g, s], i) => `<g transform="translate(26 ${104 + i * 47})">${g}</g>` + T(100, 111 + i * 47, s, 21)).join(''))}
${at(1, 1, back, true)}
${at(2, 1, head('HOW FAR IS IT', '#3f8f3a') + DN.map((n, i) => `<rect x="18" y="${86 + i * 58}" width="264" height="48" fill="${i % 2 ? '#e8f2dc' : '#f4f8ea'}"/>` + (i < 4 ? '' : '')
  + T(26, 105 + i * 58, n, 17, bold) + DD[i].map((d, j) => T(40 + j * 62, 128 + i * 58, d + ' ' + 'ABCD'[j], 18)).join('')).join('')
  + T(26, 398, 'A Gantry Cross   B Great Marrable', 14) + T(26, 418, 'C Mugwell   D Quay Hinnock', 14) + T(26, 438, 'Miles. Longer if lost.', 14, 'font-style="italic"'))}
${at(3, 1, head('TO REFOLD', '#c62f1d') + [
  ['Lay flat, map side up.', 1], ['(You can no longer', 0], ['read this.)', 0], ['1  Right-hand quarter', 1], ['over to the left.', 2], ['2  Top half down', 1], ['over the bottom.', 2], ['3  Left two-thirds', 1], ['over to the right.', 2], ['4  Left over right', 1], ['once more.', 2], ['It came folded.', 0]
].map(([s, k], i) => T(k === 2 ? 48 : 24, 94 + i * 30, s, 22, k === 0 ? 'font-style="italic" fill="#8a2a1c"' : '')).join(''))}
</g>`;

// What each panel is called, for anyone who can't see it.
export const NAMES = {
  A00: 'the map: sea, and a compass', A01: 'the map: moor', A02: 'the map: the reservoir and both Stints', A03: 'the map: Fennick and Thrupple',
  A10: 'the map: Quay Hinnock and more sea', A11: 'the map: Long Wait, the level crossing and Oddmarsh', A12: 'the map: both Marrables', A13: 'the map: Mugwell and the gravel pits',
  B00: 'an advertisement for tyres', B01: 'the index, F to L', B02: 'the index, M to U', B03: 'the front cover',
  B10: 'the key', B11: 'the back cover', B12: 'how far it is', B13: 'how to refold it: lay flat, map side up; right-hand quarter over to the left; top half down over the bottom; left two-thirds over to the right; left over right once more',
};
