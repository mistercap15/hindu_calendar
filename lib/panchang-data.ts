/**
 * Reference tables for the five limbs (Panchanga) of the Hindu calendar.
 *
 * Names/metadata are keyed by the `ino` index returned by the `mhah-panchang`
 * library so we can render clean, consistent English/Sanskrit names with rich
 * detail instead of the library's mixed-script defaults.
 */

export type Vara = {
  en: string; // English weekday
  sanskrit: string; // Vedic name
  lord: string; // ruling graha (planet)
  color: string; // associated color
};

// JS Date.getDay() 0=Sunday .. 6=Saturday
export const VARAS: Vara[] = [
  { en: 'Sunday', sanskrit: 'Ravivāra', lord: 'Surya (Sun)', color: '#FF7A1A' },
  { en: 'Monday', sanskrit: 'Somavāra', lord: 'Chandra (Moon)', color: '#CFE3FF' },
  { en: 'Tuesday', sanskrit: 'Maṅgalavāra', lord: 'Mangala (Mars)', color: '#FF4D4D' },
  { en: 'Wednesday', sanskrit: 'Budhavāra', lord: 'Budha (Mercury)', color: '#3FB984' },
  { en: 'Thursday', sanskrit: 'Guruvāra', lord: 'Guru (Jupiter)', color: '#F5C451' },
  { en: 'Friday', sanskrit: 'Śukravāra', lord: 'Shukra (Venus)', color: '#FF5C8A' },
  { en: 'Saturday', sanskrit: 'Śanivāra', lord: 'Shani (Saturn)', color: '#9D4EDD' },
];

/** Quality groups of the 15 tithis (repeats each paksha). */
export type TithiGroup = 'Nanda' | 'Bhadra' | 'Jaya' | 'Rikta' | 'Purna';

export type TithiInfo = {
  name: string; // within-paksha name (index 0..14)
  num: number; // 1..15
  group: TithiGroup;
  deity: string;
};

// Indexed 0..14 by Tithi.ino within a paksha. The 15th (index 14) is
// Purnima (Shukla) or Amavasya (Krishna) — resolved at runtime.
export const TITHIS: TithiInfo[] = [
  { name: 'Pratipada', num: 1, group: 'Nanda', deity: 'Agni' },
  { name: 'Dwitiya', num: 2, group: 'Bhadra', deity: 'Brahma' },
  { name: 'Tritiya', num: 3, group: 'Jaya', deity: 'Gauri' },
  { name: 'Chaturthi', num: 4, group: 'Rikta', deity: 'Ganesha' },
  { name: 'Panchami', num: 5, group: 'Purna', deity: 'Naga' },
  { name: 'Shashthi', num: 6, group: 'Nanda', deity: 'Kartikeya' },
  { name: 'Saptami', num: 7, group: 'Bhadra', deity: 'Surya' },
  { name: 'Ashtami', num: 8, group: 'Jaya', deity: 'Shiva' },
  { name: 'Navami', num: 9, group: 'Rikta', deity: 'Durga' },
  { name: 'Dashami', num: 10, group: 'Purna', deity: 'Yama' },
  { name: 'Ekadashi', num: 11, group: 'Nanda', deity: 'Vishnu' },
  { name: 'Dwadashi', num: 12, group: 'Bhadra', deity: 'Vishnu' },
  { name: 'Trayodashi', num: 13, group: 'Jaya', deity: 'Kamadeva' },
  { name: 'Chaturdashi', num: 14, group: 'Rikta', deity: 'Shiva' },
  { name: 'Purnima', num: 15, group: 'Purna', deity: 'Chandra' }, // / Amavasya
];

export type NakshatraInfo = {
  name: string;
  deity: string;
  symbol: string;
  lord: string; // dasha lord
};

