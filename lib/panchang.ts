/**
 * Panchang engine — wraps `mhah-panchang` and derives the values we display:
 * the five limbs (vara, tithi, nakshatra, yoga, karana), lunar month & season,
 * samvat years, moon phase, and the auspicious/inauspicious muhurat windows.
 */
// @ts-ignore - library ships no types
import { MhahPanchang } from 'mhah-panchang';
import * as SunCalc from 'suncalc';
import { amantaMasa, masaLabel, nextSankranti, sankrantisInRange, sunRashiPosition } from './astro';
import { addDays, startOfDay } from './format';
import {
  AMRITA_SIDDHI,
  CHOGHADIYA,
  DAY_CHOGHADIYA_START,
  DAY_LORD_HORA_INDEX,
  HORA_ORDER,
  KARANAS,
  NAKSHATRAS,
  NakshatraInfo,
  NIGHT_CHOGHADIYA_START,
  PLANET_INFO,
  PlanetQuality,
  RASIS,
  RasiInfo,
  RITU_BY_MASA,
  SANKRANTI_INFO,
  SARVARTHA_SIDDHI,
  TITHIS,
  TithiInfo,
  VARAS,
  Vara,
  YOGAS,
} from './panchang-data';

const engine = new MhahPanchang();

export type Span = { start: Date; end: Date };

export type MuhuratWindow = {
  name: string;
  start: Date;
  end: Date;
  quality: 'good' | 'bad' | 'neutral';
  note?: string;
};

export type ChoghadiyaSlot = {
  name: string;
  start: Date;
  end: Date;
  type: 'good' | 'bad' | 'neutral';
  meaning: string;
  period: 'day' | 'night';
};

export type Panchang = {
  date: Date;
  vara: Vara;
  paksha: { name: string; en: string };
  tithi: TithiInfo & { displayName: string; ino: number } & Partial<Span>;
  nakshatra: NakshatraInfo & { ino: number } & Partial<Span>;
  yoga: { name: string; ino: number } & Partial<Span>;
  karana: { name: string; ino: number } & Partial<Span>;
  rasi: RasiInfo;
  surya: { rasi: RasiInfo; degrees: number };
  masa: string;
  adhik: boolean;
  ritu: { name: string; en: string };
  samvat: { vikram: number; shaka: number };
  sun: { rise: Date; set: Date; noon: Date };
  moon: { illumination: number; waxing: boolean; phaseName: string; rise?: Date; set?: Date };
  // Derived spiritual events for the day
  isEkadashi: boolean;
  isPurnima: boolean;
  isAmavasya: boolean;
};

function phaseName(illum: number, waxing: boolean): string {
  if (illum < 0.04) return 'New Moon';
  if (illum > 0.96) return 'Full Moon';
  if (Math.abs(illum - 0.5) < 0.06) return waxing ? 'First Quarter' : 'Last Quarter';
  if (illum < 0.5) return waxing ? 'Waxing Crescent' : 'Waning Crescent';
  return waxing ? 'Waxing Gibbous' : 'Waning Gibbous';
}

