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
import { amantaMasa } from './astro';
import { SANKRANTI_INFO } from './panchang-data';
import { getEkadashiInfo } from './ekadashi';
import { addDays, startOfDay } from './format';
import { getPanchang, getSankrantis, getObservanceMoments, lunarAt, Observance } from './panchang';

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

// --- Lunar festivals & vrats (amanta month names) ---------------------------
const LUNAR_RULES: LunarRule[] = [
  // Chaitra
  { id: 'ugadi', name: 'Ugadi / Gudi Padwa', emoji: '🌱', category: 'major', masa: 'Chaitra', paksha: 'shukla', tithi: 1, observance: 'sunrise', deity: 'Brahma', description: 'Hindu lunar New Year marking the start of Chaitra.', significance: 'New beginnings, prosperity and the creation of the universe.' },
  { id: 'ramnavami', name: 'Ram Navami', emoji: '🏹', category: 'jayanti', masa: 'Chaitra', paksha: 'shukla', tithi: 9, observance: 'madhyahna', deity: 'Rama', description: 'Birth of Lord Rama at midday, the seventh avatar of Vishnu.', significance: 'Celebrates dharma, virtue and the ideal king.' },
  { id: 'hanuman-jayanti', name: 'Hanuman Jayanti', emoji: '🐒', category: 'jayanti', masa: 'Chaitra', paksha: 'shukla', tithi: 15, observance: 'sunrise', deity: 'Hanuman', description: 'Birth of Lord Hanuman on Chaitra Purnima.', significance: 'Strength, devotion and selfless service.' },
  // Vaishakha
  { id: 'akshaya-tritiya', name: 'Akshaya Tritiya', emoji: '🪙', category: 'major', masa: 'Vaishakha', paksha: 'shukla', tithi: 3, observance: 'madhyahna', deity: 'Vishnu & Lakshmi', description: 'A highly auspicious day for new ventures and buying gold.', significance: 'Everything begun today is believed to grow and never diminish.' },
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
  { id: 'sharad-purnima', name: 'Sharad Purnima', emoji: '🌕', category: 'major', masa: 'Ashwina', paksha: 'shukla', tithi: 15, observance: 'nishita', deity: 'Lakshmi', description: 'The moon shines brightest; kheer is left under moonlight.', significance: 'Nectar of the moon, beauty and abundance.' },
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

  {"id": "chaitra-navaratri", "name": "Chaitra Navaratri Begins", "emoji": "🪔", "category": "major", "masa": "Chaitra", "paksha": "shukla", "tithi": 1, "observance": "sunrise", "deity": "Durga", "description": "Chaitra Navaratri Begins: an observance dedicated to Durga. Regional practices may differ."},
  {"id": "gangaur", "name": "Gangaur / Gauri Tritiya", "emoji": "🪔", "category": "regional", "masa": "Chaitra", "paksha": "shukla", "tithi": 3, "observance": "sunrise", "deity": "Parvati", "description": "Gangaur / Gauri Tritiya: an observance dedicated to Parvati. Regional practices may differ."},
  {"id": "yamuna-chhath", "name": "Yamuna Chhath", "emoji": "🪔", "category": "major", "masa": "Chaitra", "paksha": "shukla", "tithi": 6, "observance": "sunrise", "deity": "Yamuna", "description": "Yamuna Chhath: an observance dedicated to Yamuna. Regional practices may differ."},
  {"id": "parashurama-jayanti", "name": "Parashurama Jayanti", "emoji": "🪔", "category": "jayanti", "masa": "Vaishakha", "paksha": "shukla", "tithi": 3, "observance": "pradosh", "deity": "Parashurama", "description": "Parashurama Jayanti: an observance dedicated to Parashurama. Regional practices may differ."},
  {"id": "ganga-saptami", "name": "Ganga Saptami", "emoji": "🪔", "category": "major", "masa": "Vaishakha", "paksha": "shukla", "tithi": 7, "observance": "madhyahna", "deity": "Ganga", "description": "Ganga Saptami: an observance dedicated to Ganga. Regional practices may differ."},
  {"id": "sita-navami", "name": "Sita Navami", "emoji": "🪔", "category": "jayanti", "masa": "Vaishakha", "paksha": "shukla", "tithi": 9, "observance": "madhyahna", "deity": "Sita", "description": "Sita Navami: an observance dedicated to Sita. Regional practices may differ."},
  {"id": "narasimha-jayanti", "name": "Narasimha Jayanti", "emoji": "🪔", "category": "jayanti", "masa": "Vaishakha", "paksha": "shukla", "tithi": 14, "observance": "pradosh", "deity": "Narasimha", "description": "Narasimha Jayanti: an observance dedicated to Narasimha. Regional practices may differ."},
  {"id": "narada-jayanti", "name": "Narada Jayanti", "emoji": "🪔", "category": "jayanti", "masa": "Vaishakha", "paksha": "krishna", "tithi": 1, "observance": "sunrise", "deity": "Narada", "description": "Narada Jayanti: an observance dedicated to Narada. Regional practices may differ."},
  {"id": "vat-savitri", "name": "Vat Savitri Vrat", "emoji": "🪔", "category": "vrat", "masa": "Vaishakha", "paksha": "krishna", "tithi": 15, "observance": "sunrise", "deity": "Savitri", "description": "Vat Savitri Vrat: an observance dedicated to Savitri. Regional practices may differ."},
  {"id": "shani-jayanti", "name": "Shani Jayanti", "emoji": "🪔", "category": "jayanti", "masa": "Vaishakha", "paksha": "krishna", "tithi": 15, "observance": "sunrise", "deity": "Shani", "description": "Shani Jayanti: an observance dedicated to Shani. Regional practices may differ."},
  {"id": "vat-purnima", "name": "Vat Purnima Vrat", "emoji": "🪔", "category": "vrat", "masa": "Jyeshtha", "paksha": "shukla", "tithi": 15, "observance": "sunrise", "deity": "Savitri", "description": "Vat Purnima Vrat: an observance dedicated to Savitri. Regional practices may differ."},
  {"id": "kajari-teej", "name": "Kajari Teej", "emoji": "🪔", "category": "vrat", "masa": "Shravana", "paksha": "krishna", "tithi": 3, "observance": "sunrise", "deity": "Parvati", "description": "Kajari Teej: an observance dedicated to Parvati. Regional practices may differ."},
  {"id": "rishi-panchami", "name": "Rishi Panchami", "emoji": "🪔", "category": "vrat", "masa": "Bhadrapada", "paksha": "shukla", "tithi": 5, "observance": "sunrise", "deity": "Saptarishi", "description": "Rishi Panchami: an observance dedicated to Saptarishi. Regional practices may differ."},
  {"id": "radhashtami", "name": "Radha Ashtami", "emoji": "🪔", "category": "jayanti", "masa": "Bhadrapada", "paksha": "shukla", "tithi": 8, "observance": "madhyahna", "deity": "Radha", "description": "Radha Ashtami: an observance dedicated to Radha. Regional practices may differ."},
  {"id": "vamana-jayanti", "name": "Vamana Jayanti", "emoji": "🪔", "category": "jayanti", "masa": "Bhadrapada", "paksha": "shukla", "tithi": 12, "observance": "madhyahna", "deity": "Vamana", "description": "Vamana Jayanti: an observance dedicated to Vamana. Regional practices may differ."},
  {"id": "anant-chaturdashi", "name": "Anant Chaturdashi / Ganesh Visarjan", "emoji": "🪔", "category": "major", "masa": "Bhadrapada", "paksha": "shukla", "tithi": 14, "observance": "sunrise", "deity": "Vishnu", "description": "Anant Chaturdashi / Ganesh Visarjan: an observance dedicated to Vishnu. Regional practices may differ."},
  {"id": "pitru-paksha", "name": "Pitru Paksha Begins", "emoji": "🪔", "category": "major", "masa": "Bhadrapada", "paksha": "krishna", "tithi": 1, "observance": "aparahna", "deity": "Pitris", "description": "Pitru Paksha Begins: an observance dedicated to Pitris. Regional practices may differ."},
  {"id": "maha-navami", "name": "Maha Navami", "emoji": "🪔", "category": "major", "masa": "Ashwina", "paksha": "shukla", "tithi": 9, "observance": "madhyahna", "deity": "Durga", "description": "Maha Navami: an observance dedicated to Durga. Regional practices may differ."},
  {"id": "ahoi-ashtami", "name": "Ahoi Ashtami", "emoji": "🪔", "category": "vrat", "masa": "Ashwina", "paksha": "krishna", "tithi": 8, "observance": "pradosh", "deity": "Ahoi Mata", "description": "Ahoi Ashtami: an observance dedicated to Ahoi Mata. Regional practices may differ."},
  {"id": "naraka-chaturdashi", "name": "Naraka Chaturdashi / Kali Chaudas", "emoji": "🪔", "category": "major", "masa": "Ashwina", "paksha": "krishna", "tithi": 14, "observance": "sunrise", "deity": "Krishna", "description": "Naraka Chaturdashi / Kali Chaudas: an observance dedicated to Krishna. Regional practices may differ."},
  {"id": "labh-panchami", "name": "Labh Panchami", "emoji": "🪔", "category": "regional", "masa": "Kartika", "paksha": "shukla", "tithi": 5, "observance": "sunrise", "deity": "Ganesha", "description": "Labh Panchami: an observance dedicated to Ganesha. Regional practices may differ."},
  {"id": "gopashtami", "name": "Gopashtami", "emoji": "🪔", "category": "major", "masa": "Kartika", "paksha": "shukla", "tithi": 8, "observance": "sunrise", "deity": "Krishna", "description": "Gopashtami: an observance dedicated to Krishna. Regional practices may differ."},
  {"id": "akshaya-navami", "name": "Akshaya Navami / Amla Navami", "emoji": "🪔", "category": "major", "masa": "Kartika", "paksha": "shukla", "tithi": 9, "observance": "sunrise", "deity": "Vishnu", "description": "Akshaya Navami / Amla Navami: an observance dedicated to Vishnu. Regional practices may differ."},
  {"id": "dattatreya-jayanti", "name": "Dattatreya Jayanti", "emoji": "🪔", "category": "jayanti", "masa": "Margashirsha", "paksha": "shukla", "tithi": 15, "observance": "pradosh", "deity": "Dattatreya", "description": "Dattatreya Jayanti: an observance dedicated to Dattatreya. Regional practices may differ."},
  {"id": "sakat-chauth", "name": "Sakat Chauth", "emoji": "🪔", "category": "vrat", "masa": "Pausha", "paksha": "krishna", "tithi": 4, "observance": "moonrise", "deity": "Ganesha", "description": "Sakat Chauth: an observance dedicated to Ganesha. Regional practices may differ."},
  {"id": "mauni-amavasya", "name": "Mauni Amavasya", "emoji": "🪔", "category": "vrat", "masa": "Pausha", "paksha": "krishna", "tithi": 15, "observance": "sunrise", "deity": "Vishnu", "description": "Mauni Amavasya: an observance dedicated to Vishnu. Regional practices may differ."},
  {"id": "ratha-saptami", "name": "Ratha Saptami", "emoji": "🪔", "category": "major", "masa": "Magha", "paksha": "shukla", "tithi": 7, "observance": "sunrise", "deity": "Surya", "description": "Ratha Saptami: an observance dedicated to Surya. Regional practices may differ."},
  {"id": "bhishma-ashtami", "name": "Bhishma Ashtami", "emoji": "🪔", "category": "major", "masa": "Magha", "paksha": "shukla", "tithi": 8, "observance": "sunrise", "deity": "Bhishma", "description": "Bhishma Ashtami: an observance dedicated to Bhishma. Regional practices may differ."},
  {"id": "sheetala-ashtami", "name": "Sheetala Ashtami / Basoda", "emoji": "🪔", "category": "vrat", "masa": "Phalguna", "paksha": "krishna", "tithi": 8, "observance": "sunrise", "deity": "Sheetala", "description": "Sheetala Ashtami / Basoda: an observance dedicated to Sheetala. Regional practices may differ."},
  {"id": "vinayaka-chaturthi", "name": "Vinayaka Chaturthi", "emoji": "🪔", "category": "vrat", "masa": "", "paksha": "shukla", "tithi": 4, "observance": "madhyahna", "deity": "Ganesha", "description": "Vinayaka Chaturthi: an observance dedicated to Ganesha. Regional practices may differ."},
  {"id": "skanda-sashti", "name": "Skanda Sashti", "emoji": "🪔", "category": "vrat", "masa": "", "paksha": "shukla", "tithi": 6, "observance": "sunrise", "deity": "Skanda", "description": "Skanda Sashti: an observance dedicated to Skanda. Regional practices may differ."},
  {"id": "masik-durgashtami", "name": "Masik Durgashtami", "emoji": "🪔", "category": "vrat", "masa": "", "paksha": "shukla", "tithi": 8, "observance": "sunrise", "deity": "Durga", "description": "Masik Durgashtami: an observance dedicated to Durga. Regional practices may differ."},
  {"id": "kalashtami", "name": "Kalashtami", "emoji": "🪔", "category": "vrat", "masa": "", "paksha": "krishna", "tithi": 8, "observance": "nishita", "deity": "Bhairava", "description": "Kalashtami: an observance dedicated to Bhairava. Regional practices may differ."},
  {"id": "purnima", "name": "Purnima", "emoji": "🪔", "category": "vrat", "masa": "", "paksha": "shukla", "tithi": 15, "observance": "sunrise", "deity": "Vishnu", "description": "Purnima: an observance dedicated to Vishnu. Regional practices may differ."},
  {"id": "amavasya", "name": "Amavasya", "emoji": "🪔", "category": "vrat", "masa": "", "paksha": "krishna", "tithi": 15, "observance": "sunrise", "deity": "Pitris", "description": "Amavasya: an observance dedicated to Pitris. Regional practices may differ."},

  {"id": "nag-pancham-gujarati", "name": "Nag Pancham (Gujarati)", "emoji": "🪔", "category": "regional", "masa": "Shravana", "paksha": "krishna", "tithi": 5, "observance": "sunrise", "deity": "Nagas", "description": "Nag Pancham (Gujarati), observed in the krishna fortnight of Shravana (amanta)."},
  {"id": "shitala-satam", "name": "Shitala Satam (Gujarati)", "emoji": "🪔", "category": "regional", "masa": "Shravana", "paksha": "krishna", "tithi": 7, "observance": "sunrise", "deity": "Sheetala", "description": "Shitala Satam (Gujarati), observed in the krishna fortnight of Shravana (amanta)."},
  {"id": "bol-choth", "name": "Bol Choth (Gujarati)", "emoji": "🪔", "category": "regional", "masa": "Shravana", "paksha": "krishna", "tithi": 4, "observance": "sunrise", "deity": "Krishna", "description": "Bol Choth (Gujarati), observed in the krishna fortnight of Shravana (amanta)."},
  {"id": "gujarati-new-year", "name": "Bestu Varas / Gujarati New Year", "emoji": "🪔", "category": "regional", "masa": "Kartika", "paksha": "shukla", "tithi": 1, "observance": "sunrise", "deity": "Vishnu", "description": "Bestu Varas / Gujarati New Year, observed in the shukla fortnight of Kartika (amanta)."},
  {"id": "ganesh-jayanti", "name": "Magha Ganesh Jayanti", "emoji": "🪔", "category": "jayanti", "masa": "Magha", "paksha": "shukla", "tithi": 4, "observance": "madhyahna", "deity": "Ganesha", "description": "Magha Ganesh Jayanti, observed in the shukla fortnight of Magha (amanta)."},
  {"id": "holashtak", "name": "Holashtak Begins", "emoji": "🪔", "category": "regional", "masa": "Phalguna", "paksha": "shukla", "tithi": 8, "observance": "sunrise", "deity": "Krishna", "description": "Holashtak Begins, observed in the shukla fortnight of Phalguna (amanta)."},
  {"id": "ranga-panchami", "name": "Ranga Panchami", "emoji": "🪔", "category": "regional", "masa": "Phalguna", "paksha": "krishna", "tithi": 5, "observance": "sunrise", "deity": "Krishna", "description": "Ranga Panchami, observed in the krishna fortnight of Phalguna (amanta)."},
  {"id": "sheetala-saptami", "name": "Sheetala Saptami", "emoji": "🪔", "category": "vrat", "masa": "Phalguna", "paksha": "krishna", "tithi": 7, "observance": "sunrise", "deity": "Sheetala", "description": "Sheetala Saptami, observed in the krishna fortnight of Phalguna (amanta)."},

  // Navadurga worship follows the tithi; a repeated/skipped tithi need not
  // correspond to a simple civil-day offset from Ghatasthapana.
  ...(['Chaitra', 'Ashwina'] as const).flatMap(masa =>
    ['Shailaputri', 'Brahmacharini', 'Chandraghanta', 'Kushmanda', 'Skandamata', 'Katyayani', 'Kalaratri', 'Mahagauri', 'Siddhidatri']
      .map((deity, index): LunarRule => ({
        id: `${masa.toLowerCase()}-navadurga-${index + 1}`,
        name: `${masa === 'Chaitra' ? 'Chaitra' : 'Sharad'} Navaratri · ${deity} Puja`,
        emoji: '🪷', category: 'regional', masa, paksha: 'shukla',
        tithi: index + 1, observance: 'sunrise', deity,
        description: `Navadurga worship of Goddess ${deity} on Shukla tithi ${index + 1}.`,
      }))),

  // --- Monthly vrats (any month) ---
  { id: 'ekadashi', name: 'Ekadashi', emoji: '🌘', category: 'vrat', masa: '', paksha: 'both', tithi: 11, observance: 'sunrise', deity: 'Vishnu', description: 'A fasting day devoted to Lord Vishnu, observed twice a month.', significance: 'Purification of body and mind.' },
  { id: 'pradosh', name: 'Pradosh Vrat', emoji: '🕯️', category: 'vrat', masa: '', paksha: 'both', tithi: 13, observance: 'pradosh', deity: 'Shiva', description: 'Twilight fast dedicated to Lord Shiva.', significance: 'Removal of sins and fulfilment of wishes.' },
  { id: 'sankashti', name: 'Sankashti Chaturthi', emoji: '🐘', category: 'vrat', masa: '', paksha: 'krishna', tithi: 4, observance: 'moonrise', deity: 'Ganesha', description: 'Monthly fast to Ganesha, broken after moonrise.', significance: 'Removal of obstacles and troubles.' },
  { id: 'masik-shivaratri', name: 'Masik Shivaratri', emoji: '🔱', category: 'vrat', masa: '', paksha: 'krishna', tithi: 14, observance: 'nishita', deity: 'Shiva', description: 'Monthly night of Shiva worship.', significance: 'Devotion and inner awakening.' },
];

