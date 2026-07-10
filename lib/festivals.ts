/**
 * Festival & vrat engine.
 *
 * Each festival is a lunar rule (amanta month + paksha + tithi) with an
 * *observance* rule that fixes which civil day it falls on — the tithi
 * prevailing at sunrise (default), midday, dusk, midnight or moonrise.
 *
 * Important: krishna-paksha festivals use AMANTA month names, which are one
 * month behind the commonly-quoted purnimanta (North-Indian) names — e.g.
 * Janmashtami is "Bhadrapada Krishna" in the North but "Shravana Krishna" in
 * the amanta system this app uses.
 */
import { getEkadashiInfo } from './ekadashi';
import { addDays, isSameDay, startOfDay } from './format';
import { getObservanceMoments, getTithiAtSunrise, lunarAt, Observance } from './panchang';

export type FestivalCategory = 'major' | 'vrat' | 'jayanti' | 'regional' | 'solar';

export type Festival = {
  id: string;
  name: string;
  emoji: string;
  category: FestivalCategory;
  deity?: string;
  description: string;
  significance?: string;
};

export type FestivalOccurrence = Festival & { date: Date };

type Paksha = 'shukla' | 'krishna' | 'both';

type LunarRule = Festival & {
  masa: string; // amanta month, '' = any month (vrats)
  paksha: Paksha;
  tithi: number; // 1..15
  observance: Observance;
  // Tie-break when the tithi qualifies on two consecutive days (default 'first';
  // Yama Dwitiya / Bhai Dooj takes the later 'last' day).
  prefer?: 'first' | 'last';
  // If this tithi is kshaya (skipped), observe on the day AFTER (where it ends)
  // instead of the day it begins — keeps Tulsi Vivah after Dev Uthani.
  kshayaNext?: boolean;
};

type SolarRule = Festival & { month: number; day: number };