// Indexed 0..26 by Nakshatra.ino (Ashwini .. Revati).
export const NAKSHATRAS: NakshatraInfo[] = [
  { name: 'Ashwini', deity: 'Ashwini Kumaras', symbol: "Horse's head", lord: 'Ketu' },
  { name: 'Bharani', deity: 'Yama', symbol: 'Yoni', lord: 'Venus' },
  { name: 'Krittika', deity: 'Agni', symbol: 'Razor / Flame', lord: 'Sun' },
  { name: 'Rohini', deity: 'Brahma', symbol: 'Chariot / Ox cart', lord: 'Moon' },
  { name: 'Mrigashira', deity: 'Soma', symbol: "Deer's head", lord: 'Mars' },
  { name: 'Ardra', deity: 'Rudra', symbol: 'Teardrop', lord: 'Rahu' },
  { name: 'Punarvasu', deity: 'Aditi', symbol: 'Bow & quiver', lord: 'Jupiter' },
  { name: 'Pushya', deity: 'Brihaspati', symbol: 'Cow udder / Lotus', lord: 'Saturn' },
  { name: 'Ashlesha', deity: 'Nagas', symbol: 'Coiled serpent', lord: 'Mercury' },
  { name: 'Magha', deity: 'Pitris', symbol: 'Royal throne', lord: 'Ketu' },
  { name: 'Purva Phalguni', deity: 'Bhaga', symbol: 'Hammock / Bed', lord: 'Venus' },
  { name: 'Uttara Phalguni', deity: 'Aryaman', symbol: 'Bed legs', lord: 'Sun' },
  { name: 'Hasta', deity: 'Savitr', symbol: 'Hand / Fist', lord: 'Moon' },
  { name: 'Chitra', deity: 'Tvashtar', symbol: 'Bright jewel / Pearl', lord: 'Mars' },
  { name: 'Swati', deity: 'Vayu', symbol: 'Coral / Young shoot', lord: 'Rahu' },
  { name: 'Vishakha', deity: 'Indra-Agni', symbol: 'Triumphal arch', lord: 'Jupiter' },
  { name: 'Anuradha', deity: 'Mitra', symbol: 'Lotus / Staff', lord: 'Saturn' },
  { name: 'Jyeshtha', deity: 'Indra', symbol: 'Circular amulet', lord: 'Mercury' },
  { name: 'Mula', deity: 'Nirriti', symbol: 'Tied roots', lord: 'Ketu' },
  { name: 'Purva Ashadha', deity: 'Apas', symbol: 'Elephant tusk / Fan', lord: 'Venus' },
  { name: 'Uttara Ashadha', deity: 'Vishvedevas', symbol: 'Elephant tusk', lord: 'Sun' },
  { name: 'Shravana', deity: 'Vishnu', symbol: 'Three footprints', lord: 'Moon' },
  { name: 'Dhanishta', deity: 'Vasus', symbol: 'Drum / Flute', lord: 'Mars' },
  { name: 'Shatabhisha', deity: 'Varuna', symbol: 'Empty circle', lord: 'Rahu' },
  { name: 'Purva Bhadrapada', deity: 'Aja Ekapada', symbol: 'Sword / Two faces', lord: 'Jupiter' },
  { name: 'Uttara Bhadrapada', deity: 'Ahir Budhnya', symbol: 'Twins / Serpent', lord: 'Saturn' },
  { name: 'Revati', deity: 'Pushan', symbol: 'Fish / Drum', lord: 'Mercury' },
];

// Indexed 0..26 by Yoga.ino.
export const YOGAS: string[] = [
  'Vishkambha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda',
  'Sukarma', 'Dhriti', 'Shula', 'Ganda', 'Vriddhi', 'Dhruva', 'Vyaghata',
  'Harshana', 'Vajra', 'Siddhi', 'Vyatipata', 'Variyana', 'Parigha', 'Shiva',
  'Siddha', 'Sadhya', 'Shubha', 'Shukla', 'Brahma', 'Indra', 'Vaidhriti',
];

// Indexed 0..10 by Karna.ino (7 movable + 4 fixed).
export const KARANAS: string[] = [
  'Bava', 'Balava', 'Kaulava', 'Taitila', 'Garaja', 'Vanija', 'Vishti (Bhadra)',
  'Shakuni', 'Chatushpada', 'Naga', 'Kimstughna',
];

export type RasiInfo = { name: string; en: string; symbol: string };

// Indexed 0..11 by Raasi.ino (Mesha .. Meena).
export const RASIS: RasiInfo[] = [
  { name: 'Mesha', en: 'Aries', symbol: '♈' },
  { name: 'Vrishabha', en: 'Taurus', symbol: '♉' },
  { name: 'Mithuna', en: 'Gemini', symbol: '♊' },
  { name: 'Karka', en: 'Cancer', symbol: '♋' },
  { name: 'Simha', en: 'Leo', symbol: '♌' },
  { name: 'Kanya', en: 'Virgo', symbol: '♍' },
  { name: 'Tula', en: 'Libra', symbol: '♎' },
  { name: 'Vrishchika', en: 'Scorpio', symbol: '♏' },
  { name: 'Dhanu', en: 'Sagittarius', symbol: '♐' },
  { name: 'Makara', en: 'Capricorn', symbol: '♑' },
  { name: 'Kumbha', en: 'Aquarius', symbol: '♒' },
  { name: 'Meena', en: 'Pisces', symbol: '♓' },
];

/**
 * Lunar months — keyed by the normalized `MoonMasa` (amanta) name from the
 * library, which uses spellings like "Bhadraba", "Aswina", "Karttika", etc.
 */
