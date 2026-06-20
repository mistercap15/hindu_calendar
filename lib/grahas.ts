/**
 * Graha (planet) positions — geocentric sidereal (Lahiri) longitudes of the
 * nine grahas, plus heliocentric coordinates for the 3D solar-system view.
 *
 * Uses Paul Schlyter's low-precision orbital elements (≈ arc-minute accuracy
 * for the inner planets, a few arc-minutes for Jupiter/Saturn with the main
 * perturbation terms). Sun & Moon reuse the vetted formulas in `astro.ts`.
 *
 * Accuracy note: reliable for rashi/nakshatra placement; exact degrees can be
 * off by up to ~1°, so this is NOT a substitute for Swiss-Ephemeris-grade
 * jyotish software. The UI discloses this.
 */
import { lahiriAyanamsa, moonLongitude, sunSiderealLongitude, sunTropicalLongitude } from './astro';

const RAD = Math.PI / 180;
const rev = (x: number) => ((x % 360) + 360) % 360;
const sin = (deg: number) => Math.sin(deg * RAD);
const cos = (deg: number) => Math.cos(deg * RAD);

export type GrahaName = 'Sun' | 'Moon' | 'Mars' | 'Mercury' | 'Jupiter' | 'Venus' | 'Saturn' | 'Rahu' | 'Ketu';

export const GRAHA_META: Record<GrahaName, { sanskrit: string; symbol: string; color: string }> = {
  Sun: { sanskrit: 'Surya', symbol: '☉', color: '#FF7A1A' },
  Moon: { sanskrit: 'Chandra', symbol: '☽', color: '#CFE3FF' },
  Mars: { sanskrit: 'Mangala', symbol: '♂', color: '#FF4D4D' },
  Mercury: { sanskrit: 'Budha', symbol: '☿', color: '#3FB984' },
  Jupiter: { sanskrit: 'Guru', symbol: '♃', color: '#F5C451' },
  Venus: { sanskrit: 'Shukra', symbol: '♀', color: '#FF5C8A' },
  Saturn: { sanskrit: 'Shani', symbol: '♄', color: '#9D4EDD' },
  Rahu: { sanskrit: 'Rahu', symbol: '☊', color: '#8A80A8' },
  Ketu: { sanskrit: 'Ketu', symbol: '☋', color: '#B9AFD0' },
};

export type GrahaPosition = {
  name: GrahaName;
  longitude: number; // geocentric sidereal ecliptic longitude (0..360)
  rashi: number; // 0..11
  degInRashi: number; // 0..30
  nakshatra: number; // 0..26
  pada: number; // 1..4
  retrograde: boolean;
  helio?: { x: number; y: number; r: number }; // heliocentric ecliptic (AU) for 3D
};

/** Days since the epoch 2000 Jan 0.0 UT used by Schlyter's elements. */
function dayNumber(date: Date): number {
  const jd = date.getTime() / 86400000 + 2440587.5;
  return jd - 2451543.5;
}

type Elements = { N: number; i: number; w: number; a: number; e: number; M: number };

function elements(planet: GrahaName, d: number): Elements {
  switch (planet) {
    case 'Mercury':
      return { N: 48.3313 + 3.24587e-5 * d, i: 7.0047 + 5.0e-8 * d, w: 29.1241 + 1.01444e-5 * d, a: 0.387098, e: 0.205635 + 5.59e-10 * d, M: 168.6562 + 4.0923344368 * d };
    case 'Venus':
      return { N: 76.6799 + 2.4659e-5 * d, i: 3.3946 + 2.75e-8 * d, w: 54.891 + 1.38374e-5 * d, a: 0.72333, e: 0.006773 - 1.302e-9 * d, M: 48.0052 + 1.6021302244 * d };
    case 'Mars':
      return { N: 49.5574 + 2.11081e-5 * d, i: 1.8497 - 1.78e-8 * d, w: 286.5016 + 2.92961e-5 * d, a: 1.523688, e: 0.093405 + 2.516e-9 * d, M: 18.6021 + 0.5240207766 * d };
    case 'Jupiter':
      return { N: 100.4542 + 2.76854e-5 * d, i: 1.303 - 1.557e-7 * d, w: 273.8777 + 1.64505e-5 * d, a: 5.20256, e: 0.048498 + 4.469e-9 * d, M: 19.895 + 0.0830853001 * d };
    case 'Saturn':
      return { N: 113.6634 + 2.3898e-5 * d, i: 2.4886 - 1.081e-7 * d, w: 339.3939 + 2.97661e-5 * d, a: 9.55475, e: 0.055546 - 9.499e-9 * d, M: 316.967 + 0.0334442282 * d };
    default:
      throw new Error('no elements for ' + planet);
  }
}

