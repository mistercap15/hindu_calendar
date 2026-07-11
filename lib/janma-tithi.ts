/**
 * Janma Tithi — your Hindu birthday.
 *
 * A Hindu birthday recurs when the same masa + paksha + tithi comes round
 * again, not on the Gregorian date. Note it is NOT a 354-day lunar year: the
 * calendar inserts an Adhik Maas precisely to keep each masa tied to the sun's
 * rashi, so the janma tithi returns once per *solar* year, wandering roughly
 * ±3 weeks around the Gregorian birthday. We therefore search a window centred
 * on each Gregorian anniversary.
 *
 * A tithi can also be *kshaya* (skipped — it touches no sunrise). In that case
 * we observe it on the day it begins, matching the festival engine's rule.
 */
import { amantaMasa, masaLabel } from './astro';
import { getTithiAtSunrise } from './panchang';
import { TITHIS } from './panchang-data';

const DAY = 86400000;
const WINDOW = 35; // days either side of the Gregorian anniversary

const startOfDay = (d: Date) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};
const addDays = (d: Date, n: number) => new Date(d.getTime() + n * DAY);
const noonOf = (d: Date) => new Date(startOfDay(d).getTime() + 12 * 3600000);

export type TithiId = { masa: string; adhik: boolean; isShukla: boolean; tithiNum: number };

export type TithiDetail = TithiId & {
  /** e.g. "Panchami" (or Purnima/Amavasya for the 15th) */
  tithiName: string;
  pakshaName: string;
  /** Masa with an "Adhik " prefix when applicable. */
  masaLabel: string;
};

/** The masa + paksha + tithi prevailing at a day's sunrise. */
export function tithiOfDay(date: Date, lat: number, lng: number): TithiDetail {
  const { tithiNum, isShukla } = getTithiAtSunrise(date, lat, lng);
  const { masa, adhik } = amantaMasa(noonOf(date));
  const base = TITHIS[(tithiNum - 1) % 15] ?? TITHIS[0];
  const name = tithiNum === 15 ? (isShukla ? 'Purnima' : 'Amavasya') : base.name;
  return {
    masa,
    adhik,
    isShukla,
    tithiNum,
    tithiName: name,
    pakshaName: isShukla ? 'Shukla' : 'Krishna',
    masaLabel: masaLabel(masa, adhik),
  };
}

/** Does `date` carry the target tithi — either at sunrise, or as a kshaya day? */
function matches(date: Date, target: TithiId, lat: number, lng: number): boolean {
  const at = getTithiAtSunrise(date, lat, lng);
  const masaOk = () => {
    const m = amantaMasa(noonOf(date));
    // In an Adhik year the same masa name occurs twice; only the nija (non-adhik)
    // month counts, unless the birth itself fell in the adhik month.
    return m.masa === target.masa && m.adhik === target.adhik;
  };

  if (at.tithiNum === target.tithiNum && at.isShukla === target.isShukla) return masaOk();

  // Kshaya: the tithi begins and ends between two sunrises, so it never shows.
  // Observe it on the day it begins (sunrise = tithi-1, next sunrise = tithi+1).
  if (at.tithiNum === target.tithiNum - 1 && at.isShukla === target.isShukla) {
    const next = getTithiAtSunrise(addDays(date, 1), lat, lng);
    if (next.tithiNum === target.tithiNum + 1 && next.isShukla === target.isShukla) return masaOk();
  }
  return false;
}

/**
 * The next `count` occurrences of `target` strictly after `from`, searching a
 * ±WINDOW window around the Gregorian anniversary of `birth` in each year.
 */
export function findOccurrences(
  target: TithiId,
  birth: Date,
  from: Date,
  count: number,
  lat: number,
  lng: number,
): Date[] {
  const out: Date[] = [];
  const base = startOfDay(from);
  for (let y = base.getFullYear(); y <= base.getFullYear() + count + 2 && out.length < count; y++) {
    const centre = new Date(y, birth.getMonth(), birth.getDate());
    for (let d = -WINDOW; d <= WINDOW; d++) {
      const day = startOfDay(addDays(centre, d));
      if (day <= base) continue;
      if (out.some((o) => o.getTime() === day.getTime())) continue;
      if (matches(day, target, lat, lng)) {
        out.push(day); // first (earliest) match wins if the tithi is vriddhi
        break;
      }
    }
  }
  return out.sort((a, b) => a.getTime() - b.getTime()).slice(0, count);
}

/** Convenience: the janma tithi of a birth date, and its next anniversaries. */
export function janmaTithi(birth: Date, lat: number, lng: number, count = 5, from: Date = new Date()) {
  const detail = tithiOfDay(birth, lat, lng);
  const upcoming = findOccurrences(detail, birth, from, count, lat, lng);
  return { detail, upcoming };
}