export const MASA_NORMALIZE: Record<string, string> = {
  chaitra: 'Chaitra',
  vaishakha: 'Vaishakha',
  vaisakha: 'Vaishakha',
  baisakha: 'Vaishakha',
  jyeshta: 'Jyeshtha',
  jyeshtha: 'Jyeshtha',
  jaistha: 'Jyeshtha',
  asadha: 'Ashadha',
  ashadha: 'Ashadha',
  shravana: 'Shravana',
  sravana: 'Shravana',
  srabana: 'Shravana',
  bhadrapada: 'Bhadrapada',
  bhadraba: 'Bhadrapada',
  bhadra: 'Bhadrapada',
  ashwina: 'Ashwina',
  aswina: 'Ashwina',
  ashwin: 'Ashwina',
  asvina: 'Ashwina',
  kartika: 'Kartika',
  karttika: 'Kartika',
  karthika: 'Kartika',
  margashirsha: 'Margashirsha',
  margasira: 'Margashirsha',
  margasirsa: 'Margashirsha',
  pausha: 'Pausha',
  pausa: 'Pausha',
  magha: 'Magha',
  phalguna: 'Phalguna',
  falguna: 'Phalguna',
};

/** Ritu (season) derived from the lunar month — each ritu spans two masas. */
export const RITU_BY_MASA: Record<string, { name: string; en: string }> = {
  Chaitra: { name: 'Vasanta', en: 'Spring' },
  Vaishakha: { name: 'Vasanta', en: 'Spring' },
  Jyeshtha: { name: 'Grishma', en: 'Summer' },
  Ashadha: { name: 'Grishma', en: 'Summer' },
  Shravana: { name: 'Varsha', en: 'Monsoon' },
  Bhadrapada: { name: 'Varsha', en: 'Monsoon' },
  Ashwina: { name: 'Sharad', en: 'Autumn' },
  Kartika: { name: 'Sharad', en: 'Autumn' },
  Margashirsha: { name: 'Hemanta', en: 'Pre-winter' },
  Pausha: { name: 'Hemanta', en: 'Pre-winter' },
  Magha: { name: 'Shishira', en: 'Winter' },
  Phalguna: { name: 'Shishira', en: 'Winter' },
};

/** Planet info used for the Hora (planetary hours). */
export type PlanetQuality = 'benefic' | 'malefic' | 'neutral';
export type PlanetInfo = {
  sanskrit: string;
  symbol: string;
  quality: PlanetQuality;
  goodFor: string;
  color: string;
};
export const PLANET_INFO: Record<string, PlanetInfo> = {
  Sun: { sanskrit: 'Surya', symbol: '☉', quality: 'neutral', goodFor: 'Authority, health, government dealings', color: '#FF7A1A' },
  Moon: { sanskrit: 'Chandra', symbol: '☽', quality: 'benefic', goodFor: 'Travel, public dealings, new clothes', color: '#CFE3FF' },
  Mars: { sanskrit: 'Mangala', symbol: '♂', quality: 'malefic', goodFor: 'Courage, property, disputes', color: '#FF4D4D' },
  Mercury: { sanskrit: 'Budha', symbol: '☿', quality: 'benefic', goodFor: 'Study, trade, communication', color: '#3FB984' },
  Jupiter: { sanskrit: 'Guru', symbol: '♃', quality: 'benefic', goodFor: 'Ceremonies, wealth, education', color: '#F5C451' },
  Venus: { sanskrit: 'Shukra', symbol: '♀', quality: 'benefic', goodFor: 'Marriage, art, luxury, romance', color: '#FF5C8A' },
  Saturn: { sanskrit: 'Shani', symbol: '♄', quality: 'malefic', goodFor: 'Labour, discipline, real estate', color: '#9D4EDD' },
};

// Chaldean order of the planetary hours.
export const HORA_ORDER = ['Saturn', 'Jupiter', 'Mars', 'Sun', 'Venus', 'Mercury', 'Moon'];
// Index into HORA_ORDER of the first hora of each weekday (Sun..Sat).
export const DAY_LORD_HORA_INDEX = [3, 6, 2, 5, 1, 4, 0];

/** Sankranti display info by rashi index (0 = Mesha). */
export const SANKRANTI_INFO: { name: string; note?: string }[] = [
  { name: 'Mesha Sankranti', note: 'Solar New Year (Vishu / Baisakhi)' },
  { name: 'Vrishabha Sankranti' },
  { name: 'Mithuna Sankranti' },
  { name: 'Karka Sankranti', note: 'Dakshinayana begins' },
  { name: 'Simha Sankranti' },
  { name: 'Kanya Sankranti' },
  { name: 'Tula Sankranti' },
  { name: 'Vrishchika Sankranti' },
  { name: 'Dhanu Sankranti' },
  { name: 'Makar Sankranti', note: 'Uttarayana begins' },
  { name: 'Kumbha Sankranti' },
  { name: 'Meena Sankranti' },
];