// --- Lunar festivals & vrats (amanta month names) ---------------------------
const LUNAR_RULES: LunarRule[] = [
  // Chaitra
  { id: 'ugadi', name: 'Ugadi / Gudi Padwa', emoji: '🌱', category: 'major', masa: 'Chaitra', paksha: 'shukla', tithi: 1, observance: 'sunrise', deity: 'Brahma', description: 'Hindu lunar New Year marking the start of Chaitra.', significance: 'New beginnings, prosperity and the creation of the universe.' },
  { id: 'ramnavami', name: 'Ram Navami', emoji: '🏹', category: 'jayanti', masa: 'Chaitra', paksha: 'shukla', tithi: 9, observance: 'madhyahna', deity: 'Rama', description: 'Birth of Lord Rama at midday, the seventh avatar of Vishnu.', significance: 'Celebrates dharma, virtue and the ideal king.' },
  { id: 'hanuman-jayanti', name: 'Hanuman Jayanti', emoji: '🐒', category: 'jayanti', masa: 'Chaitra', paksha: 'shukla', tithi: 15, observance: 'sunrise', deity: 'Hanuman', description: 'Birth of Lord Hanuman on Chaitra Purnima.', significance: 'Strength, devotion and selfless service.' },
  // Vaishakha
  { id: 'akshaya-tritiya', name: 'Akshaya Tritiya', emoji: '🪙', category: 'major', masa: 'Vaishakha', paksha: 'shukla', tithi: 3, observance: 'sunrise', deity: 'Vishnu & Lakshmi', description: 'A highly auspicious day for new ventures and buying gold.', significance: 'Everything begun today is believed to grow and never diminish.' },
  { id: 'buddha-purnima', name: 'Buddha Purnima', emoji: '☸️', category: 'jayanti', masa: 'Vaishakha', paksha: 'shukla', tithi: 15, observance: 'sunrise', deity: 'Buddha', description: 'Birth, enlightenment and nirvana of Gautama Buddha.', significance: 'Compassion, wisdom and the middle path.' },
  // Jyeshtha
  { id: 'ganga-dussehra', name: 'Ganga Dussehra', emoji: '🌊', category: 'major', masa: 'Jyeshtha', paksha: 'shukla', tithi: 10, observance: 'sunrise', deity: 'Ganga', description: 'Celebrates the descent of the river Ganga to earth.', significance: 'Purification; a holy dip washes away sins.' },
  // Ashadha
  { id: 'rath-yatra', name: 'Jagannath Rath Yatra', emoji: '🛕', category: 'major', masa: 'Ashadha', paksha: 'shukla', tithi: 2, observance: 'sunrise', deity: 'Jagannath', description: 'The chariot festival of Lord Jagannath at Puri.', significance: 'The Lord journeys out to bless all devotees.' },
  { id: 'guru-purnima', name: 'Guru Purnima', emoji: '📿', category: 'major', masa: 'Ashadha', paksha: 'shukla', tithi: 15, observance: 'sunrise', deity: 'Vyasa', description: 'A day to honour gurus and spiritual teachers.', significance: 'Gratitude for knowledge and guidance.' },
  // Shravana
  { id: 'hariyali-teej', name: 'Hariyali Teej', emoji: '🌿', category: 'vrat', masa: 'Shravana', paksha: 'shukla', tithi: 3, observance: 'sunrise', deity: 'Parvati', description: 'Women fast and swing on decorated jhulas welcoming the monsoon.', significance: 'Marital bliss and the union of Shiva and Parvati.' },
  { id: 'nag-panchami', name: 'Nag Panchami', emoji: '🐍', category: 'major', masa: 'Shravana', paksha: 'shukla', tithi: 5, observance: 'sunrise', deity: 'Nagas', description: 'Worship of serpent deities for protection.', significance: 'Reverence for nature and the cosmic serpent Shesha.' },
  { id: 'raksha-bandhan', name: 'Raksha Bandhan', emoji: '🪢', category: 'major', masa: 'Shravana', paksha: 'shukla', tithi: 15, observance: 'sunrise', description: 'Sisters tie a rakhi on their brothers for protection.', significance: 'The sacred bond of love and protection.' },
  { id: 'janmashtami', name: 'Krishna Janmashtami', emoji: '🦚', category: 'jayanti', masa: 'Shravana', paksha: 'krishna', tithi: 8, observance: 'nishita', deity: 'Krishna', description: 'Birth of Lord Krishna at midnight (nishita).', significance: 'Triumph of divine love and dharma over evil.' },
  // Bhadrapada
  { id: 'hartalika-teej', name: 'Hartalika Teej', emoji: '🌸', category: 'vrat', masa: 'Bhadrapada', paksha: 'shukla', tithi: 3, observance: 'sunrise', deity: 'Parvati', description: 'A nirjala (waterless) fast by women on the eve of Ganesh Chaturthi.', significance: 'Devotion of Parvati to attain Lord Shiva.' },
  { id: 'ganesh-chaturthi', name: 'Ganesh Chaturthi', emoji: '🐘', category: 'major', masa: 'Bhadrapada', paksha: 'shukla', tithi: 4, observance: 'madhyahna', deity: 'Ganesha', description: 'Birth of Lord Ganesha, observed during the midday (madhyahna).', significance: 'New beginnings, wisdom and prosperity.' },
  { id: 'mahalaya', name: 'Mahalaya Amavasya', emoji: '🪷', category: 'major', masa: 'Bhadrapada', paksha: 'krishna', tithi: 15, observance: 'sunrise', deity: 'Pitris', description: 'The final day of Pitru Paksha, honouring ancestors.', significance: 'Tarpan and shraddha for departed souls; eve of Navaratri.' },
  // Ashwina (Navaratri shukla, then Dhanteras/Diwali in krishna)
  { id: 'navaratri', name: 'Navaratri Begins', emoji: '🪔', category: 'major', masa: 'Ashwina', paksha: 'shukla', tithi: 1, observance: 'sunrise', deity: 'Durga', description: 'Nine nights of worship of Goddess Durga.', significance: 'The divine feminine and victory of good over evil.' },
  { id: 'durga-ashtami', name: 'Durga Ashtami', emoji: '⚔️', category: 'major', masa: 'Ashwina', paksha: 'shukla', tithi: 8, observance: 'sunrise', deity: 'Durga', description: 'Maha Ashtami, the most powerful day of Navaratri.', significance: 'Worship of Goddess Mahagauri.' },
  { id: 'dussehra', name: 'Dussehra / Vijayadashami', emoji: '🏹', category: 'major', masa: 'Ashwina', paksha: 'shukla', tithi: 10, observance: 'aparahna', deity: 'Rama / Durga', description: 'Victory of Rama over Ravana and Durga over Mahishasura, observed in the afternoon (aparahna).', significance: 'The triumph of good over evil.' },
  { id: 'sharad-purnima', name: 'Sharad Purnima', emoji: '🌕', category: 'major', masa: 'Ashwina', paksha: 'shukla', tithi: 15, observance: 'sunrise', deity: 'Lakshmi', description: 'The moon shines brightest; kheer is left under moonlight.', significance: 'Nectar of the moon, beauty and abundance.' },
  { id: 'karva-chauth', name: 'Karva Chauth', emoji: '🌙', category: 'vrat', masa: 'Ashwina', paksha: 'krishna', tithi: 4, observance: 'moonrise', description: 'Married women fast until moonrise for their husbands.', significance: 'Love, devotion and longevity.' },
  { id: 'dhanteras', name: 'Dhanteras', emoji: '🪔', category: 'major', masa: 'Ashwina', paksha: 'krishna', tithi: 13, observance: 'pradosh', deity: 'Dhanvantari & Lakshmi', description: 'First day of Diwali; buying metals is auspicious.', significance: 'Health, wealth and prosperity.' },
  { id: 'diwali', name: 'Diwali / Lakshmi Puja', emoji: '🪔', category: 'major', masa: 'Ashwina', paksha: 'krishna', tithi: 15, observance: 'pradosh', deity: 'Lakshmi & Ganesha', description: 'The festival of lights; Lakshmi Puja during pradosh on Amavasya.', significance: 'Light over darkness, knowledge over ignorance.' },
  // Kartika (shukla, just after Diwali)
  { id: 'govardhan', name: 'Govardhan Puja', emoji: '⛰️', category: 'major', masa: 'Kartika', paksha: 'shukla', tithi: 1, observance: 'sunrise', deity: 'Krishna', description: 'Worship of Govardhan hill lifted by Krishna.', significance: 'Gratitude to nature and divine protection.' },
  { id: 'bhai-dooj', name: 'Bhai Dooj', emoji: '🫶', category: 'major', masa: 'Kartika', paksha: 'shukla', tithi: 2, observance: 'aparahna', prefer: 'last', description: 'Sisters pray for their brothers’ long life (Yama Dwitiya, aparahna).', significance: 'The bond between siblings.' },
  { id: 'chhath', name: 'Chhath Puja', emoji: '🌅', category: 'major', masa: 'Kartika', paksha: 'shukla', tithi: 6, observance: 'sunrise', deity: 'Surya', description: 'Worship of the Sun God on river banks.', significance: 'Gratitude to the sun for sustaining life.' },
  { id: 'tulsi-vivah', name: 'Tulsi Vivah', emoji: '🌿', category: 'major', masa: 'Kartika', paksha: 'shukla', tithi: 12, observance: 'sunrise', kshayaNext: true, deity: 'Vishnu & Tulsi', description: 'Ceremonial marriage of Tulsi to Lord Vishnu, the day after Dev Uthani.', significance: 'Marks the start of the wedding season.' },
  { id: 'kartik-purnima', name: 'Kartik Purnima / Dev Diwali', emoji: '✨', category: 'major', masa: 'Kartika', paksha: 'shukla', tithi: 15, observance: 'sunrise', deity: 'Vishnu & Shiva', description: 'The Diwali of the gods, celebrated in Varanasi.', significance: 'Highly sacred for holy dips and lamp offerings.' },
  // Margashirsha
  { id: 'gita-jayanti', name: 'Gita Jayanti', emoji: '📖', category: 'jayanti', masa: 'Margashirsha', paksha: 'shukla', tithi: 11, observance: 'sunrise', deity: 'Krishna', description: 'The day the Bhagavad Gita was revealed to Arjuna.', significance: 'The eternal wisdom of dharma and yoga.' },
  // Magha
  { id: 'vasant-panchami', name: 'Vasant Panchami', emoji: '📚', category: 'major', masa: 'Magha', paksha: 'shukla', tithi: 5, observance: 'sunrise', deity: 'Saraswati', description: 'Worship of Goddess Saraswati; arrival of spring.', significance: 'Knowledge, music and the arts.' },
  { id: 'maha-shivaratri', name: 'Maha Shivaratri', emoji: '🔱', category: 'major', masa: 'Magha', paksha: 'krishna', tithi: 14, observance: 'nishita', deity: 'Shiva', description: 'The great night of Lord Shiva, observed at midnight (nishita).', significance: 'Overcoming darkness and ignorance through devotion.' },
  // Phalguna
  { id: 'holika', name: 'Holika Dahan', emoji: '🔥', category: 'major', masa: 'Phalguna', paksha: 'shukla', tithi: 15, observance: 'pradosh', deity: 'Vishnu (Narasimha)', description: 'Bonfire at dusk before Holi celebrating the death of Holika.', significance: 'Burning away of evil and negativity.' },

  // --- Monthly vrats (any month) ---
  { id: 'ekadashi', name: 'Ekadashi', emoji: '🌘', category: 'vrat', masa: '', paksha: 'both', tithi: 11, observance: 'sunrise', deity: 'Vishnu', description: 'A fasting day devoted to Lord Vishnu, observed twice a month.', significance: 'Purification of body and mind.' },
  { id: 'pradosh', name: 'Pradosh Vrat', emoji: '🕯️', category: 'vrat', masa: '', paksha: 'both', tithi: 13, observance: 'pradosh', deity: 'Shiva', description: 'Twilight fast dedicated to Lord Shiva.', significance: 'Removal of sins and fulfilment of wishes.' },
  { id: 'sankashti', name: 'Sankashti Chaturthi', emoji: '🐘', category: 'vrat', masa: '', paksha: 'krishna', tithi: 4, observance: 'moonrise', deity: 'Ganesha', description: 'Monthly fast to Ganesha, broken after moonrise.', significance: 'Removal of obstacles and troubles.' },
  { id: 'masik-shivaratri', name: 'Masik Shivaratri', emoji: '🔱', category: 'vrat', masa: '', paksha: 'krishna', tithi: 14, observance: 'nishita', deity: 'Shiva', description: 'Monthly night of Shiva worship.', significance: 'Devotion and inner awakening.' },
];

