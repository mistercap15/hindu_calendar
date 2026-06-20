/**
 * Solar & lunar position helpers used to name the lunar month correctly.
 *
 * The Hindu (amanta) month name is determined by the solar sankranti — the
 * rashi (zodiac sign) the Sun enters during a lunation. A lunation with no
 * sankranti is an Adhik Maas (leap month). `mhah-panchang` does not model
 * adhik maas, so we compute the month name ourselves: we find the actual
 * new-moon instants bounding the lunation (so the name is stable for every
 * day in the month) and check which rashi the Sun enters between them.
 */

const DAY_MS = 86400000;
const SYNODIC = 29.530588853; // mean new-moon to new-moon, days
const D2R = Math.PI / 180;

/** Amanta lunar-month name for the rashi the Sun enters (index 0 = Mesha). */
export const MONTH_BY_RASHI = [
  'Chaitra', 'Vaishakha', 'Jyeshtha', 'Ashadha', 'Shravana', 'Bhadrapada',
  'Ashwina', 'Kartika', 'Margashirsha', 'Pausha', 'Magha', 'Phalguna',
] as const;

function julianDay(d: Date): number {
  return d.getTime() / DAY_MS + 2440587.5;
}
function norm360(x: number): number {
  return ((x % 360) + 360) % 360;
}

/** Apparent geocentric solar longitude in degrees (tropical of date, ~0.01°). */
export function sunTropicalLongitude(d: Date): number {
  const T = (julianDay(d) - 2451545.0) / 36525;
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
  const M = (357.52911 + 35999.05029 * T - 0.0001537 * T * T) * D2R;
  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(M) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * M) +
    0.000289 * Math.sin(3 * M);
  return norm360(L0 + C);
}

/** Geocentric lunar longitude in degrees (tropical of date, ~0.3°, Meeus 47). */
export function moonLongitude(d: Date): number {
  const T = (julianDay(d) - 2451545.0) / 36525;
  const Lp = 218.3164477 + 481267.88123421 * T - 0.0015786 * T * T;
  const D = 297.8501921 + 445267.1114034 * T - 0.0018819 * T * T;
  const M = 357.5291092 + 35999.0502909 * T;
  const Mp = 134.9633964 + 477198.8675055 * T + 0.0087414 * T * T;
  const F = 93.272095 + 483202.0175233 * T;
  // Main periodic terms of the Moon's longitude (coefficient in degrees, argument in degrees).
  const terms: [number, number][] = [
    [6.288774, Mp],
    [1.274027, 2 * D - Mp],
    [0.658314, 2 * D],
    [0.213618, 2 * Mp],
    [-0.185116, M],
    [-0.114332, 2 * F],
    [0.058793, 2 * D - 2 * Mp],
    [0.057066, 2 * D - M - Mp],
    [0.053322, 2 * D + Mp],
    [0.045758, 2 * D - M],
    [-0.040923, M - Mp],
    [-0.03472, D],
    [-0.030383, M + Mp],
    [0.015327, 2 * D - 2 * F],
    [-0.012528, Mp + 2 * F],
    [0.01098, Mp - 2 * F],
    [0.010675, 4 * D - Mp],
    [0.010034, 3 * Mp],
    [0.008548, 4 * D - 2 * Mp],
    [-0.00791, M - Mp + 2 * D],
    [-0.006783, 2 * D + M],
    [0.005162, Mp - D],
  ];
  let lambda = Lp;
  for (const [c, arg] of terms) lambda += c * Math.sin(arg * D2R);
  return norm360(lambda);
}

/** Sun–Moon elongation in degrees (0 = new moon, 180 = full moon). */
function elongation(d: Date): number {
  return norm360(moonLongitude(d) - sunTropicalLongitude(d));
}

/** Lahiri (Chitrapaksha) ayanamsa in degrees, approximated linearly. */
export function lahiriAyanamsa(d: Date): number {
  const year = d.getFullYear() + d.getMonth() / 12;
  return 23.85 + 0.013969 * (year - 2000);
}

