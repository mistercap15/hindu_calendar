/**
 * Lightweight i18n. Flat dot-keyed string tables per language; `translate`
 * falls back to English then to the key itself, so a missing translation never
 * crashes — it just shows the English (or key). `useI18n()` binds `t` to the
 * language stored in settings. Panchang *values* (Sanskrit names) are not
 * translated — only UI chrome and labels.
 */
import { useSettings } from '../context/SettingsContext';

export type Lang = 'en' | 'hi';

export const LANGUAGES: { code: Lang; label: string; native: string }[] = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
];

type Dict = Record<string, string>;

const en: Dict = {
  // Tabs
  'tab.index': 'Today',
  'tab.calendar': 'Calendar',
  'tab.festivals': 'Festivals',
  'tab.muhurat': 'Muhurat',
  'tab.cosmos': 'Cosmos',
  'tab.more': 'More',

  // Common
  'common.paksha': 'Paksha',
  'common.maas': 'Maas',
  'common.ritu': 'Ritu',
  'common.on': 'On',
  'common.off': 'Off',
  'common.now': 'now',

  // Today
  'today.morning': 'Good morning',
  'today.afternoon': 'Good afternoon',
  'today.evening': 'Good evening',
  'today.share': 'Share today’s panchang',
  'today.sunrise': 'Sunrise',
  'today.solarNoon': 'Solar Noon',
  'today.sunset': 'Sunset',
  'today.todaysMuhurat': 'Today’s Muhurat',
  'today.allTimings': 'All timings',
  'today.panchang': 'Panchang',
  'today.fullPanchang': 'Full panchang',
  'today.tithi': 'Tithi',
  'today.nakshatra': 'Nakshatra',
  'today.yoga': 'Yoga',
  'today.karana': 'Karana',
  'today.soliLunar': 'Soli-lunar',
  'today.halfTithi': 'Half-tithi',
  'today.skyToday': 'Sky Today',
  'today.sun': 'Sun',
  'today.moonSign': 'Moon sign',
  'today.moonrise': 'Moonrise',
  'today.moonset': 'Moonset',
  'today.nextSankranti': 'NEXT SANKRANTI · SUN ENTERS',
  'today.hinduEra': 'Hindu Era',
  'today.vikramSamvat': 'Vikram Samvat',
  'today.shakaSamvat': 'Shaka Samvat',

  // More
  'more.title': 'More',
  'more.subtitle': 'Settings & reference',
  'more.location': 'Location',
  'more.changeCity': 'Change city',
  'more.useMyLocation': 'Use my location',
  'more.locationHelp': 'Sunrise, sunset and all muhurats are calculated for this location.',
  'more.notifications': 'Notifications',
  'more.dailyReminders': 'Daily reminders',
  'more.reminderSub': 'Tithi, vrat & festival alerts',
  'more.language': 'Language',
  'more.understanding': 'Understanding Panchang',
  'more.developer': 'About the Developer',
  'more.supportUpi': 'Support via UPI',

  // Calendar
  'calendar.title': 'Calendar',
  'calendar.subtitle': 'Panchang month view',
  'calendar.hinduMaas': 'Hindu Maas',
  'calendar.englishHindu': 'English + Hindu',
  'calendar.hint': 'Tap any day for the full panchang ✦',
  'calendar.festival': 'Festival',
  'calendar.ekadashi': 'Ekadashi',
  'calendar.legendHindu': 'Moon = tithi phase · S/K = Shukla/Krishna · + = vriddhi (tithi repeats)',
  'calendar.legendMixed': 'S/K = Shukla/Krishna · + = vriddhi (tithi repeats)',

  // Festivals
  'festivals.title': 'Festivals',
  'festivals.subtitle': 'Upcoming tyohaar & vrats',
  'festivals.all': 'All',
  'festivals.major': 'Festivals',
  'festivals.vrat': 'Vrats',
  'festivals.jayanti': 'Jayanti',
  'festivals.nextBig': 'NEXT BIG CELEBRATION',
  'festivals.empty': 'No events in this window.',

  // Muhurat
  'muhurat.title': 'Muhurat',
  'muhurat.subtitle': 'Auspicious timings',
  'muhurat.finderTitle': 'Find a Shubh Muhurat',
  'muhurat.finderSub': 'Best days & times for marriage, griha pravesh, vehicle…',
  'muhurat.keyWindows': 'Key Windows',
  'muhurat.auspiciousYogas': 'Auspicious Yogas',
  'muhurat.noYoga': 'No special siddhi yoga on this day.',
  'muhurat.dayChoghadiya': 'Day Choghadiya',
  'muhurat.nightChoghadiya': 'Night Choghadiya',
  'muhurat.dayHora': 'Day Hora · Planetary Hours',
  'muhurat.nightHora': 'Night Hora',
  'muhurat.today': 'Today',

  // Cosmos
  'cosmos.title': 'Cosmos',
  'cosmos.subtitle': 'Grahas & solar system',
  'cosmos.kundli': 'Kundli',
  'cosmos.dailyTransit': 'Daily Transit',

  // Day detail
  'day.panchang': 'Panchang',
  'day.festivalsVrats': 'Festivals & Vrats',
  'day.fiveLimbs': 'The Five Limbs',
  'day.sunMoon': 'Sun, Moon & Lunar Calendar',
  'day.muhurat': 'Muhurat',

  // Reminders
  'rem.title': 'Reminders',
  'rem.neverMiss': 'Never miss a tithi, vrat or festival',
  'rem.morningSection': 'MORNING PANCHANG',
  'rem.morningDigest': 'Morning digest',
  'rem.morningSub': 'Today’s tithi, nakshatra & events',
  'rem.deliveryTime': 'Delivery time',
  'rem.remindAbout': 'REMIND ME ABOUT',
  'rem.festivalsSub': 'Diwali, Holi, Navaratri, Teej & more',
  'rem.ekadashiSub': 'Both Ekadashi vrats each month',
  'rem.purnima': 'Purnima & Amavasya',
  'rem.purnimaSub': 'Full-moon and new-moon days',
  'rem.monthlyVrats': 'Pradosh & Sankashti',
  'rem.monthlyVratsSub': 'Monthly Shiva & Ganesha vrats',
  'rem.test': 'Send a test notification',

  // Shubh Muhurat finder
  'finder.title': 'Shubh Muhurat',
  'finder.days': 'days',
  'finder.bestUpcoming': 'BEST UPCOMING',
  'finder.onlyFavourable': 'Show only favourable days',
  'finder.excellent': 'Excellent',
  'finder.good': 'Good',
  'finder.fair': 'Fair',
  'finder.neutral': 'Neutral',
  'finder.avoid': 'Avoid',

  // Kundli
  'kundli.title': 'Janma Kundli',
  'kundli.corePlacements': 'Core Placements',
  'kundli.grahas': 'Grahas',
  'kundli.rashifal': 'Today’s Rashifal',
  'kundli.dasha': 'Vimshottari Dasha',
  'kundli.runningPeriod': 'RUNNING PERIOD',
  'kundli.edit': 'Edit',
  'kundli.delete': 'Delete',
  'kundli.add': 'Add',

  // Festival guide
  'fest.significance': 'Significance',
  'fest.vidhi': 'How to observe (Vidhi)',
  'fest.fasting': 'Fasting (Vrat)',
  'fest.katha': 'The story (Katha)',
  'fest.mantra': 'MANTRA',
};

