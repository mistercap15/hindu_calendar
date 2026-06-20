/* Generates the app icon, adaptive icon, splash and favicon as PNGs.
 * Run: node scripts/gen-icons.js   (requires sharp)
 * Theme: a golden Om (ॐ) on a calendar page (saffron header + binding rings)
 * over a cosmic night backdrop. */
const sharp = require('sharp');
const path = require('path');

const OUT = path.join(__dirname, '..', 'assets', 'images');
const S = 1024;
const CX = S / 2;
const CY = S / 2;

const defs = `
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#241556"/>
      <stop offset="0.5" stop-color="#160B30"/>
      <stop offset="1" stop-color="#0B0712"/>
    </linearGradient>
    <radialGradient id="horizon" cx="0.5" cy="0.95" r="0.75">
      <stop offset="0" stop-color="#FF7A1A" stop-opacity="0.40"/>
      <stop offset="0.45" stop-color="#C9184A" stop-opacity="0.16"/>
      <stop offset="1" stop-color="#C9184A" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="page" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2C1B5C"/>
      <stop offset="1" stop-color="#150B2E"/>
    </linearGradient>
    <linearGradient id="saffron" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FF8A2A"/>
      <stop offset="1" stop-color="#E85D04"/>
    </linearGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="0.4" y2="1">
      <stop offset="0" stop-color="#FFF1C2"/>
      <stop offset="0.45" stop-color="#F5C451"/>
      <stop offset="1" stop-color="#E0972A"/>
    </linearGradient>
    <radialGradient id="centreGlow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#F5C451" stop-opacity="0.40"/>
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
  for (let i = 0; i < 42; i++) {
    const x = rand() * S;
    const y = rand() * S * 0.82;
    const r = rand() * 2.2 + 0.6;
    const o = (rand() * 0.5 + 0.18).toFixed(2);
    out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="#FBF3E4" opacity="${o}"/>`;
  }
  return out;
}

// Surya — alternating long/short triangular sun rays around a centre.
function sunRays(cy, fill, inner, longR, shortR) {
  let out = '';
  const n = 16;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    const long = i % 2 === 0;
    const outer = long ? longR : shortR;
    const w = 0.032;
    const x1 = CX + Math.cos(a - w) * inner;
    const y1 = cy + Math.sin(a - w) * inner;
    const x2 = CX + Math.cos(a + w) * inner;
    const y2 = cy + Math.sin(a + w) * inner;
    const xt = CX + Math.cos(a) * outer;
    const yt = cy + Math.sin(a) * outer;
    out += `<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${xt.toFixed(1)} ${yt.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)} Z" fill="${fill}" opacity="${long ? 0.5 : 0.3}"/>`;
  }
  return out;
}

function emblem(scale = 1, gold = true) {
  const fill = gold ? 'url(#gold)' : '#FFFFFF';
  const hole = gold ? '#160B30' : '#0B0712';
  const W = 560;
  const H = 588;
  const x = CX - W / 2;
  const y = CY - H / 2 + 18;
  const x2 = x + W;
  const rx = 60;
  const headerH = 108;
  const hb = y + headerH;

  // Calendar page card
  const card = `<rect x="${x}" y="${y}" width="${W}" height="${H}" rx="${rx}" fill="${gold ? 'url(#page)' : 'none'}" stroke="${fill}" stroke-width="6"/>`;

  // Saffron header (top corners rounded)
  const header = gold
    ? `<path d="M ${x + rx} ${y} L ${x2 - rx} ${y} Q ${x2} ${y} ${x2} ${y + rx} L ${x2} ${hb} L ${x} ${hb} L ${x} ${y + rx} Q ${x} ${y} ${x + rx} ${y} Z" fill="url(#saffron)"/>`
    : `<path d="M ${x} ${hb} L ${x2} ${hb}" stroke="${fill}" stroke-width="6"/>`;

  // Week-row of dots on the header
  let dots = '';
  for (let i = 0; i < 7; i++) {
    const dx = x + 78 + i * ((W - 156) / 6);
    dots += `<circle cx="${dx.toFixed(1)}" cy="${y + headerH / 2}" r="9" fill="${gold ? '#FFF1C2' : '#FFFFFF'}" opacity="0.92"/>`;
  }

  // Spiral binding rings straddling the top edge
  let rings = '';
  for (const rc of [x + W * 0.33, x + W * 0.67]) {
    rings += `<rect x="${(rc - 17).toFixed(1)}" y="${y - 46}" width="34" height="112" rx="17" fill="${fill}"/>`;
    rings += `<rect x="${(rc - 7).toFixed(1)}" y="${y - 32}" width="14" height="78" rx="7" fill="${hole}"/>`;
  }

  // Om + sun-ray halo in the page body
  const bodyCY = (hb + (y + H)) / 2;
  const glow = gold ? `<circle cx="${CX}" cy="${bodyCY}" r="190" fill="url(#centreGlow)"/>` : '';
  const rays = sunRays(bodyCY, fill, 104, 188, 158);
  const om = `<text x="${CX}" y="${(bodyCY + 80).toFixed(1)}" font-family="'Noto Sans','Arial',sans-serif" font-weight="bold" font-size="232" fill="${fill}" text-anchor="middle">ॐ</text>`;

  const inner = `${glow}${card}${header}${dots}${rings}${rays}${om}`;
  return `<g transform="translate(${CX} ${CY}) scale(${scale}) translate(${-CX} ${-CY})">${inner}</g>`;
}

const backgroundOnly = `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}">${defs}
  <rect width="${S}" height="${S}" fill="url(#bg)"/>
  <rect width="${S}" height="${S}" fill="url(#horizon)"/>
  ${stars()}
</svg>`;

const fullIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}">${defs}
  <rect width="${S}" height="${S}" fill="url(#bg)"/>
  <rect width="${S}" height="${S}" fill="url(#horizon)"/>
  ${stars()}
  ${emblem(0.8)}
</svg>`;

const foreground = `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}">${defs}
  ${emblem(0.62)}
</svg>`;

const monochrome = `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}">${defs}
  ${emblem(0.62, false)}
</svg>`;

const splash = `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}">${defs}
  ${emblem(0.86)}
</svg>`;

async function render(svg, file, size = S) {
  await sharp(Buffer.from(svg)).resize(size, size).png().toFile(path.join(OUT, file));
  console.log('wrote', file);
}

(async () => {
  await render(fullIcon, 'icon.png');
  await render(backgroundOnly, 'android-icon-background.png');
  await render(foreground, 'android-icon-foreground.png');
  await render(monochrome, 'android-icon-monochrome.png');
  await render(splash, 'splash-icon.png');
  await render(fullIcon, 'favicon.png', 96);
  console.log('done');
})();