/** Sun's sidereal ecliptic longitude (Lahiri) in degrees. */
export function sunSiderealLongitude(d: Date): number {
  return norm360(sunTropicalLongitude(d) - lahiriAyanamsa(d));
}

/** Sidereal rashi index (0 = Mesha … 11 = Meena) the Sun occupies. */
export function sunRashi(d: Date): number {
  return Math.floor(sunSiderealLongitude(d) / 30);
}

/** Sun's rashi index plus how many degrees into the sign it has travelled. */
export function sunRashiPosition(d: Date): { rashi: number; degrees: number } {
  const lon = sunSiderealLongitude(d);
  return { rashi: Math.floor(lon / 30), degrees: lon % 30 };
}

const SUN_DEG_PER_DAY = 0.98565; // mean sidereal motion

/** The next Sankranti (Sun entering a new rashi) strictly after `after`. */
export function nextSankranti(after: Date): { date: Date; toRashi: number } {
  const lon = sunSiderealLongitude(after);
  const boundary = (Math.floor(lon / 30) + 1) * 30; // 30..360
  let t = after.getTime() + ((boundary - lon) / SUN_DEG_PER_DAY) * DAY_MS;
  for (let i = 0; i < 8; i++) {
    let diff = boundary - sunSiderealLongitude(new Date(t));
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;
    t += (diff / SUN_DEG_PER_DAY) * DAY_MS;
  }
  return { date: new Date(t), toRashi: Math.round((boundary % 360) / 30) % 12 };
}

/** All Sankrantis between two dates (inclusive of those after `start`). */
export function sankrantisInRange(start: Date, end: Date): { date: Date; toRashi: number }[] {
  const out: { date: Date; toRashi: number }[] = [];
  let cur = start;
  for (let i = 0; i < 16; i++) {
    const s = nextSankranti(cur);
    if (s.date > end) break;
    out.push(s);
    cur = new Date(s.date.getTime() + 2 * DAY_MS);
  }
  return out;
}

/** Refine a time estimate to the nearest new moon (elongation = 0). */
function refineNewMoon(ms: number): number {
  let t = ms;
  for (let i = 0; i < 6; i++) {
    const e = elongation(new Date(t));
    const err = e > 180 ? e - 360 : e; // signed degrees from new moon
    t -= (err / 360) * SYNODIC * DAY_MS;
  }
  return t;
}

/** Most recent new-moon instant at or before `d`. */
export function newMoonBefore(d: Date): Date {
  const e = elongation(d);
  let t = refineNewMoon(d.getTime() - (e / 360) * SYNODIC * DAY_MS);
  if (t > d.getTime() + DAY_MS) t = refineNewMoon(t - SYNODIC * DAY_MS);
  return new Date(t);
}

/** First new-moon instant after `d`. */
export function newMoonAfter(d: Date): Date {
  const before = newMoonBefore(d).getTime();
  let t = refineNewMoon(before + SYNODIC * DAY_MS);
  if (t <= d.getTime()) t = refineNewMoon(t + SYNODIC * DAY_MS);
  return new Date(t);
}

/**
 * The amanta lunar month containing `date`. Stable for every day in the
 * lunation because it is derived from the bounding new-moon instants.
 */
export function amantaMasa(date: Date): { masa: string; adhik: boolean; start: Date; end: Date } {
  const start = newMoonBefore(date);
  const end = newMoonAfter(date);
  const rashiStart = sunRashi(new Date(start.getTime() + 3600000)); // just inside the lunation
  const rashiEnd = sunRashi(new Date(end.getTime() - 3600000));
  const masa = MONTH_BY_RASHI[(rashiStart + 1) % 12];
  const adhik = rashiStart === rashiEnd; // no sankranti within the lunation
  return { masa, adhik, start, end };
}

/** Compose the display label, e.g. "Adhik Jyeshtha" or "Shravana". */
export function masaLabel(masa: string, adhik: boolean): string {
  return adhik ? `Adhik ${masa}` : masa;
}