const hi: Dict = {
  // Tabs
  'tab.index': 'आज',
  'tab.calendar': 'पंचांग',
  'tab.festivals': 'त्योहार',
  'tab.muhurat': 'मुहूर्त',
  'tab.cosmos': 'ग्रह',
  'tab.more': 'अधिक',

  // Common
  'common.paksha': 'पक्ष',
  'common.maas': 'मास',
  'common.ritu': 'ऋतु',
  'common.on': 'चालू',
  'common.off': 'बंद',
  'common.now': 'अभी',

  // Today
  'today.morning': 'सुप्रभात',
  'today.afternoon': 'नमस्कार',
  'today.evening': 'शुभ संध्या',
  'today.share': 'आज का पंचांग साझा करें',
  'today.sunrise': 'सूर्योदय',
  'today.solarNoon': 'मध्याह्न',
  'today.sunset': 'सूर्यास्त',
  'today.todaysMuhurat': 'आज का मुहूर्त',
  'today.allTimings': 'सभी समय',
  'today.panchang': 'पंचांग',
  'today.fullPanchang': 'पूरा पंचांग',
  'today.tithi': 'तिथि',
  'today.nakshatra': 'नक्षत्र',
  'today.yoga': 'योग',
  'today.karana': 'करण',
  'today.soliLunar': 'सूर्य-चंद्र',
  'today.halfTithi': 'अर्ध-तिथि',
  'today.skyToday': 'आज का आकाश',
  'today.sun': 'सूर्य',
  'today.moonSign': 'चंद्र राशि',
  'today.moonrise': 'चंद्रोदय',
  'today.moonset': 'चंद्रास्त',
  'today.nextSankranti': 'अगली संक्रांति · सूर्य प्रवेश',
  'today.hinduEra': 'हिंदू संवत्',
  'today.vikramSamvat': 'विक्रम संवत्',
  'today.shakaSamvat': 'शक संवत्',

  // More
  'more.title': 'अधिक',
  'more.subtitle': 'सेटिंग्स और संदर्भ',
  'more.location': 'स्थान',
  'more.changeCity': 'शहर बदलें',
  'more.useMyLocation': 'मेरा स्थान उपयोग करें',
  'more.locationHelp': 'सूर्योदय, सूर्यास्त और सभी मुहूर्त इसी स्थान के लिए गणना किए जाते हैं।',
  'more.notifications': 'सूचनाएँ',
  'more.dailyReminders': 'दैनिक अनुस्मारक',
  'more.reminderSub': 'तिथि, व्रत और त्योहार अलर्ट',
  'more.language': 'भाषा',
  'more.understanding': 'पंचांग को समझें',
  'more.developer': 'डेवलपर के बारे में',
  'more.supportUpi': 'UPI से सहयोग करें',

  // Calendar
  'calendar.title': 'पंचांग',
  'calendar.subtitle': 'मासिक पंचांग',
  'calendar.hinduMaas': 'हिंदू मास',
  'calendar.englishHindu': 'अंग्रेज़ी + हिंदू',
  'calendar.hint': 'पूरा पंचांग देखने के लिए किसी भी दिन पर टैप करें ✦',
  'calendar.festival': 'त्योहार',
  'calendar.ekadashi': 'एकादशी',
  'calendar.legendHindu': 'चंद्र = तिथि कला · S/K = शुक्ल/कृष्ण · + = वृद्धि (तिथि दोहराव)',
  'calendar.legendMixed': 'S/K = शुक्ल/कृष्ण · + = वृद्धि (तिथि दोहराव)',

  // Festivals
  'festivals.title': 'त्योहार',
  'festivals.subtitle': 'आगामी त्योहार और व्रत',
  'festivals.all': 'सभी',
  'festivals.major': 'त्योहार',
  'festivals.vrat': 'व्रत',
  'festivals.jayanti': 'जयंती',
  'festivals.nextBig': 'अगला बड़ा उत्सव',
  'festivals.empty': 'इस अवधि में कोई आयोजन नहीं।',

  // Muhurat
  'muhurat.title': 'मुहूर्त',
  'muhurat.subtitle': 'शुभ समय',
  'muhurat.finderTitle': 'शुभ मुहूर्त खोजें',
  'muhurat.finderSub': 'विवाह, गृह प्रवेश, वाहन आदि के लिए शुभ दिन और समय',
  'muhurat.keyWindows': 'मुख्य समय',
  'muhurat.auspiciousYogas': 'शुभ योग',
  'muhurat.noYoga': 'आज कोई विशेष सिद्धि योग नहीं।',
  'muhurat.dayChoghadiya': 'दिन चौघड़िया',
  'muhurat.nightChoghadiya': 'रात्रि चौघड़िया',
  'muhurat.dayHora': 'दिन होरा · ग्रह घंटे',
  'muhurat.nightHora': 'रात्रि होरा',
  'muhurat.today': 'आज',

  // Cosmos
  'cosmos.title': 'ग्रह',
  'cosmos.subtitle': 'ग्रह और सौरमंडल',
  'cosmos.kundli': 'कुंडली',
  'cosmos.dailyTransit': 'दैनिक गोचर',

  // Day detail
  'day.panchang': 'पंचांग',
  'day.festivalsVrats': 'त्योहार और व्रत',
  'day.fiveLimbs': 'पंच अंग',
  'day.sunMoon': 'सूर्य, चंद्र और चंद्र-पंचांग',
  'day.muhurat': 'मुहूर्त',

  // Reminders
  'rem.title': 'अनुस्मारक',
  'rem.neverMiss': 'कोई तिथि, व्रत या त्योहार न चूकें',
  'rem.morningSection': 'प्रातः पंचांग',
  'rem.morningDigest': 'प्रातः सारांश',
  'rem.morningSub': 'आज की तिथि, नक्षत्र और आयोजन',
  'rem.deliveryTime': 'समय',
  'rem.remindAbout': 'मुझे याद दिलाएँ',
  'rem.festivalsSub': 'दिवाली, होली, नवरात्रि, तीज आदि',
  'rem.ekadashiSub': 'हर माह दोनों एकादशी व्रत',
  'rem.purnima': 'पूर्णिमा और अमावस्या',
  'rem.purnimaSub': 'पूर्णिमा और अमावस्या के दिन',
  'rem.monthlyVrats': 'प्रदोष और संकष्टी',
  'rem.monthlyVratsSub': 'मासिक शिव और गणेश व्रत',
  'rem.test': 'परीक्षण सूचना भेजें',

  // Shubh Muhurat finder
  'finder.title': 'शुभ मुहूर्त',
  'finder.days': 'दिन',
  'finder.bestUpcoming': 'सर्वोत्तम आगामी',
  'finder.onlyFavourable': 'केवल शुभ दिन दिखाएँ',
  'finder.excellent': 'उत्तम',
  'finder.good': 'शुभ',
  'finder.fair': 'ठीक',
  'finder.neutral': 'सामान्य',
  'finder.avoid': 'त्याज्य',

  // Kundli
  'kundli.title': 'जन्म कुंडली',
  'kundli.corePlacements': 'मुख्य स्थिति',
  'kundli.grahas': 'ग्रह',
  'kundli.rashifal': 'आज का राशिफल',
  'kundli.dasha': 'विंशोत्तरी दशा',
  'kundli.runningPeriod': 'चालू दशा',
  'kundli.edit': 'संपादित करें',
  'kundli.delete': 'हटाएँ',
  'kundli.add': 'जोड़ें',

  // Festival guide
  'fest.significance': 'महत्व',
  'fest.vidhi': 'कैसे मनाएँ (विधि)',
  'fest.fasting': 'उपवास (व्रत)',
  'fest.katha': 'कथा',
  'fest.mantra': 'मंत्र',
};

const TABLES: Record<Lang, Dict> = { en, hi };

export function translate(lang: Lang, key: string): string {
  return TABLES[lang]?.[key] ?? en[key] ?? key;
}

/** Hook: `const { t, lang, setLang } = useI18n()`. */
export function useI18n() {
  const { lang, setLang } = useSettings();
  return { lang, setLang, t: (key: string) => translate(lang, key) };
}