function stripRule(r: LunarRule): Festival {
  const { id, name, emoji, category, deity, description, significance } = r;
  return { id, name, emoji, category, deity, description, significance };
}

const RANDHAN: Festival = { id: 'randhan-chhath', name: 'Randhan Chhath (Gujarati)', emoji: '🪔', category: 'regional', description: 'Food preparation day before Shitala Satam.' };
const HOLI: Festival = { id: 'holi', name: 'Holi / Dhulandi', emoji: '🎨', category: 'major', description: 'Festival of colours, following Holika Dahan.' };
function sankrantiMeta(name: string): Festival {
  return { id: name.toLowerCase().replace(/\s+/g, '-'), name: name === 'Makar Sankranti' ? 'Makar Sankranti / Pongal' : name, emoji: '☀️', category: 'solar', deity: 'Surya', description: 'Solar ingress into a new sidereal zodiac sign.' };
}

/** Static metadata for a festival id (name, emoji, deity, description…). */
export function getFestivalMeta(id: string): Festival | undefined {
  if (id === 'holi') return HOLI;
  if (id === RANDHAN.id) return RANDHAN;
  const solar = SANKRANTI_INFO.map(info => sankrantiMeta(info.name)).find(info => info.id === id);
  if (solar) return solar;
  const r = LUNAR_RULES.find((x) => x.id === id);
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

/** Ganga Dussehra is observed in Adhik Jyeshtha when that month repeats. */
function monthMatches(rule: LunarRule, info: ReturnType<typeof lunarAt>, instant: Date): boolean {
  if (!rule.masa) return true;
  if (rule.id !== 'ganga-dussehra') return rule.masa === info.masa;
  if (info.masa === 'Adhik Jyeshtha') return true;
  if (info.masa !== 'Jyeshtha') return false;
  const month = amantaMasa(instant);
  const previous = amantaMasa(new Date(month.start.getTime() - 86400000));
  return !(previous.adhik && previous.masa === 'Jyeshtha');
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
const rangeCache = new Map<string, FestivalOccurrence[]>();
function rangeKey(start: Date, end: Date, lat: number, lng: number) {
  return `${startOfDay(start).getTime()}|${startOfDay(end).getTime()}|${lat}|${lng}`;
}
export function cachedFestivals(start: Date, end: Date, lat: number, lng: number) {
  return rangeCache.get(rangeKey(start, end, lat, lng));
}
function remember(key: string, result: FestivalOccurrence[]) {
  rangeCache.set(key, result);
  if (rangeCache.size > 48) rangeCache.delete(rangeCache.keys().next().value!);
  return result;
}

export function getFestivals(start: Date, end: Date, lat: number, lng: number): FestivalOccurrence[] {
  const cached = cachedFestivals(start, end, lat, lng);
  if (cached) return cached;
  const scan = scanFestivals(start, end, lat, lng);
  let step = scan.next();
  while (!step.done) step = scan.next();
  return remember(rangeKey(start, end, lat, lng), step.value);
}

/** Yield between civil days so a cold scan cannot block navigation or touches. */
export async function getFestivalsAsync(start: Date, end: Date, lat: number, lng: number, signal?: AbortSignal) {
  const cached = cachedFestivals(start, end, lat, lng);
  if (cached) return cached;
  const scan = scanFestivals(start, end, lat, lng);
  while (true) {
    await new Promise<void>(resolve => setTimeout(resolve, 0));
    if (signal?.aborted) return undefined;
    const deadline = Date.now() + 5;
    do {
      const step = scan.next();
      if (step.done) return remember(rangeKey(start, end, lat, lng), step.value);
    } while (Date.now() < deadline);
  }
}

const dayCandidates = new Map<string, Candidate[]>();
function* scanFestivals(start: Date, end: Date, lat: number, lng: number): Generator<void, FestivalOccurrence[]> {
  const candidates: Candidate[] = [];
  const first = startOfDay(start);
  const rangeEnd = startOfDay(end);
  if (first > rangeEnd) return [];
  // Resolve across boundaries before filtering: a one-day query must agree
  // with a month/year query even for repeated or skipped tithis.
  let cur = addDays(first, -3);
  const last = addDays(rangeEnd, 3);

  while (cur <= last) {
    const key = `${cur.getTime()}|${lat}|${lng}`;
    const cached = dayCandidates.get(key);
    if (cached) {
      candidates.push(...cached);
      cur = addDays(cur, 1);
      yield;
      continue;
    }
    const offset = candidates.length;
    const moments = getObservanceMoments(cur, lat, lng);
    const atSunrise = lunarAt(moments.sunrise);
    const nextSunrise = getObservanceMoments(addDays(cur, 1), lat, lng).sunrise;
    const atNextSunrise = lunarAt(nextSunrise);
    const lunarMoments = new Map<Observance, ReturnType<typeof lunarAt>>();
    const index = (info: ReturnType<typeof lunarAt>) => (info.isShukla ? 0 : 15) + info.tithiNum - 1;
    const advance = (index(atNextSunrise) - index(atSunrise) + 30) % 30;

    for (const r of LUNAR_RULES) {
      const masaOk = monthMatches(r, atSunrise, moments.sunrise);
      const udaya = atSunrise.tithiNum === r.tithi && pakshaMatches(r.paksha, atSunrise.isShukla) && masaOk;

      if (r.observance === 'sunrise') {
        if (udaya) {
          candidates.push({ rule: r, date: new Date(cur), strong: true, override: dynamicFestival(r, atSunrise.masa, atSunrise.isShukla) });
        } else if (advance === 2) {
          // A skipped tithi can also be Pratipada or Amavasya across the
          // paksha/month boundary. Sample inside it to obtain its own month.
          const skippedIndex = (index(atSunrise) + 1) % 30;
          if (skippedIndex % 15 + 1 === r.tithi && pakshaMatches(r.paksha, skippedIndex < 15)) {
            let lo = moments.sunrise.getTime();
            let hi = nextSunrise.getTime();
            for (let i = 0; i < 24; i++) {
              const mid = (lo + hi) / 2;
              if (index(lunarAt(new Date(mid))) === index(atSunrise)) lo = mid;
              else hi = mid;
            }
            const begins = hi;
            lo = begins;
            hi = nextSunrise.getTime();
            for (let i = 0; i < 24; i++) {
              const mid = (lo + hi) / 2;
              if (index(lunarAt(new Date(mid))) === skippedIndex) lo = mid;
              else hi = mid;
            }
            // Stay clear of the tiny discrepancy between the tithi ephemeris
            // and the approximate new-moon/month ephemeris at the boundary.
            const info = lunarAt(new Date((begins + lo) / 2));
            if (monthMatches(r, info, new Date((begins + lo) / 2))) {
              candidates.push({ rule: r, date: r.kshayaNext ? addDays(cur, 1) : new Date(cur), strong: false,
                override: dynamicFestival(r, info.masa, info.isShukla) });
            }
          }
        }
        continue;
      }

      // Evaluate the actual moment, including month/paksha transitions and
      // short tithis. A sunrise-based gate can exclude valid evening matches.
      const moment = moments[r.observance];
      if (Number.isFinite(moment.getTime())) {
        let info = lunarMoments.get(r.observance);
        if (!info) { info = lunarAt(moment); lunarMoments.set(r.observance, info); }
        if (info.tithiNum === r.tithi && pakshaMatches(r.paksha, info.isShukla) && monthMatches(r, info, moment)) {
          // Holika: a Bhadra-free evening (or Bhadra ending before Hindu
          // midnight) outranks the sunrise fallback. No puja muhurta is
          // claimed here; Bhadra Punchha/Mukha require a dedicated solver.
          let eligible = true;
          if (r.id === 'holika') {
            const p = getPanchang(moment, lat, lng);
            eligible = p.karana.ino !== 6 || !!(p.karana.end && p.karana.end < moments.nishita);
          }
          if (eligible) candidates.push({ rule: r, date: new Date(cur), strong: true });
        }
      }
      // Weak udaya fallback (used only if no strong match in the cluster).
      if (udaya) candidates.push({ rule: r, date: new Date(cur), strong: false });
    }

    dayCandidates.set(key, candidates.slice(offset));
    if (dayCandidates.size > 1000) dayCandidates.delete(dayCandidates.keys().next().value!);
    cur = addDays(cur, 1);
    yield;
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

  resolved = resolved.sort((a, b) => a.date.getTime() - b.date.getTime());

  // Holi follows the resolved Holika Dahan observance, not a fixed date.
  for (const occurrence of [...resolved]) {
    if (occurrence.id === 'shitala-satam') resolved.push({ ...RANDHAN, date: addDays(occurrence.date, -1) });
    if (occurrence.id === 'holika') resolved.push({ ...HOLI, date: addDays(occurrence.date, 1) });
  }
  for (const event of getSankrantis(addDays(first, -1), addDays(rangeEnd, 1))) {
    resolved.push({ ...sankrantiMeta(event.name), date: startOfDay(event.date) });
  }
  // Coinciding observances are distinct: never suppress a vrat just because
  // another festival occurs on the same date.
  return resolved.filter(o => o.date >= first && o.date <= rangeEnd)
    .sort((a, b) => a.date.getTime() - b.date.getTime());
}