export function getPanchang(date: Date, lat: number, lng: number): Panchang {
  const calc = engine.calculate(date);
  const sun = engine.sunTimer(noonOf(date), lat, lng);

  // Tithi.ino runs 0..29 across the whole lunar month (Shukla 0..14, Krishna 15..29).
  const tithiIno: number = calc.Tithi?.ino ?? 0;
  const isShukla = (calc.Paksha?.ino ?? (tithiIno < 15 ? 0 : 1)) === 0;
  const baseTithi = TITHIS[tithiIno % 15] ?? TITHIS[0];
  // The 15th tithi name depends on paksha.
  const tithiName =
    baseTithi.num === 15 ? (isShukla ? 'Purnima' : 'Amavasya') : baseTithi.name;

  const nakIno: number = calc.Nakshatra?.ino ?? 0;
  const nak = NAKSHATRAS[nakIno] ?? NAKSHATRAS[0];

  const yogaIno: number = calc.Yoga?.ino ?? 0;
  const karIno: number = calc.Karna?.ino ?? 0;
  const rasiIno: number = calc.Raasi?.ino ?? 0;

  // Continuous lunar day (tithi index 0..30) for moon phase & month naming.
  const tStart = calc.Tithi?.start ? new Date(calc.Tithi.start) : undefined;
  const tEnd = calc.Tithi?.end ? new Date(calc.Tithi.end) : undefined;
  let frac = 0.5;
  if (tStart && tEnd && tEnd > tStart) {
    frac = Math.min(1, Math.max(0, (date.getTime() - tStart.getTime()) / (tEnd.getTime() - tStart.getTime())));
  }
  const lunarDay = tithiIno + frac; // 0..30 across the lunar month
  const elong = (lunarDay / 30) * Math.PI * 2; // radians, 0 at new moon
  const illumination = (1 - Math.cos(elong)) / 2;
  const waxing = isShukla;

  // Lunar month (amanta, with adhik-maas detection) & derived season.
  const { masa: masaBase, adhik } = amantaMasa(date);
  const masa = masaLabel(masaBase, adhik);
  const ritu = RITU_BY_MASA[masaBase] || { name: '—', en: '' };

  // Samvat years (approximate, switching near lunar new year ~ March)
  const gy = date.getFullYear();
  const afterChaitra = date.getMonth() >= 3; // April onward
  const vikram = gy + (afterChaitra ? 57 : 56);
  const shaka = gy - (afterChaitra ? 78 : 79);

  const sunrise = new Date(sun.sunRise);
  const sunset = new Date(sun.sunSet);
  const noon = new Date(sun.solarNoon);

  // Sun's sidereal rashi (graha position) and the Moon's rise/set times.
  const sp = sunRashiPosition(date);
  const moonTimes = SunCalc.getMoonTimes(date, lat, lng);

  return {
    date,
    vara: VARAS[date.getDay()],
    paksha: { name: calc.Paksha?.name_en_IN || (isShukla ? 'Shukla' : 'Krishna'), en: isShukla ? 'Waxing' : 'Waning' },
    tithi: {
      ...baseTithi,
      displayName: tithiName,
      ino: tithiIno,
      start: tStart,
      end: tEnd,
    },
    nakshatra: {
      ...nak,
      ino: nakIno,
      start: calc.Nakshatra?.start ? new Date(calc.Nakshatra.start) : undefined,
      end: calc.Nakshatra?.end ? new Date(calc.Nakshatra.end) : undefined,
    },
    yoga: {
      name: YOGAS[yogaIno] ?? '—',
      ino: yogaIno,
      start: calc.Yoga?.start ? new Date(calc.Yoga.start) : undefined,
      end: calc.Yoga?.end ? new Date(calc.Yoga.end) : undefined,
    },
    karana: {
      name: KARANAS[karIno] ?? '—',
      ino: karIno,
      start: calc.Karna?.start ? new Date(calc.Karna.start) : undefined,
      end: calc.Karna?.end ? new Date(calc.Karna.end) : undefined,
    },
    rasi: RASIS[rasiIno] ?? RASIS[0],
    surya: { rasi: RASIS[sp.rashi] ?? RASIS[0], degrees: sp.degrees },
    masa,
    adhik,
    ritu,
    samvat: { vikram, shaka },
    sun: { rise: sunrise, set: sunset, noon },
    moon: {
      illumination,
      waxing,
      phaseName: phaseName(illumination, waxing),
      rise: moonTimes.rise,
      set: moonTimes.set,
    },
    isEkadashi: baseTithi.num === 11,
    isPurnima: baseTithi.num === 15 && isShukla,
    isAmavasya: baseTithi.num === 15 && !isShukla,
  };
}

const noonOf = (d: Date) => {
  const x = new Date(d);
  x.setHours(12, 0, 0, 0);
  return x;
};

/** Sunrise instant for a civil day at a location. */
function sunriseOf(day: Date, lat: number, lng: number): Date {
  return new Date(engine.sunTimer(noonOf(day), lat, lng).sunRise);
}

export type LunarDay = { tithiNum: number; isShukla: boolean; masa: string; adhik: boolean };

