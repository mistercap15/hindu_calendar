/**
 * Vrat & festival guide content — how to observe (vidhi), the legend (katha),
 * fasting rules and a mantra, keyed by festival id. Festivals not listed here
 * fall back to their base description/significance in the UI.
 *
 * Content is kept concise and traditional; regional practices vary.
 */
export type FestivalGuide = {
  vidhi?: string[];
  katha?: string;
  fasting?: string;
  mantra?: string;
};

export const FESTIVAL_GUIDE: Record<string, FestivalGuide> = {
  diwali: {
    vidhi: [
      'Clean and decorate the home; draw rangoli at the entrance.',
      'At pradosh (dusk) light diyas and perform Lakshmi–Ganesha puja.',
      'Offer kheel-batasha, sweets, and light lamps in every room.',
      'Keep the main door open to welcome Goddess Lakshmi.',
    ],
    katha: 'Diwali marks the return of Lord Rama to Ayodhya after fourteen years of exile and the defeat of Ravana. The people lit rows of lamps (deepavali) to welcome him home. It is also the night Goddess Lakshmi, born of the churning of the ocean, is worshipped for prosperity.',
    mantra: 'ॐ श्रीं ह्रीं श्रीं कमले कमलालये प्रसीद प्रसीद ॐ',
  },
  dhanteras: {
    vidhi: [
      'Buy metal (gold, silver or utensils) as a symbol of prosperity.',
      'At pradosh, light a diya facing south for Yama to avert untimely death.',
      'Worship Lord Dhanvantari and Goddess Lakshmi.',
    ],
    katha: 'Dhanteras honours Dhanvantari, the physician of the gods who arose from the ocean-churning holding the pot of amrita. It also recalls the tale of King Hima’s son, whose wife’s lamps and gold heaped at the door dazzled Yama’s serpent and saved his life.',
  },
  holika: {
    vidhi: [
      'Gather wood and combustibles for the community bonfire.',
      'At pradosh, kindle the Holika pyre and circumambulate it.',
      'Offer grains, coconut and new harvest to the fire.',
    ],
    katha: 'The demon-king Hiranyakashipu ordered his sister Holika, immune to fire, to sit in a pyre with his devout son Prahlada. By Vishnu’s grace Holika burned and Prahlada was unharmed — the bonfire celebrates the victory of devotion over evil.',
  },
  navaratri: {
    vidhi: [
      'Establish the kalash (ghatasthapana) and sow barley on day one.',
      'Worship a form of Durga on each of the nine nights.',
      'Perform aarti morning and evening; many keep a nine-day fast.',
      'On Ashtami/Navami do kanya-pujan, honouring young girls as the Goddess.',
    ],
    katha: 'Navaratri celebrates Goddess Durga’s nine-night battle with the buffalo-demon Mahishasura, whom she slew on the tenth day. The nine nights honour her nine forms (Navadurga) — the triumph of shakti over adharma.',
    fasting: 'Many observe a nine-day fast on fruit, milk and vrat foods (kuttu, singhara, sabudana), avoiding grains, onion and garlic.',
    mantra: 'ॐ ऐं ह्रीं क्लीं चामुण्डायै विच्चे',
  },
  dussehra: {
    vidhi: [
      'Worship weapons and tools (Shastra/Ayudha Puja).',
      'In the afternoon (aparahna) watch or enact the burning of Ravana effigies.',
      'Exchange Apta leaves (“gold”) and seek elders’ blessings.',
    ],
    katha: 'On Vijayadashami Lord Rama slew the ten-headed Ravana and rescued Sita; the same day Durga vanquished Mahishasura. It is the great day of victory — auspicious for beginning new learning and ventures.',
  },
  janmashtami: {
    vidhi: [
      'Fast through the day; decorate a jhula (cradle) for baby Krishna.',
      'Keep vigil until midnight (nishita), Krishna’s birth hour.',
      'Bathe the idol (abhishek), sing bhajans and offer makhan-mishri.',
      'Break the fast after the midnight aarti.',
    ],
    katha: 'Krishna, the eighth son of Devaki and Vasudeva, was born at midnight in Kansa’s prison. Vasudeva carried him across the flooding Yamuna to Gokul to save him from the tyrant — the divine descends to destroy evil and protect dharma.',
    fasting: 'A nirjala or phalahar fast is kept until midnight, broken after the birth aarti.',
    mantra: 'ॐ नमो भगवते वासुदेवाय',
  },
  'ganesh-chaturthi': {
    vidhi: [
      'Install a clay Ganesha idol with pran-pratishtha at midday (madhyahna).',
      'Offer 21 durva grass, modak and red flowers.',
      'Perform aarti daily; avoid looking at the moon this night.',
      'On the final day carry the idol for visarjan (immersion).',
    ],
    katha: 'Parvati created Ganesha from turmeric paste to guard her door. When he stopped Shiva from entering, Shiva severed his head, then restored him with an elephant’s head and blessed him as the first-worshipped remover of obstacles.',
    mantra: 'ॐ गं गणपतये नमः',
  },
  ramnavami: {
    vidhi: [
      'Clean the home and set up Rama’s idol or picture.',
      'Read the Ramayana / Sunderkand and sing bhajans.',
      'At midday (madhyahna), Rama’s birth hour, perform aarti.',
    ],
    katha: 'Lord Rama, the seventh avatar of Vishnu, was born at noon to King Dasharatha and Queen Kaushalya in Ayodhya to rid the earth of Ravana — the ideal of dharma, virtue and righteous kingship.',
    fasting: 'A day-long phalahar fast is common, broken after the midday puja.',
    mantra: 'श्री राम जय राम जय जय राम',
  },
  'maha-shivaratri': {
    vidhi: [
      'Fast and stay awake through the night (jagran).',
      'Bathe the Shiva-linga (abhishek) with water, milk, honey and bilva leaves in four praharas.',
      'Chant Om Namah Shivaya and offer bael leaves.',
    ],
    katha: 'On this great night Shiva performed the cosmic dance and was married to Parvati. A hunter, unknowingly dropping bilva leaves on a linga through the night while fasting, earned liberation — revealing the power of night-long devotion.',
    fasting: 'A strict fast (often nirjala) is kept and broken the next morning after the night vigil.',
    mantra: 'ॐ नमः शिवाय',
  },
  'raksha-bandhan': {
    vidhi: [
      'Sisters prepare a thali with rakhi, roli, rice and sweets.',
      'Apply tilak and tie the rakhi on the brother’s wrist.',
      'Brothers give gifts and vow lifelong protection.',
    ],
    katha: 'The thread of protection recurs across tales — Draupadi tying a strip of her sari on Krishna’s wrist, and the gods binding rakhi before battle. It celebrates the sacred bond and duty between siblings.',
  },
  'karva-chauth': {
    vidhi: [
      'Wake before dawn for sargi given by the mother-in-law.',
      'Keep a nirjala (waterless) fast through the day.',
      'At evening worship Karva Mata and hear the vrat katha.',
      'Break the fast after sighting the moon through a sieve.',
    ],
    katha: 'A devoted queen, Veeravati, was tricked into breaking her fast early and her husband fell gravely ill; through her steadfast prayer and completed vrat the following year, his life was restored — a testament to a wife’s devotion.',
    fasting: 'Nirjala from sunrise until moonrise, broken after seeing the moon and the husband’s hand.',
  },
  ekadashi: {
    vidhi: [
      'Take a bath and resolve (sankalp) the fast at sunrise.',
      'Worship Lord Vishnu with tulsi leaves; read the day’s Ekadashi katha.',
      'Avoid rice and grains; spend the day in bhajan and charity.',
      'Break the fast (parana) the next morning during Dwadashi.',
    ],
    katha: 'Ekadashi personified arose to slay the demon Mura, who could not be defeated by Vishnu directly; pleased, Vishnu decreed that fasting on the eleventh tithi burns away sins. Observed twice each lunar month, it purifies body and mind.',
    fasting: 'Abstain from rice, grains and beans; keep phalahar or nirjala, broken during Dwadashi.',
    mantra: 'ॐ नमो भगवते वासुदेवाय',
  },
  pradosh: {
    vidhi: [
      'Bathe at pradosh (dusk) and worship the Shiva-linga.',
      'Offer bilva leaves, water and light a ghee lamp.',
      'Chant Om Namah Shivaya during the twilight window.',
    ],
    katha: 'The twilight of the thirteenth tithi is when Shiva is said to dance blissfully between his horns of Nandi. Worship in this pradosh window is held especially dear to him and removes sins.',
    fasting: 'A day fast broken after the pradosh-kaal puja.',
    mantra: 'ॐ नमः शिवाय',
  },
  sankashti: {
    vidhi: [
      'Fast through the day for Lord Ganesha.',
      'Offer modak and durva; read the Sankashti katha.',
      'Break the fast after sighting the moon and moon-puja.',
    ],
    katha: 'Sankashti Chaturthi invokes Ganesha as the remover of sankat (crises). Whoever fasts and worships him on this krishna-paksha fourth tithi, breaking it at moonrise, is freed from obstacles and troubles.',
    fasting: 'Fast until moonrise, then break after arghya to the moon.',
    mantra: 'ॐ गं गणपतये नमः',
  },
  'makar-sankranti': {
    vidhi: [
      'Take a holy dip at dawn; offer arghya to Surya.',
      'Donate til (sesame), jaggery, khichdi and blankets.',
      'Fly kites and share til-gud sweets.',
    ],
    katha: 'As the Sun enters Capricorn (Makara) it begins Uttarayana, its northward journey. Surya visits his son Shani on this day; the harvest is celebrated across India as Pongal, Lohri, Bihu and Uttarayan.',
    mantra: 'ॐ सूर्याय नमः',
  },
  'guru-purnima': {
    vidhi: [
      'Honour your guru and teachers with a visit or offering.',
      'Read scripture and reflect on the knowledge received.',
      'Worship Veda Vyasa, the adi-guru.',
    ],
    katha: 'Guru Purnima marks the birth of sage Veda Vyasa, compiler of the Vedas and author of the Mahabharata. It is the day disciples express gratitude to the guru who dispels the darkness of ignorance.',
  },
  'nag-panchami': {
    vidhi: [
      'Worship images or idols of serpent deities (Nagas).',
      'Offer milk, flowers and turmeric at snake mounds or temples.',
      'Avoid digging the earth on this day.',
    ],
    katha: 'Nag Panchami honours the divine serpents — Shesha on whom Vishnu rests, and Vasuki used to churn the ocean. It seeks the Nagas’ protection from snakebite and reverence for nature’s hidden powers.',
  },
  'govardhan': {
    vidhi: [
      'Build a small Govardhan hill of cow-dung or food.',
      'Prepare Annakut — a mountain of varied dishes — and offer to Krishna.',
      'Circumambulate and worship cows.',
    ],
    katha: 'When Krishna urged the people of Vraja to worship Govardhan hill instead of Indra, the enraged Indra sent torrential rain. Krishna lifted the entire hill on his little finger as an umbrella for seven days — humbling Indra’s pride.',
  },
  'bhai-dooj': {
    vidhi: [
      'Sisters apply tilak to their brothers in the afternoon.',
      'Offer sweets and pray for the brother’s long life.',
      'Brothers give gifts and blessings.',
    ],
    katha: 'Yamuna lovingly received her brother Yama, the god of death, and applied tilak on his forehead. Yama blessed that any brother who receives tilak from his sister this day would be freed from fear of untimely death.',
  },
  'tulsi-vivah': {
    vidhi: [
      'Decorate the Tulsi plant as a bride with cloth and bangles.',
      'Ceremonially marry Tulsi to Shaligram (Vishnu) at dusk.',
      'This marks the start of the Hindu wedding season.',
    ],
    katha: 'Vrinda, a devoted wife, was tricked and cursed; reborn as the sacred Tulsi plant, she was granted marriage to Vishnu in his Shaligram form. Their union is re-enacted the day after Dev Uthani Ekadashi.',
  },
  chhath: {
    vidhi: [
      'Observe purity, then Nahay-Khay and Kharna to begin.',
      'At sunset, stand in water and offer arghya to the setting Sun.',
      'At dawn, offer arghya to the rising Sun to conclude.',
    ],
    katha: 'Chhath thanks Surya and his consort Chhathi Maiya for sustaining life. Rooted in Vedic sun-worship and linked to Karna and Draupadi, it is among the most austere and disciplined of vrats.',
    fasting: 'A rigorous ~36-hour nirjala fast is kept by the vratis.',
    mantra: 'ॐ सूर्याय नमः',
  },
  'vasant-panchami': {
    vidhi: [
      'Wear yellow and worship Goddess Saraswati.',
      'Place books and instruments before her for blessing.',
      'Begin a child’s first writing (vidyarambha).',
    ],
    katha: 'Vasant Panchami heralds spring and honours Saraswati, goddess of knowledge, music and the arts. It is deemed abujha (self-auspicious) — a fine day to start learning and creative work.',
    mantra: 'ॐ ऐं सरस्वत्यै नमः',
  },
  'hanuman-jayanti': {
    vidhi: [
      'Read the Hanuman Chalisa and Sunderkand.',
      'Offer sindoor, a garland and boondi/laddoo.',
      'Visit a Hanuman temple and light a lamp.',
    ],
    katha: 'Born to Anjana and the wind-god Vayu, Hanuman is the mighty devotee of Rama — who leapt to Lanka, carried the Sanjivani mountain and embodies strength, courage and selfless service.',
    mantra: 'ॐ हं हनुमते नमः',
  },
  'akshaya-tritiya': {
    vidhi: [
      'Begin new ventures, invest or buy gold.',
      'Worship Vishnu and Lakshmi; give daan (charity).',
      'Offer water, grains and fruit to the needy.',
    ],
    katha: 'On the “imperishable” third tithi, whatever is begun or given grows and never diminishes. It is the day Parashurama was born, the Ganga descended, and Krishna gave Draupadi the akshaya-patra.',
  },
};