// --- Solar (fixed Gregorian) festivals --------------------------------------
const SOLAR_RULES: SolarRule[] = [
  { id: 'makar-sankranti', name: 'Makar Sankranti / Pongal', emoji: '🪁', category: 'solar', month: 0, day: 14, deity: 'Surya', description: 'The sun enters Capricorn; harvest festival across India.', significance: 'Longer days, harvest and the journey towards light.' },
];

function stripRule(r: LunarRule | SolarRule): Festival {
  const { id, name, emoji, category, deity, description, significance } = r;
  return { id, name, emoji, category, deity, description, significance };
}

/** Static metadata for a festival id (name, emoji, deity, description…). */
export function getFestivalMeta(id: string): Festival | undefined {
  const r = LUNAR_RULES.find((x) => x.id === id) ?? SOLAR_RULES.find((x) => x.id === id);
  return r ? stripRule(r) : undefined;
}

/** The next upcoming date for a festival id within `days` (else undefined). */
export function nextOccurrence(id: string, lat: number, lng: number, days = 400): Date | undefined {
  const start = new Date();
  const end = new Date(start.getTime() + days * 86400000);
  return getFestivals(start, end, lat, lng).find((o) => o.id === id)?.date;
}

function pakshaMatches(rule: Paksha, isShukla: boolean): boolean {
  return rule === 'both' || (rule === 'shukla') === isShukla;
}