/** Lunar values (tithi/paksha/masa) at an exact instant. */
export function lunarAt(instant: Date): LunarDay {
  const calc = engine.calculate(instant);
  const tithiIno: number = calc.Tithi?.ino ?? 0;
  const isShukla = (calc.Paksha?.ino ?? (tithiIno < 15 ? 0 : 1)) === 0;
  const baseTithi = TITHIS[tithiIno % 15] ?? TITHIS[0];
  const { masa: masaBase, adhik } = amantaMasa(instant);
  return { tithiNum: baseTithi.num, isShukla, masa: masaLabel(masaBase, adhik), adhik };
}

/**
 * Lunar values for a civil day, sampled at sunrise — the convention that fixes
 * which calendar day a tithi (and therefore a festival) belongs to.
 */
export function getLunarDay(date: Date, lat: number, lng: number): LunarDay {
  return lunarAt(sunriseOf(date, lat, lng));
}

/**
 * Just the sunrise tithi for a civil day — much cheaper than `getLunarDay`
 * because it skips the amanta-masa (new-moon search). Used for calendar cells.
 */
export function getTithiAtSunrise(date: Date, lat: number, lng: number): { tithiNum: number; isShukla: boolean } {
  const calc = engine.calculate(sunriseOf(date, lat, lng));
  const ino: number = calc.Tithi?.ino ?? 0;
  const isShukla = (calc.Paksha?.ino ?? (ino < 15 ? 0 : 1)) === 0;
  const baseTithi = TITHIS[ino % 15] ?? TITHIS[0];
  return { tithiNum: baseTithi.num, isShukla };
}

export type Observance = 'sunrise' | 'madhyahna' | 'aparahna' | 'pradosh' | 'nishita' | 'moonrise';

/**
 * The instants used to decide which civil day a festival falls on, per the
 * tithi prevailing at: sunrise (udaya, default), midday (madhyahna — Ganesh
 * Chaturthi), afternoon (aparahna, the 4th of 5 day-parts — Dussehra, Bhai
 * Dooj), dusk (pradosh — Diwali, Pradosh vrat), midnight (nishita —
 * Janmashtami, Shivaratri) or moonrise (approx — Sankashti, Karva Chauth).
 */
export function getObservanceMoments(date: Date, lat: number, lng: number): Record<Observance, Date> {
  const t = engine.sunTimer(noonOf(date), lat, lng);
  const sunrise = new Date(t.sunRise);
  const sunset = new Date(t.sunSet);
  const dayLen = sunset.getTime() - sunrise.getTime();
  const madhyahna = new Date(t.solarNoon);
  const nextSunrise = sunriseOf(addDays(date, 1), lat, lng);
  const nightHalf = (nextSunrise.getTime() - sunset.getTime()) / 2;
  // A waning Moon may rise after civil midnight. Search the complete Hindu
  // day instead of assuming moonrise is always 3.5 hours after sunset.
  const moonrise = [date, addDays(date, 1)]
    .map(day => SunCalc.getMoonTimes(day, lat, lng).rise)
    .find(rise => rise && rise >= sunrise && rise < nextSunrise);
  return {
    sunrise,
    madhyahna,
    aparahna: new Date(sunrise.getTime() + 0.7 * dayLen), // middle of the 4th/5 day-part
    pradosh: new Date(sunset.getTime() + 48 * 60000),
    nishita: new Date(sunset.getTime() + nightHalf),
    moonrise: moonrise ?? new Date(NaN),
  };
}

/**
 * The amanta lunar month (Shukla Pratipada → Amavasya) containing `date`.
 * Boundaries come from the actual new-moon instants, mapped to civil days via
 * the sunrise rule, so the month name is stable across the whole period.
 */
export function getLunarMonthRange(
  date: Date,
  lat: number,
  lng: number,
): { masa: string; start: Date; end: Date; nmStart: Date; nmEnd: Date } {
  const { masa, adhik, start: nmStart, end: nmEnd } = amantaMasa(noonOf(date));

  // First civil day whose sunrise falls after the opening new moon (Pratipada).
  let start = startOfDay(nmStart);
  for (let i = 0; i < 3; i++) {
    if (sunriseOf(start, lat, lng) >= nmStart) break;
    start = addDays(start, 1);
  }
  // Last civil day whose sunrise falls before the closing new moon (Amavasya).
  let end = startOfDay(nmEnd);
  for (let i = 0; i < 3; i++) {
    if (sunriseOf(end, lat, lng) < nmEnd) break;
    end = addDays(end, -1);
  }
  return { masa: masaLabel(masa, adhik), start, end, nmStart, nmEnd };
}

