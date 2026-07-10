/**
 * Shubh Muhurat finder — a simplified electional (muhurta) guide.
 *
 * For a chosen activity it scans upcoming days and rates each by the classical
 * factors we can compute: the governing (sunrise) nakshatra, the weekday (vara),
 * and the tithi/yoga (avoiding Rikta tithis, Amavasya and the Vyatipata/Vaidhriti
 * yogas). Within a usable day it lists the auspicious time-windows — the "good"
 * choghadiya slots plus Abhijit — with any overlap of Rahu Kaal / Yamaganda /
 * Gulika removed.
 *
 * This is guidance, not a substitute for a qualified pandit's sankalpa.
 */
import { getChoghadiya, getMuhurats, getPanchang } from './panchang';

export type Activity = {
  id: string;
  name: string;
  emoji: string;
  desc: string;
  nakshatras: string[]; // favourable nakshatra names
  varas: number[]; // favourable weekdays, 0=Sun … 6=Sat
  useAbhijit: boolean; // include the Abhijit victory muhurat
};

export const ACTIVITIES: Activity[] = [
  {
    id: 'griha-pravesh',
    name: 'Griha Pravesh',
    emoji: '🏠',
    desc: 'Housewarming / entering a new home',
    nakshatras: ['Rohini', 'Mrigashira', 'Uttara Phalguni', 'Uttara Ashadha', 'Uttara Bhadrapada', 'Chitra', 'Anuradha', 'Revati', 'Shravana', 'Dhanishta', 'Shatabhisha'],
    varas: [1, 3, 4, 5],
    useAbhijit: true,
  },
  {
    id: 'vivah',
    name: 'Marriage',
    emoji: '💍',
    desc: 'Vivah / wedding ceremony',
    nakshatras: ['Rohini', 'Mrigashira', 'Magha', 'Uttara Phalguni', 'Hasta', 'Swati', 'Anuradha', 'Mula', 'Uttara Ashadha', 'Uttara Bhadrapada', 'Revati'],
    varas: [1, 3, 4, 5],
    useAbhijit: false,
  },
  {
    id: 'vehicle',
    name: 'Vehicle',
    emoji: '🚗',
    desc: 'Buying a car or vehicle',
    nakshatras: ['Ashwini', 'Rohini', 'Mrigashira', 'Punarvasu', 'Pushya', 'Hasta', 'Chitra', 'Swati', 'Anuradha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Revati'],
    varas: [1, 3, 4, 5],
    useAbhijit: true,
  },
  {
    id: 'business',
    name: 'New Business',
    emoji: '💼',
    desc: 'Starting a venture, shop or deal',
    nakshatras: ['Ashwini', 'Rohini', 'Mrigashira', 'Punarvasu', 'Pushya', 'Hasta', 'Chitra', 'Swati', 'Anuradha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Uttara Phalguni', 'Uttara Ashadha', 'Uttara Bhadrapada', 'Revati'],
    varas: [3, 4, 5],
    useAbhijit: true,
  },
  {
    id: 'property',
    name: 'Property & Gold',
    emoji: '🪙',
    desc: 'Buying property, land or gold',
    nakshatras: ['Pushya', 'Ashwini', 'Rohini', 'Mrigashira', 'Uttara Phalguni', 'Uttara Ashadha', 'Uttara Bhadrapada', 'Chitra', 'Anuradha', 'Revati', 'Shravana'],
    varas: [1, 3, 4, 5],
    useAbhijit: true,
  },
  {
    id: 'journey',
    name: 'Travel',
    emoji: '🧳',
    desc: 'Beginning a journey (yatra)',
    nakshatras: ['Ashwini', 'Mrigashira', 'Punarvasu', 'Pushya', 'Hasta', 'Anuradha', 'Shravana', 'Dhanishta', 'Revati'],
    varas: [1, 3, 4, 5],
    useAbhijit: true,
  },
  {
    id: 'naming',
    name: 'Naming (Namakaran)',
    emoji: '👶',
    desc: "A baby's naming ceremony",
    nakshatras: ['Ashwini', 'Rohini', 'Mrigashira', 'Punarvasu', 'Pushya', 'Hasta', 'Chitra', 'Swati', 'Anuradha', 'Jyeshtha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Revati'],
    varas: [1, 3, 4, 5],
    useAbhijit: true,
  },
  {
    id: 'education',
    name: 'Education',
    emoji: '📚',
    desc: 'Vidyarambha — starting studies',
    nakshatras: ['Hasta', 'Chitra', 'Swati', 'Anuradha', 'Jyeshtha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Punarvasu', 'Pushya', 'Ashlesha', 'Mrigashira', 'Revati'],
    varas: [3, 4, 5],
    useAbhijit: true,
  },
];