type Candidate = { rule: LunarRule; date: Date; strong: boolean; override?: Festival };

/** Festivals whose name depends on the lunar month (e.g. each Ekadashi). */
function dynamicFestival(rule: LunarRule, masa: string, isShukla: boolean): Festival | undefined {
  if (rule.id === 'ekadashi') {
    const ek = getEkadashiInfo(masa, isShukla);
    return { ...stripRule(rule), name: `${ek.name} Ekadashi`, significance: ek.significance };
  }
  return undefined;
}

/**
 * Scan a date range and return all festival/vrat occurrences, sorted by date.
 *
 * For each day we collect candidates: a "strong" match (the target tithi is
 * present at the festival's observance moment) and/or a "weak" udaya fallback
 * (the target tithi is the sunrise tithi). Per festival, occurrences are then
 * clustered and resolved — preferring the strong match, falling back to the
 * udaya day when the tithi is skipped over the observance moment (e.g. a short
 * Ashtami that misses midnight, as for Janmashtami).
 */
export function getFestivals(start: Date, end: Date, lat: number, lng: number): FestivalOccurrence[] {
  const candidates: Candidate[] = [];
  const solar: FestivalOccurrence[] = [];
  let cur = startOfDay(start);
  const last = startOfDay(end);

  while (cur <= last) {
    const moments = getObservanceMoments(cur, lat, lng);
    const atSunrise = lunarAt(moments.sunrise);

    for (const r of LUNAR_RULES) {
      const masaOk = !r.masa || r.masa === atSunrise.masa;
      const udaya = atSunrise.tithiNum === r.tithi && pakshaMatches(r.paksha, atSunrise.isShukla) && masaOk;

      if (r.observance === 'sunrise') {
        if (udaya) {
          candidates.push({ rule: r, date: new Date(cur), strong: true, override: dynamicFestival(r, atSunrise.masa, atSunrise.isShukla) });
        } else if (
          // Kshaya tithi: the target is skipped at every sunrise (e.g. an
          // Ekadashi that begins after sunrise and ends before the next).
          // Detect it on the preceding (tithi-1) day and observe it there.
          atSunrise.tithiNum === r.tithi - 1 &&
          pakshaMatches(r.paksha, atSunrise.isShukla) &&
          masaOk
        ) {
          const next = getTithiAtSunrise(addDays(cur, 1), lat, lng);
          if (next.tithiNum === r.tithi + 1 && next.isShukla === atSunrise.isShukla) {
            const obsDate = r.kshayaNext ? addDays(cur, 1) : new Date(cur);
            candidates.push({ rule: r, date: obsDate, strong: false, override: dynamicFestival(r, atSunrise.masa, atSunrise.isShukla) });
          }
        }
        continue;
      }

      // Strong match at the observance moment (gated to plausible days).
      if (masaOk) {
        const d = (r.tithi - atSunrise.tithiNum + 15) % 15;
        if (d === 0 || d === 1) {
          const info = lunarAt(moments[r.observance]);
          if (info.tithiNum === r.tithi && pakshaMatches(r.paksha, info.isShukla) && (!r.masa || r.masa === info.masa)) {
            candidates.push({ rule: r, date: new Date(cur), strong: true });
          }
        }
      }
      // Weak udaya fallback (used only if no strong match in the cluster).
      if (udaya) candidates.push({ rule: r, date: new Date(cur), strong: false });
    }

    for (const r of SOLAR_RULES) {
      if (cur.getMonth() === r.month && cur.getDate() === r.day) {
        solar.push({ ...stripRule(r), date: new Date(cur) });
      }
    }

    cur = addDays(cur, 1);
  }

  // Resolve candidates per festival id: cluster nearby dates (one occurrence),
  // then pick the earliest strong match, else the earliest udaya fallback.
  const byId = new Map<string, Candidate[]>();
  for (const c of candidates) {
    const arr = byId.get(c.rule.id) ?? [];
    arr.push(c);
    byId.set(c.rule.id, arr);
  }

  let resolved: FestivalOccurrence[] = [];
  for (const list of byId.values()) {
    list.sort((a, b) => a.date.getTime() - b.date.getTime());
    let cluster: Candidate[] = [];
    const flush = () => {
      if (!cluster.length) return;
      const pool = cluster.filter((c) => c.strong);
      const candidates = pool.length ? pool : cluster;
      const pick = cluster[0].rule.prefer === 'last' ? candidates[candidates.length - 1] : candidates[0];
      resolved.push({ ...(pick.override ?? stripRule(pick.rule)), date: pick.date });
      cluster = [];
    };
    for (const c of list) {
      if (cluster.length && c.date.getTime() - cluster[cluster.length - 1].date.getTime() > 10 * 86400000) flush();
      cluster.push(c);
    }
    flush();
  }

  resolved = resolved.concat(solar).sort((a, b) => a.date.getTime() - b.date.getTime());

  // Drop generic vrats that coincide with a named festival the same day
  // (e.g. Masik Shivaratri on Maha Shivaratri). Ekadashi is always kept — its
  // name is meaningful even when it shares a day with another festival.
  const namedDays = resolved.filter((o) => o.category !== 'vrat').map((o) => o.date);
  return resolved.filter(
    (o) => o.category !== 'vrat' || o.id === 'ekadashi' || !namedDays.some((nd) => isSameDay(nd, o.date)),
  );
}