// --- Inauspicious / auspicious time windows ---------------------------------

// Part of the day (1..8) that each window occupies, indexed by getDay() (Sun..Sat).
const RAHU_PART = [8, 2, 7, 5, 6, 4, 3];
const YAMA_PART = [5, 4, 3, 2, 1, 7, 6];
const GULIKA_PART = [7, 6, 5, 4, 3, 2, 1];

function partWindow(sunrise: Date, sunset: Date, part: number): Span {
  const dayLen = sunset.getTime() - sunrise.getTime();
  const unit = dayLen / 8;
  const start = new Date(sunrise.getTime() + (part - 1) * unit);
  const end = new Date(start.getTime() + unit);
  return { start, end };
}

export function getMuhurats(p: Panchang): MuhuratWindow[] {
  const { rise, set } = p.sun;
  const day = p.date.getDay();
  const dayLen = set.getTime() - rise.getTime();

  const rahu = partWindow(rise, set, RAHU_PART[day]);
  const yama = partWindow(rise, set, YAMA_PART[day]);
  const gulika = partWindow(rise, set, GULIKA_PART[day]);

  // Abhijit — 8th of 15 day-muhurtas (around solar noon)
  const muhurtaLen = dayLen / 15;
  const abhijitStart = new Date(rise.getTime() + 7 * muhurtaLen);
  const abhijitEnd = new Date(rise.getTime() + 8 * muhurtaLen);

  // Brahma Muhurat — ~96 to 48 min before sunrise
  const brahmaStart = new Date(rise.getTime() - 96 * 60000);
  const brahmaEnd = new Date(rise.getTime() - 48 * 60000);

  return [
    { name: 'Brahma Muhurat', start: brahmaStart, end: brahmaEnd, quality: 'good', note: 'Best for prayer, yoga & meditation' },
    { name: 'Abhijit Muhurat', start: abhijitStart, end: abhijitEnd, quality: 'good', note: 'Victorious midday window for new work' },
    { name: 'Rahu Kaal', start: rahu.start, end: rahu.end, quality: 'bad', note: 'Avoid starting auspicious activities' },
    { name: 'Yamaganda', start: yama.start, end: yama.end, quality: 'bad', note: 'Inauspicious — avoid new ventures' },
    { name: 'Gulika Kaal', start: gulika.start, end: gulika.end, quality: 'bad', note: 'Ruled by Saturn — generally avoided' },
  ];
}

export function getChoghadiya(p: Panchang): ChoghadiyaSlot[] {
  const { rise, set } = p.sun;
  const day = p.date.getDay();
  const slots: ChoghadiyaSlot[] = [];

  const dayUnit = (set.getTime() - rise.getTime()) / 8;
  const dayNames = DAY_CHOGHADIYA_START[day];
  for (let i = 0; i < 8; i++) {
    const name = dayNames[i % 7];
    const meta = CHOGHADIYA[name];
    const start = new Date(rise.getTime() + i * dayUnit);
    slots.push({
      name,
      start,
      end: new Date(start.getTime() + dayUnit),
      type: meta.type,
      meaning: meta.meaning,
      period: 'day',
    });
  }

  // Night runs sunset -> next sunrise (approx +24h on the rise time)
  const nextRise = new Date(rise.getTime() + 24 * 3600000);
  const nightUnit = (nextRise.getTime() - set.getTime()) / 8;
  const nightNames = NIGHT_CHOGHADIYA_START[day];
  for (let i = 0; i < 8; i++) {
    const name = nightNames[i % 7];
    const meta = CHOGHADIYA[name];
    const start = new Date(set.getTime() + i * nightUnit);
    slots.push({
      name,
      start,
      end: new Date(start.getTime() + nightUnit),
      type: meta.type,
      meaning: meta.meaning,
      period: 'night',
    });
  }

  return slots;
}

// --- Hora (planetary hours) -------------------------------------------------