export type Rating = 'excellent' | 'good' | 'fair' | 'neutral' | 'avoid';

export type MuhuratWin = { name: string; start: Date; end: Date; meaning: string; period: 'day' | 'night' };
export type DayResult = {
  date: Date;
  rating: Rating;
  nakshatra: string;
  tithi: string;
  vara: string;
  reasons: string[];
  windows: MuhuratWin[];
};

const RIKTA = new Set([4, 9, 14]);
const BAD_YOGAS = new Set(['Vyatipata', 'Vaidhriti']);
const startOfDay = (d: Date) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};
const overlaps = (a: { start: Date; end: Date }, b: { start: Date; end: Date }) => a.start < b.end && b.start < a.end;

export function getActivity(id: string): Activity {
  return ACTIVITIES.find((a) => a.id === id) ?? ACTIVITIES[0];
}

/** Rate `days` days from `from` for the given activity. */
export function findMuhurats(activityId: string, from: Date, days: number, lat: number, lng: number): DayResult[] {
  const activity = getActivity(activityId);
  const now = new Date();
  const out: DayResult[] = [];

  for (let i = 0; i < days; i++) {
    const day = startOfDay(new Date(from.getTime() + i * 86400000));
    const pNoon = getPanchang(new Date(day.getTime() + 12 * 3600000), lat, lng);
    const pRise = getPanchang(pNoon.sun.rise, lat, lng); // governing sunrise reading

    const nak = pRise.nakshatra.name;
    const vara = day.getDay();
    const tithiNum = pRise.tithi.num;
    const nakOk = activity.nakshatras.includes(nak);
    const varaOk = activity.varas.includes(vara);

    const reasons: string[] = [];
    let rating: Rating;
    if (pRise.isAmavasya) {
      rating = 'avoid';
      reasons.push('Amavasya — inauspicious for new work');
    } else if (RIKTA.has(tithiNum)) {
      rating = 'avoid';
      reasons.push(`${pRise.tithi.name} is a Rikta tithi — traditionally avoided`);
    } else if (BAD_YOGAS.has(pRise.yoga.name)) {
      rating = 'avoid';
      reasons.push(`${pRise.yoga.name} yoga — inauspicious`);
    } else {
      if (nakOk && varaOk) rating = 'excellent';
      else if (nakOk) rating = 'good';
      else if (varaOk) rating = 'fair';
      else rating = 'neutral';
      reasons.push(nakOk ? `${nak} nakshatra is favourable` : `${nak} nakshatra`);
      reasons.push(varaOk ? `${pRise.vara.sanskrit} is a good weekday` : `${pRise.vara.sanskrit}`);
      if (pRise.karana.name === 'Vishti') reasons.push('Bhadra (Vishti) active — check timing');
    }

    let windows: MuhuratWin[] = [];
    if (rating !== 'avoid') {
      const bad = getMuhurats(pNoon).filter((m) => m.quality === 'bad'); // Rahu, Yama, Gulika
      windows = getChoghadiya(pNoon)
        .filter((s) => s.type === 'good' && !bad.some((b) => overlaps(s, b)))
        .map((s) => ({ name: s.name, start: s.start, end: s.end, meaning: s.meaning, period: s.period }));
      if (activity.useAbhijit) {
        const ab = getMuhurats(pNoon).find((m) => m.name === 'Abhijit Muhurat');
        if (ab && !bad.some((b) => overlaps(ab, b))) {
          windows.unshift({ name: 'Abhijit', start: ab.start, end: ab.end, meaning: 'Victory muhurat', period: 'day' });
        }
      }
      windows = windows.filter((w) => w.end > now).sort((a, b) => a.start.getTime() - b.start.getTime());
    }

    out.push({ date: day, rating, nakshatra: nak, tithi: `${pRise.paksha.en} ${pRise.tithi.name}`, vara: pRise.vara.sanskrit, reasons, windows });
  }
  return out;
}