// Auspicious nakshatra-weekday yogas. Names must match NAKSHATRAS entries.
// Sarvartha Siddhi Yoga — good for all purposes. Indexed by getDay() (Sun..Sat).
export const SARVARTHA_SIDDHI: string[][] = [
  ['Ashwini', 'Pushya', 'Hasta', 'Mula', 'Uttara Phalguni', 'Uttara Ashadha', 'Uttara Bhadrapada'], // Sun
  ['Rohini', 'Mrigashira', 'Pushya', 'Anuradha', 'Shravana'], // Mon
  ['Ashwini', 'Krittika', 'Ashlesha', 'Uttara Bhadrapada'], // Tue
  ['Rohini', 'Mrigashira', 'Hasta', 'Anuradha', 'Krittika'], // Wed
  ['Ashwini', 'Punarvasu', 'Pushya', 'Anuradha', 'Revati'], // Thu
  ['Ashwini', 'Punarvasu', 'Anuradha', 'Shravana', 'Revati'], // Fri
  ['Rohini', 'Swati', 'Shravana'], // Sat
];
// Amrita Siddhi Yoga — one nakshatra per weekday (Sun..Sat).
export const AMRITA_SIDDHI: string[] = [
  'Hasta', 'Mrigashira', 'Ashwini', 'Anuradha', 'Pushya', 'Revati', 'Rohini',
];

/** Choghadiya day/night muhurat names with auspicious quality. */
export type ChoghadiyaType = 'good' | 'bad' | 'neutral';
export const CHOGHADIYA: Record<string, { type: ChoghadiyaType; meaning: string }> = {
  Udveg: { type: 'bad', meaning: 'Anxiety — avoid important work' },
  Char: { type: 'good', meaning: 'Movement — good for travel' },
  Labh: { type: 'good', meaning: 'Gain — auspicious for profit' },
  Amrit: { type: 'good', meaning: 'Nectar — highly auspicious' },
  Kaal: { type: 'bad', meaning: 'Loss — avoid new ventures' },
  Shubh: { type: 'good', meaning: 'Auspicious — good for ceremonies' },
  Rog: { type: 'bad', meaning: 'Illness — inauspicious' },
};

// Choghadiya cycles by weekday — day starts with these in order, repeating.
// Order of the 7 day-choghadiyas for each weekday (Sun..Sat).
export const DAY_CHOGHADIYA_START: Record<number, string[]> = {
  0: ['Udveg', 'Char', 'Labh', 'Amrit', 'Kaal', 'Shubh', 'Rog'], // Sunday
  1: ['Amrit', 'Kaal', 'Shubh', 'Rog', 'Udveg', 'Char', 'Labh'], // Monday
  2: ['Rog', 'Udveg', 'Char', 'Labh', 'Amrit', 'Kaal', 'Shubh'], // Tuesday
  3: ['Labh', 'Amrit', 'Kaal', 'Shubh', 'Rog', 'Udveg', 'Char'], // Wednesday
  4: ['Shubh', 'Rog', 'Udveg', 'Char', 'Labh', 'Amrit', 'Kaal'], // Thursday
  5: ['Char', 'Labh', 'Amrit', 'Kaal', 'Shubh', 'Rog', 'Udveg'], // Friday
  6: ['Kaal', 'Shubh', 'Rog', 'Udveg', 'Char', 'Labh', 'Amrit'], // Saturday
};

export const NIGHT_CHOGHADIYA_START: Record<number, string[]> = {
  0: ['Shubh', 'Amrit', 'Char', 'Rog', 'Kaal', 'Labh', 'Udveg'], // Sunday
  1: ['Char', 'Rog', 'Kaal', 'Labh', 'Udveg', 'Shubh', 'Amrit'], // Monday
  2: ['Kaal', 'Labh', 'Udveg', 'Shubh', 'Amrit', 'Char', 'Rog'], // Tuesday
  3: ['Udveg', 'Shubh', 'Amrit', 'Char', 'Rog', 'Kaal', 'Labh'], // Wednesday
  4: ['Amrit', 'Char', 'Rog', 'Kaal', 'Labh', 'Udveg', 'Shubh'], // Thursday
  5: ['Rog', 'Kaal', 'Labh', 'Udveg', 'Shubh', 'Amrit', 'Char'], // Friday
  6: ['Labh', 'Udveg', 'Shubh', 'Amrit', 'Char', 'Rog', 'Kaal'], // Saturday
};