/** Solve Kepler's equation, returns eccentric anomaly E in degrees. */
function eccentricAnomaly(M: number, e: number): number {
  M = rev(M);
  let E = M + (180 / Math.PI) * e * sin(M) * (1 + e * cos(M));
  for (let i = 0; i < 8; i++) {
    const dE = (E - (180 / Math.PI) * e * sin(E) - M) / (1 - e * cos(E));
    E -= dE;
    if (Math.abs(dE) < 1e-5) break;
  }
  return E;
}

/** Heliocentric ecliptic rectangular coords (AU) + longitude for a planet. */
function heliocentric(el: Elements): { x: number; y: number; z: number; r: number; lon: number; lat: number } {
  const E = eccentricAnomaly(el.M, el.e);
  const xv = el.a * (cos(E) - el.e);
  const yv = el.a * Math.sqrt(1 - el.e * el.e) * sin(E);
  const v = rev(Math.atan2(yv, xv) / RAD);
  const r = Math.sqrt(xv * xv + yv * yv);
  const x = r * (cos(el.N) * cos(v + el.w) - sin(el.N) * sin(v + el.w) * cos(el.i));
  const y = r * (sin(el.N) * cos(v + el.w) + cos(el.N) * sin(v + el.w) * cos(el.i));
  const z = r * (sin(v + el.w) * sin(el.i));
  return { x, y, z, r, lon: rev(Math.atan2(y, x) / RAD), lat: Math.atan2(z, Math.sqrt(x * x + y * y)) / RAD };
}

/** Sun's geocentric rectangular coords (AU) — the negative of Earth's helio. */
function sunRect(date: Date): { x: number; y: number; r: number; lon: number } {
  const d = dayNumber(date);
  const w = 282.9404 + 4.70935e-5 * d;
  const e = 0.016709 - 1.151e-9 * d;
  const M = 356.047 + 0.9856002585 * d;
  const E = eccentricAnomaly(M, e);
  const xv = cos(E) - e;
  const yv = Math.sqrt(1 - e * e) * sin(E);
  const v = rev(Math.atan2(yv, xv) / RAD);
  const r = Math.sqrt(xv * xv + yv * yv);
  const lon = rev(v + w);
  return { x: r * cos(lon), y: r * sin(lon), r, lon };
}

// Jupiter/Saturn longitude perturbations (degrees), applied to heliocentric lon.
function giantPerturbation(planet: 'Jupiter' | 'Saturn', d: number): number {
  const Mj = rev(19.895 + 0.0830853001 * d);
  const Ms = rev(316.967 + 0.0334442282 * d);
  if (planet === 'Jupiter') {
    return (
      -0.332 * sin(2 * Mj - 5 * Ms - 67.6) -
      0.056 * sin(2 * Mj - 2 * Ms + 21) +
      0.042 * sin(3 * Mj - 5 * Ms + 21) -
      0.036 * sin(Mj - 2 * Ms) +
      0.022 * cos(Mj - Ms) +
      0.023 * sin(2 * Mj - 3 * Ms + 52) -
      0.016 * sin(Mj - 5 * Ms - 69)
    );
  }
  return (
    0.812 * sin(2 * Mj - 5 * Ms - 67.6) -
    0.229 * cos(2 * Mj - 4 * Ms - 2) +
    0.119 * sin(Mj - 2 * Ms - 3) +
    0.046 * sin(2 * Mj - 6 * Ms - 69) +
    0.014 * sin(Mj - 3 * Ms + 32)
  );
}

