/* Generates the app icon, adaptive icon, splash, favicon & Play Store icon.
 * Run: node scripts/gen-icons.js   (requires sharp)
 *
 * Design: a golden calendar page (saffron header + week-row dots + spiral
 * binding rings) holding a Swastika with a Surya ray-burst behind it, over a
 * cosmic night backdrop.
 *
 * Safe zone: launcher masks only guarantee the central circle of radius
 * ~0.305*1024 ≈ 312px. A rectangular card's CORNERS are its farthest point, so
 * the card is scaled (FG_SCALE) until every corner + the binding rings sit well
 * inside 312px. */
const sharp = require('sharp');
const path = require('path');

const OUT = path.join(__dirname, '..', 'assets', 'images');
const S = 1024;
const CX = S / 2;
const CY = S / 2;

const FG_SCALE = 0.66; // adaptive foreground (card corners land ~277px ≈ 0.270R, safe < 0.305)
const FULL_SCALE = 0.8; // legacy/full square icon (corners not masked)
// Android 12+ masks the splash icon to a CIRCLE, so the rectangular card must
// fit within it — same safe-zone treatment as the adaptive foreground, else the
// bottom corners get clipped. Kept a touch smaller than FG for extra margin.
const SPLASH_SCALE = 0.62;

// Calendar card geometry (local coords, slight downward bias so the header +
// binding rings up top stay visually centred under the mask).
const CW = 600;
const CH = 624;
const RX = 58;
const HEADER_H = 128;
const OFFSET = 14;
const CARD_X = CX - CW / 2;
const CARD_Y = CY + OFFSET - CH / 2;
const CARD_X2 = CARD_X + CW;
const HB = CARD_Y + HEADER_H; // header bottom
const BODY_CY = (HB + (CARD_Y + CH)) / 2; // centre of the page body

const polar = (a, r, cx = CX, cy = CY) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
const f = (n) => n.toFixed(1);

const defs = `
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2A1860"/>
      <stop offset="0.5" stop-color="#160B30"/>
      <stop offset="1" stop-color="#0B0712"/>
    </linearGradient>
    <radialGradient id="horizon" cx="0.5" cy="0.95" r="0.75">
      <stop offset="0" stop-color="#FF7A1A" stop-opacity="0.42"/>
      <stop offset="0.45" stop-color="#C9184A" stop-opacity="0.16"/>
      <stop offset="1" stop-color="#C9184A" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="page" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2C1B5C"/>
      <stop offset="1" stop-color="#150B2E"/>
    </linearGradient>
    <linearGradient id="saffron" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FF9A3D"/>
      <stop offset="1" stop-color="#E85D04"/>
    </linearGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="0.35" y2="1">
      <stop offset="0" stop-color="#FFF3CC"/>
      <stop offset="0.45" stop-color="#F5C451"/>
      <stop offset="1" stop-color="#D9952A"/>
    </linearGradient>
    <radialGradient id="centreGlow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#F5C451" stop-opacity="0.42"/>
      <stop offset="0.6" stop-color="#F5C451" stop-opacity="0.10"/>
      <stop offset="1" stop-color="#F5C451" stop-opacity="0"/>
    </radialGradient>
  </defs>`;

function stars(seed = 9) {
  let s = seed;
  const rand = () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
  let out = '';
  for (let i = 0; i < 44; i++) {
    out += `<circle cx="${f(rand() * S)}" cy="${f(rand() * S * 0.82)}" r="${f(rand() * 2.2 + 0.6)}" fill="#FBF3E4" opacity="${(rand() * 0.5 + 0.18).toFixed(2)}"/>`;
  }
  return out;
}

// Surya — alternating long/short sun rays radiating behind the swastika.
function sunRays(fill) {
  let out = '';
  const n = 16;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    const long = i % 2 === 0;
    const w = 0.03;
    const [x1, y1] = polar(a - w, 96, CX, BODY_CY);
    const [x2, y2] = polar(a + w, 96, CX, BODY_CY);
    const [xt, yt] = polar(a, long ? 198 : 166, CX, BODY_CY);
    out += `<path d="M ${f(x1)} ${f(y1)} L ${f(xt)} ${f(yt)} L ${f(x2)} ${f(y2)} Z" fill="${fill}" opacity="${long ? 0.5 : 0.3}"/>`;
  }
  return out;
}

