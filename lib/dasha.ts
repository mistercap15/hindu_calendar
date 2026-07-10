/**
 * Vimshottari Dasha — the 120-year planetary period system.
 *
 * The running mahadasha at birth is the lord of the birth (Moon) nakshatra; the
 * balance is the un-elapsed fraction of that nakshatra × the lord's years. Sub
 * periods (antardasha) are proportional. Uses a 365.25-day dasha year.
 */
import { computeGrahas } from './grahas';

const NAK_SIZE = 360 / 27;
const YEAR_MS = 365.25 * 86400000;
const TOTAL_YEARS = 120;

// Vimshottari lords in nakshatra order (Ashwini → Ketu), with their years.
const LORDS: { name: string; years: number }[] = [
  { name: 'Ketu', years: 7 },
  { name: 'Venus', years: 20 },
  { name: 'Sun', years: 6 },
  { name: 'Moon', years: 10 },
  { name: 'Mars', years: 7 },
  { name: 'Rahu', years: 18 },
  { name: 'Jupiter', years: 16 },
  { name: 'Saturn', years: 19 },
  { name: 'Mercury', years: 17 },
];

export type DashaPeriod = { lord: string; start: Date; end: Date };
export type DashaResult = {
  mahadashas: DashaPeriod[]; // one full 120-year cycle from the birth dasha
  currentMaha: DashaPeriod;
  currentMahaIndex: number; // index within `mahadashas`
  antardashas: DashaPeriod[]; // sub-periods within the current mahadasha
  currentAntar: DashaPeriod;
  balanceAtBirth: { lord: string; years: number };
};

/** Sidereal (Lahiri) longitude of the Moon at a moment. */
export function moonSiderealLongitude(date: Date): number {
  return computeGrahas(date).find((g) => g.name === 'Moon')!.longitude;
}

export function computeDasha(birth: Date, now: Date = new Date()): DashaResult {
  const moonLon = moonSiderealLongitude(birth);
  const nak = Math.floor(moonLon / NAK_SIZE); // 0..26
  const frac = (moonLon % NAK_SIZE) / NAK_SIZE; // portion of nakshatra already traversed
  const startIdx = nak % 9; // lord of the birth nakshatra
  const startLord = LORDS[startIdx];
  const balanceYears = (1 - frac) * startLord.years;

  // The first dasha was already running at birth; back-date its start so the
  // remaining balance lands exactly at the birth moment.
  const mahadashas: DashaPeriod[] = [];
  let cursor = new Date(birth.getTime() - (startLord.years - balanceYears) * YEAR_MS);
  for (let i = 0; i < 9; i++) {
    const lord = LORDS[(startIdx + i) % 9];
    const end = new Date(cursor.getTime() + lord.years * YEAR_MS);
    mahadashas.push({ lord: lord.name, start: new Date(cursor), end });
    cursor = end;
  }

  let ci = mahadashas.findIndex((m) => now >= m.start && now < m.end);
  if (ci < 0) ci = now < mahadashas[0].start ? 0 : mahadashas.length - 1;
  const currentMaha = mahadashas[ci];
  const mahaLordIndex = (startIdx + ci) % 9;
  const mahaYears = LORDS[mahaLordIndex].years;

  // Antardashas within the current mahadasha, in Vimshottari order from the
  // mahadasha lord, each proportional to (subYears × mahaYears / 120).
  const antardashas: DashaPeriod[] = [];
  let ac = new Date(currentMaha.start);
  for (let j = 0; j < 9; j++) {
    const sub = LORDS[(mahaLordIndex + j) % 9];
    const end = new Date(ac.getTime() + ((sub.years * mahaYears) / TOTAL_YEARS) * YEAR_MS);
    antardashas.push({ lord: sub.name, start: new Date(ac), end });
    ac = end;
  }
  const currentAntar = antardashas.find((a) => now >= a.start && now < a.end) ?? antardashas[0];

  return {
    mahadashas,
    currentMaha,
    currentMahaIndex: ci,
    antardashas,
    currentAntar,
    balanceAtBirth: { lord: startLord.name, years: balanceYears },
  };
}