/** Geocentric TROPICAL ecliptic longitude (deg) of a planet (Mercury..Saturn). */
function geoTropicalLongitude(planet: GrahaName, date: Date): { lon: number; helio: { x: number; y: number; r: number } } {
  const d = dayNumber(date);
  const el = elements(planet, d);
  const h = heliocentric(el);
  let lon = h.lon;
  if (planet === 'Jupiter' || planet === 'Saturn') lon = rev(lon + giantPerturbation(planet, d));
  // recompute rectangular from perturbed longitude (keep latitude & distance)
  const xh = h.r * cos(lon) * cos(h.lat);
  const yh = h.r * sin(lon) * cos(h.lat);
  const zh = h.r * sin(h.lat);
  const s = sunRect(date);
  const xg = xh + s.x;
  const yg = yh + s.y;
  return { lon: rev(Math.atan2(yg, xg) / RAD), helio: { x: xh, y: yh, r: h.r } };
}

function placement(siderealLon: number) {
  const rashi = Math.floor(siderealLon / 30);
  const nak = Math.floor(siderealLon / (360 / 27));
  const pada = Math.floor((siderealLon % (360 / 27)) / (360 / 108)) + 1;
  return { rashi, degInRashi: siderealLon % 30, nakshatra: nak, pada };
}

/** Geocentric tropical longitude for any graha (for retrograde checks). */
function tropicalLongitude(planet: GrahaName, date: Date): number {
  if (planet === 'Sun') return sunTropicalLongitude(date);
  if (planet === 'Moon') return moonLongitude(date);
  if (planet === 'Rahu' || planet === 'Ketu') {
    const d = dayNumber(date);
    const node = rev(125.1228 - 0.0529538083 * d); // mean ascending node
    return planet === 'Rahu' ? node : rev(node + 180);
  }
  return geoTropicalLongitude(planet, date).lon;
}

/** Compute all nine grahas for a given moment. */
export function computeGrahas(date: Date): GrahaPosition[] {
  const ayan = lahiriAyanamsa(date);
  const order: GrahaName[] = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Rahu', 'Ketu'];
  const next = new Date(date.getTime() + 86400000);

  return order.map((name) => {
    let tropical: number;
    let helio: { x: number; y: number; r: number } | undefined;
    if (name === 'Sun') {
      return finalize(name, sunSiderealLongitude(date), date, next, false);
    } else if (name === 'Moon') {
      tropical = moonLongitude(date);
    } else if (name === 'Rahu' || name === 'Ketu') {
      tropical = tropicalLongitude(name, date);
    } else {
      const g = geoTropicalLongitude(name, date);
      tropical = g.lon;
      helio = g.helio;
    }
    const sidereal = rev(tropical - ayan);
    return finalize(name, sidereal, date, next, undefined, helio);
  });
}

function finalize(
  name: GrahaName,
  sidereal: number,
  date: Date,
  next: Date,
  forceRetro?: boolean,
  helio?: { x: number; y: number; r: number },
): GrahaPosition {
  const p = placement(sidereal);
  let retrograde: boolean;
  if (name === 'Sun' || name === 'Moon') retrograde = false;
  else if (name === 'Rahu' || name === 'Ketu') retrograde = true;
  else if (forceRetro !== undefined) retrograde = forceRetro;
  else {
    let diff = tropicalLongitude(name, next) - tropicalLongitude(name, date);
    diff = ((diff + 180) % 360) - 180;
    retrograde = diff < 0;
  }
  return { name, longitude: sidereal, ...p, retrograde, helio };
}

/** Heliocentric positions (AU) of planets + Earth for the 3D scene. */
export function solarSystemPositions(date: Date): { name: string; x: number; y: number; r: number }[] {
  const d = dayNumber(date);
  const planets: GrahaName[] = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'];
  const out: { name: string; x: number; y: number; r: number }[] = planets.map((name) => {
    const h = heliocentric(elements(name, d));
    return { name: name as string, x: h.x, y: h.y, r: h.r };
  });
  const s = sunRect(date); // Earth is opposite the Sun, at distance r
  out.push({ name: 'Earth', x: -s.x, y: -s.y, r: s.r });
  return out;
}