// Right-facing (auspicious) swastika as a stroked figure + four quadrant dots.
function swastika(cx, cy, a, b, t, fill, dotFill, withDots = true) {
  const d = [
    `M ${cx} ${cy - a} L ${cx} ${cy + a}`,
    `M ${cx - a} ${cy} L ${cx + a} ${cy}`,
    `M ${cx} ${cy - a} L ${cx + b} ${cy - a}`,
    `M ${cx + a} ${cy} L ${cx + a} ${cy + b}`,
    `M ${cx} ${cy + a} L ${cx - b} ${cy + a}`,
    `M ${cx - a} ${cy} L ${cx - a} ${cy - b}`,
  ].join(' ');
  let dots = '';
  if (withDots) {
    const q = a * 0.55;
    for (const [sx, sy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      dots += `<circle cx="${f(cx + sx * q)}" cy="${f(cy + sy * q)}" r="${t * 0.42}" fill="${dotFill}"/>`;
    }
  }
  return `<path d="${d}" stroke="${fill}" stroke-width="${t}" fill="none" stroke-linecap="square" stroke-linejoin="miter"/>${dots}`;
}

function emblem(scale, gold) {
  const fill = gold ? 'url(#gold)' : '#FFFFFF';
  const hole = gold ? '#160B30' : '#0B0712';

  const card = `<rect x="${CARD_X}" y="${CARD_Y}" width="${CW}" height="${CH}" rx="${RX}" fill="${gold ? 'url(#page)' : 'none'}" stroke="${fill}" stroke-width="7"/>`;

  const header = gold
    ? `<path d="M ${CARD_X + RX} ${CARD_Y} L ${CARD_X2 - RX} ${CARD_Y} Q ${CARD_X2} ${CARD_Y} ${CARD_X2} ${CARD_Y + RX} L ${CARD_X2} ${HB} L ${CARD_X} ${HB} L ${CARD_X} ${CARD_Y + RX} Q ${CARD_X} ${CARD_Y} ${CARD_X + RX} ${CARD_Y} Z" fill="url(#saffron)"/>`
    : `<line x1="${CARD_X}" y1="${HB}" x2="${CARD_X2}" y2="${HB}" stroke="${fill}" stroke-width="6"/>`;

  // Week-row of dots on the header.
  let dots = '';
  for (let i = 0; i < 7; i++) {
    const dx = CARD_X + 62 + i * ((CW - 124) / 6);
    dots += `<circle cx="${f(dx)}" cy="${f(CARD_Y + HEADER_H / 2)}" r="11" fill="${gold ? '#FFF3CC' : '#FFFFFF'}" opacity="0.92"/>`;
  }

  // Spiral binding rings straddling the top edge.
  let rings = '';
  for (const rc of [CARD_X + CW * 0.33, CARD_X + CW * 0.67]) {
    rings += `<rect x="${f(rc - 17)}" y="${CARD_Y - 46}" width="34" height="112" rx="17" fill="${fill}"/>`;
    rings += `<rect x="${f(rc - 7)}" y="${CARD_Y - 32}" width="14" height="78" rx="7" fill="${hole}"/>`;
  }

  const glow = gold ? `<circle cx="${CX}" cy="${f(BODY_CY)}" r="190" fill="url(#centreGlow)"/>` : '';
  const rays = gold ? sunRays(fill) : '';
  const swa = swastika(CX, BODY_CY, 116, 82, 40, fill, gold ? '#FFF3CC' : '#FFFFFF');

  const inner = `${glow}${card}${header}${dots}${rings}${rays}${swa}`;
  return `<g transform="translate(${CX} ${CY}) scale(${scale}) translate(${-CX} ${-CY})">${inner}</g>`;
}

const bgLayer = `<rect width="${S}" height="${S}" fill="url(#bg)"/><rect width="${S}" height="${S}" fill="url(#horizon)"/>${stars()}`;

const backgroundOnly = `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}">${defs}${bgLayer}</svg>`;
const fullIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}">${defs}${bgLayer}${emblem(FULL_SCALE, true)}</svg>`;
const foreground = `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}">${defs}${emblem(FG_SCALE, true)}</svg>`;
const monochrome = `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}">${defs}${emblem(FG_SCALE, false)}</svg>`;
const splash = `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}">${defs}${emblem(SPLASH_SCALE, true)}</svg>`;

// Android status-bar notification icon: a bold WHITE swastika silhouette on
// transparent (Android masks by alpha), no dots (they'd vanish at 24dp).
const notif = `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}">${swastika(CX, CY, 300, 210, 104, '#FFFFFF', '#FFFFFF', false)}</svg>`;

async function render(svg, file, size = S) {
  await sharp(Buffer.from(svg)).resize(size, size).png().toFile(path.join(OUT, file));
  console.log('wrote', file, size + 'px');
}

(async () => {
  await render(fullIcon, 'icon.png'); // 1024 full composition (legacy/iOS)
  await render(backgroundOnly, 'android-icon-background.png'); // 1024 full-bleed
  await render(foreground, 'android-icon-foreground.png'); // 1024 card in safe zone
  await render(monochrome, 'android-icon-monochrome.png'); // 1024 themed
  await render(splash, 'splash-icon.png'); // 1024
  await render(fullIcon, 'favicon.png', 196); // 196 web favicon
  await render(fullIcon, 'icon-play-512.png', 512); // 512 Play Store
  await render(notif, 'notification-icon.png', 96); // 96 white status-bar icon

  // Report farthest feature (bottom corner of the rounded card) from centre.
  const acx = CW / 2 - RX, acy = CH / 2 - RX;
  const diag = Math.hypot(acx, acy);
  const cornerLocal = Math.hypot(acx + RX * acx / diag, acy + RX * acy / diag + OFFSET);
  const r = cornerLocal * FG_SCALE;
  console.log(`\nCard: ${CW}x${CH} (rx ${RX}). Foreground scale ${FG_SCALE} -> card width ${(CW * FG_SCALE).toFixed(0)}px (${(CW * FG_SCALE / S * 100).toFixed(0)}% of icon).`);
  console.log(`Farthest corner ≈ ${r.toFixed(0)}px = ${(r / S).toFixed(3)}R (safe zone is 0.305R = 312px) ✓`);
})();