export type Hora = {
  planet: string;
  sanskrit: string;
  symbol: string;
  quality: PlanetQuality;
  goodFor: string;
  color: string;
  start: Date;
  end: Date;
  period: 'day' | 'night';
};

export function getHoras(p: Panchang): Hora[] {
  const { rise, set } = p.sun;
  const start = DAY_LORD_HORA_INDEX[p.date.getDay()];
  const nextRise = new Date(rise.getTime() + 24 * 3600000);
  const dayUnit = (set.getTime() - rise.getTime()) / 12;
  const nightUnit = (nextRise.getTime() - set.getTime()) / 12;
  const out: Hora[] = [];

  for (let i = 0; i < 24; i++) {
    const planet = HORA_ORDER[(start + i) % 7];
    const info = PLANET_INFO[planet];
    const isDay = i < 12;
    const base = isDay ? rise.getTime() + i * dayUnit : set.getTime() + (i - 12) * nightUnit;
    const unit = isDay ? dayUnit : nightUnit;
    out.push({
      planet,
      sanskrit: info.sanskrit,
      symbol: info.symbol,
      quality: info.quality,
      goodFor: info.goodFor,
      color: info.color,
      start: new Date(base),
      end: new Date(base + unit),
      period: isDay ? 'day' : 'night',
    });
  }
  return out;
}

// --- Auspicious nakshatra-weekday yogas -------------------------------------

export type AuspiciousYoga = { name: string; nakshatra: string; start: Date; end: Date; note: string };

export function getAuspiciousYogas(date: Date, lat: number, lng: number): AuspiciousYoga[] {
  const day = date.getDay();
  const sr = sunriseOf(date, lat, lng);
  const nextSr = sunriseOf(addDays(date, 1), lat, lng);

  // Collect the nakshatra segments overlapping the civil day [sunrise, next sunrise).
  type Seg = { name: string; start: Date; end: Date };
  const segs: Seg[] = [];
  let cursor = sr;
  for (let i = 0; i < 4 && cursor < nextSr; i++) {
    const c = engine.calculate(cursor);
    const ino: number = c.Nakshatra?.ino ?? 0;
    const nStart = c.Nakshatra?.start ? new Date(c.Nakshatra.start) : sr;
    const nEnd = c.Nakshatra?.end ? new Date(c.Nakshatra.end) : nextSr;
    segs.push({
      name: NAKSHATRAS[ino]?.name ?? '—',
      start: nStart < sr ? sr : nStart,
      end: nEnd > nextSr ? nextSr : nEnd,
    });
    cursor = new Date(nEnd.getTime() + 60000);
  }

  const out: AuspiciousYoga[] = [];
  for (const s of segs) {
    if (SARVARTHA_SIDDHI[day]?.includes(s.name)) {
      out.push({ name: 'Sarvartha Siddhi Yoga', nakshatra: s.name, start: s.start, end: s.end, note: 'Auspicious for all undertakings' });
    }
    if (AMRITA_SIDDHI[day] === s.name) {
      out.push({ name: 'Amrita Siddhi Yoga', nakshatra: s.name, start: s.start, end: s.end, note: 'Nectar-like — highly auspicious' });
    }
    if (s.name === 'Pushya') {
      if (day === 0) out.push({ name: 'Ravi Pushya Yoga', nakshatra: s.name, start: s.start, end: s.end, note: 'Excellent for purchases & investments' });
      if (day === 4) out.push({ name: 'Guru Pushya Yoga', nakshatra: s.name, start: s.start, end: s.end, note: 'Most auspicious for new beginnings' });
    }
  }
  return out;
}

// --- Sankranti (Sun entering a rashi) ---------------------------------------

export type SankrantiEvent = { date: Date; toRashi: RasiInfo; name: string; note?: string };

function toSankrantiEvent(s: { date: Date; toRashi: number }): SankrantiEvent {
  const info = SANKRANTI_INFO[s.toRashi];
  return { date: s.date, toRashi: RASIS[s.toRashi], name: info.name, note: info.note };
}

export function getNextSankranti(after: Date): SankrantiEvent {
  return toSankrantiEvent(nextSankranti(after));
}

export function getSankrantis(start: Date, end: Date): SankrantiEvent[] {
  return sankrantisInRange(start, end).map(toSankrantiEvent);
}
