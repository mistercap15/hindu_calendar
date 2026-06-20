/**
 * Janma kundli (birth chart) + daily transit helpers.
 *
 * Ascendant (Lagna) is computed from the local sidereal time and the standard
 * tropical-ascendant formula, then converted to sidereal (Lahiri). Houses use
 * whole-sign (rashi = house), the most common North-Indian convention.
 */
import { lahiriAyanamsa, sunTropicalLongitude } from './astro';
import { computeGrahas, GrahaName, GrahaPosition } from './grahas';

const RAD = Math.PI / 180;
const rev = (x: number) => ((x % 360) + 360) % 360;
const NAK_SIZE = 360 / 27;

/** Sidereal longitude (deg) of the ascendant for a moment & place. */
export function ascendantLongitude(date: Date, lat: number, lng: number): number {
  const jd = date.getTime() / 86400000 + 2440587.5;
  const T = (jd - 2451545) / 36525;
  const gmst = rev(280.46061837 + 360.98564736629 * (jd - 2451545) + 0.000387933 * T * T - (T * T * T) / 38710000);
  const lst = rev(gmst + lng) * RAD; // local sidereal time (east-positive longitude)
  const eps = (23.439291 - 0.0130042 * T) * RAD;
  const asc = Math.atan2(Math.cos(lst), -(Math.sin(lst) * Math.cos(eps) + Math.tan(lat * RAD) * Math.sin(eps))) / RAD;
  return rev(rev(asc) - lahiriAyanamsa(date));
}

export type ChartGraha = GrahaPosition & { house: number };

export type Kundli = {
  lagnaRashi: number; // 0..11
  lagnaLongitude: number;
  moonRashi: number;
  moonNakshatra: number;
  grahas: ChartGraha[];
};

export function computeKundli(date: Date, lat: number, lng: number): Kundli {
  const lagnaLongitude = ascendantLongitude(date, lat, lng);
  const lagnaRashi = Math.floor(lagnaLongitude / 30);
  const grahas = computeGrahas(date).map((g) => ({ ...g, house: ((g.rashi - lagnaRashi + 12) % 12) + 1 }));
  const moon = grahas.find((g) => g.name === 'Moon')!;
  return { lagnaRashi, lagnaLongitude, moonRashi: moon.rashi, moonNakshatra: moon.nakshatra, grahas };
}

/** Grahas grouped by house number (1..12), for chart rendering. */
export function grahasByHouse(k: Kundli): Record<number, GrahaName[]> {
  const map: Record<number, GrahaName[]> = {};
  for (let h = 1; h <= 12; h++) map[h] = [];
  for (const g of k.grahas) map[g.house].push(g.name);
  return map;
}

// --- Daily transit (Gochar) -------------------------------------------------

export type TaraBala = { name: string; quality: 'good' | 'mixed' | 'bad'; meaning: string };

// The 9 taras repeating; quality of each (1-indexed group).
const TARA: TaraBala[] = [
  { name: 'Janma', quality: 'mixed', meaning: 'Birth star — care needed for the body' },
  { name: 'Sampat', quality: 'good', meaning: 'Wealth & prosperity' },
  { name: 'Vipat', quality: 'bad', meaning: 'Danger & loss — avoid risk' },
  { name: 'Kshema', quality: 'good', meaning: 'Wellbeing & success' },
  { name: 'Pratyak', quality: 'bad', meaning: 'Obstacles — postpone new work' },
  { name: 'Sadhaka', quality: 'good', meaning: 'Accomplishment of goals' },
  { name: 'Vadha', quality: 'bad', meaning: 'Harm — be cautious' },
  { name: 'Mitra', quality: 'good', meaning: 'Friendly & supportive' },
  { name: 'Ati-Mitra', quality: 'good', meaning: 'Highly favourable' },
];

/** Tara Bala — counting from the birth nakshatra to today's moon nakshatra. */
export function taraBala(birthNakshatra: number, todayNakshatra: number): TaraBala {
  const count = ((todayNakshatra - birthNakshatra + 27) % 27) + 1; // 1..27
  return TARA[(count - 1) % 9];
}

export type ChandraBala = { house: number; quality: 'good' | 'bad'; note: string };

// Moon transit houses from the janma rashi that are favourable.
const GOOD_CHANDRA = new Set([1, 3, 6, 7, 10, 11]);

/** Chandra Bala — today's moon position relative to the birth moon sign. */
export function chandraBala(birthMoonRashi: number, todayMoonRashi: number): ChandraBala {
  const house = ((todayMoonRashi - birthMoonRashi + 12) % 12) + 1;
  const good = GOOD_CHANDRA.has(house);
  return {
    house,
    quality: good ? 'good' : 'bad',
    note: good ? 'The Moon transits a supportive house today' : 'The Moon transits a weaker house — stay steady',
  };
}

export { NAK_SIZE };
export function nakshatraOfLongitude(lon: number): number {
  return Math.floor(rev(lon) / NAK_SIZE);
}

/** Sun longitude helper re-export for the sunrise validation/test. */
export function _sunTropical(date: Date): number {
  return sunTropicalLongitude(date);
}
