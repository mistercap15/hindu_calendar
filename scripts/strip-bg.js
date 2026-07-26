/**
 * Make the solid background of flat icon PNGs transparent.
 *
 * Uses an EDGE flood-fill: only background-coloured pixels connected to the
 * border are cleared, so interior whites (eyes, highlights) are preserved — a
 * plain "delete all white" would erase those too. A light defringe softens the
 * anti-aliased halo left along the subject's edge.
 *
 * Usage:
 *   npm install sharp --no-save
 *   node scripts/strip-bg.js [inputDir] [outputDir] [tolerance]
 * Defaults: assets/festival-icons/raw -> assets/festival-icons, tolerance 48
 */
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const inDir = process.argv[2] || 'assets/festival-icons/raw';
const outDir = process.argv[3] || 'assets/festival-icons';
const TOL = Number(process.argv[4] || 48); // per-channel-ish colour distance
const TOL2 = TOL * TOL;

async function strip(file, outFile) {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info; // channels === 4
  const at = (x, y) => (y * width + x) * channels;

  // Background reference = average of the four corners.
  const corners = [at(0, 0), at(width - 1, 0), at(0, height - 1), at(width - 1, height - 1)];
  let br = 0, bg = 0, bb = 0;
  for (const c of corners) { br += data[c]; bg += data[c + 1]; bb += data[c + 2]; }
  br /= 4; bg /= 4; bb /= 4;

  const near = (i) => {
    if (data[i + 3] === 0) return true;
    const dr = data[i] - br, dg = data[i + 1] - bg, db = data[i + 2] - bb;
    return dr * dr + dg * dg + db * db <= TOL2;
  };

  // Flood fill from every border pixel.
  const visited = new Uint8Array(width * height);
  const stack = [];
  const seed = (x, y) => { const p = y * width + x; if (!visited[p]) { visited[p] = 1; stack.push(x, y); } };
  for (let x = 0; x < width; x++) { seed(x, 0); seed(x, height - 1); }
  for (let y = 0; y < height; y++) { seed(0, y); seed(width - 1, y); }

  let cleared = 0;
  while (stack.length) {
    const y = stack.pop(), x = stack.pop();
    const i = at(x, y);
    if (!near(i)) continue;
    data[i + 3] = 0;
    cleared++;
    if (x > 0) seed(x - 1, y);
    if (x < width - 1) seed(x + 1, y);
    if (y > 0) seed(x, y - 1);
    if (y < height - 1) seed(x, y + 1);
  }

  // Defringe: fade near-background pixels that touch a transparent neighbour.
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = at(x, y);
      if (data[i + 3] === 0) continue;
      const dr = data[i] - br, dg = data[i + 1] - bg, db = data[i + 2] - bb;
      const dist2 = dr * dr + dg * dg + db * db;
      if (dist2 > TOL2 * 4) continue; // not close to bg — leave it
      const touchesEdge =
        (x > 0 && data[at(x - 1, y) + 3] === 0) ||
        (x < width - 1 && data[at(x + 1, y) + 3] === 0) ||
        (y > 0 && data[at(x, y - 1) + 3] === 0) ||
        (y < height - 1 && data[at(x, y + 1) + 3] === 0);
      if (touchesEdge) {
        const k = Math.min(1, dist2 / (TOL2 * 4)); // 0 (bg-like) .. 1 (subject)
        data[i + 3] = Math.round(data[i + 3] * k);
      }
    }
  }

  await sharp(data, { raw: { width, height, channels: 4 } }).png().toFile(outFile);
  return cleared;
}

(async () => {
  if (!fs.existsSync(inDir)) {
    console.error(`Input folder not found: ${inDir}\nDrop the raw PNGs there and re-run.`);
    process.exit(1);
  }
  fs.mkdirSync(outDir, { recursive: true });
  const files = fs.readdirSync(inDir).filter((f) => f.toLowerCase().endsWith('.png'));
  if (!files.length) return console.log(`No PNGs in ${inDir}`);
  for (const f of files) {
    const cleared = await strip(path.join(inDir, f), path.join(outDir, f));
    console.log(`✓ ${f} — cleared ${cleared} bg px`);
  }
  console.log(`\nDone → ${outDir}`);
})();
