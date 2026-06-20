/** Hindu / jyotish significance of the nine grahas, for the detail sheet. */
import { GrahaName } from './grahas';

export type GrahaDetail = {
  nature: string;
  deity: string;
  karaka: string; // what it signifies
  day: string;
  direction: string;
  color: string;
  gem: string;
  metal: string;
  dasha: number; // Vimshottari dasha years
  mantra: string;
  description: string;
};

export const GRAHA_DETAILS: Record<GrahaName, GrahaDetail> = {
  Sun: {
    nature: 'Luminary · mild malefic',
    deity: 'Surya (Sun God) · Lord Shiva',
    karaka: 'Soul (Atma), father, authority, vitality, health, government',
    day: 'Sunday (Ravivāra)',
    direction: 'East',
    color: 'Copper / Orange',
    gem: 'Ruby (Manik)',
    metal: 'Gold / Copper',
    dasha: 6,
    mantra: 'Om Hrām Hrīm Hraum Sah Sūryāya Namah',
    description:
      'Surya is the king of the grahas and the Atmakaraka — the significator of the soul. He represents the father, willpower, leadership, fame and life-force. A strong Sun gives confidence, vitality and a noble character. Surya rides a chariot drawn by seven horses and is worshipped at dawn through Surya Namaskar and Arghya.',
  },
  Moon: {
    nature: 'Luminary · benefic (waxing)',
    deity: 'Chandra (Moon God) · Parvati',
    karaka: 'Mind (Manas), mother, emotions, water, nourishment',
    day: 'Monday (Somavāra)',
    direction: 'North-West',
    color: 'White',
    gem: 'Pearl (Moti)',
    metal: 'Silver',
    dasha: 10,
    mantra: 'Om Shrām Shrīm Shraum Sah Chandrāya Namah',
    description:
      'Chandra governs the mind, emotions and the mother. As the fastest-moving graha, the Moon’s sign (Rashi) and nakshatra at birth are central to Vedic astrology. A strong Moon brings peace of mind, intuition and public affection. It waxes and wanes, mirroring the tides of the mind.',
  },
  Mars: {
    nature: 'Malefic',
    deity: 'Mangala · Lord Kartikeya / Hanuman',
    karaka: 'Energy, courage, siblings, land, strength, discipline',
    day: 'Tuesday (Maṅgalavāra)',
    direction: 'South',
    color: 'Red',
    gem: 'Red Coral (Moonga)',
    metal: 'Copper',
    dasha: 7,
    mantra: 'Om Krām Krīm Kraum Sah Bhaumāya Namah',
    description:
      'Mangala is the warrior and commander of the grahas — the karaka of courage, energy, brothers and property. Born of the Earth (Bhumi-putra), he grants drive and determination. Well-placed Mars gives valour and leadership; afflicted, it can bring conflict and impatience. Worship of Hanuman pacifies Mangala.',
  },
  Mercury: {
    nature: 'Benefic (neutral)',
    deity: 'Budha · Lord Vishnu',
    karaka: 'Intellect, speech, trade, learning, communication',
    day: 'Wednesday (Budhavāra)',
    direction: 'North',
    color: 'Green',
    gem: 'Emerald (Panna)',
    metal: 'Bronze',
    dasha: 17,
    mantra: 'Om Brām Brīm Braum Sah Budhāya Namah',
    description:
      'Budha is the prince of the grahas — significator of intelligence, speech, wit and commerce. The son of the Moon, he grants analytical skill, eloquence and business acumen. Mercury takes on the nature of the planets it associates with. A strong Budha makes one quick-minded, articulate and skilful in trade.',
  },
  Jupiter: {
    nature: 'Great benefic',
    deity: 'Bṛhaspati (Guru) · Lord Vishnu / Dakshinamurthy',
    karaka: 'Wisdom, wealth, children, dharma, the guru',
    day: 'Thursday (Guruvāra)',
    direction: 'North-East',
    color: 'Yellow',
    gem: 'Yellow Sapphire (Pukhraj)',
    metal: 'Gold',
    dasha: 16,
    mantra: 'Om Grām Grīm Graum Sah Gurave Namah',
    description:
      'Brihaspati is the guru of the gods and the greatest benefic — karaka of wisdom, knowledge, wealth, children and dharma. Jupiter’s aspect is purifying and protective; a strong Guru brings fortune, faith, generosity and good counsel. He is the teacher who guides the soul toward righteousness.',
  },
  Venus: {
    nature: 'Benefic',
    deity: 'Shukra · Goddess Lakshmi',
    karaka: 'Love, marriage, beauty, arts, luxury, vehicles',
    day: 'Friday (Śukravāra)',
    direction: 'South-East',
    color: 'White / Pink',
    gem: 'Diamond (Heera)',
    metal: 'Silver',
    dasha: 20,
    mantra: 'Om Drām Drīm Draum Sah Śukrāya Namah',
    description:
      'Shukra is the guru of the asuras and the karaka of love, marriage, beauty, art and refinement. He governs relationships, comfort and the finer pleasures of life. A strong Venus grants charm, artistic talent, happy marriage and prosperity. Shukra holds the Sanjeevani vidya — the knowledge of revival.',
  },
  Saturn: {
    nature: 'Malefic',
    deity: 'Shani · Lord Yama / Hanuman',
    karaka: 'Discipline, karma, longevity, labour, sorrow, justice',
    day: 'Saturday (Śanivāra)',
    direction: 'West',
    color: 'Dark Blue / Black',
    gem: 'Blue Sapphire (Neelam)',
    metal: 'Iron',
    dasha: 19,
    mantra: 'Om Prām Prīm Praum Sah Śanaye Namah',
    description:
      'Shani is the judge of karma — the slow, stern teacher who rewards patience, discipline and honest effort while testing through delay and hardship. Son of Surya, he is the karaka of longevity, labour and detachment. The dreaded Sade Sati and Dhaiya are his transits. Devotion to Hanuman and selfless service please Shani.',
  },
  Rahu: {
    nature: 'Shadow graha · malefic',
    deity: 'Rahu (the severed head) · Goddess Durga',
    karaka: 'Desire, obsession, foreign lands, illusion, ambition',
    day: 'Saturday (co-ruler)',
    direction: 'South-West',
    color: 'Smoky / Black',
    gem: 'Hessonite (Gomed)',
    metal: 'Lead',
    dasha: 18,
    mantra: 'Om Bhrām Bhrīm Bhraum Sah Rāhave Namah',
    description:
      'Rahu is the Moon’s north node — a shadow (chhaya) graha, the head of the serpent Svarbhanu severed by Vishnu. He signifies worldly desire, ambition, foreign things, technology and illusion (maya). Rahu amplifies whatever he touches and can bring sudden rise or confusion. He is always retrograde and causes eclipses with Ketu.',
  },
  Ketu: {
    nature: 'Shadow graha · malefic',
    deity: 'Ketu (the headless body) · Lord Ganesha',
    karaka: 'Detachment, moksha, spirituality, past karma, intuition',
    day: 'Tuesday (co-ruler)',
    direction: 'North-West (variant)',
    color: 'Grey / Multicolour',
    gem: "Cat's Eye (Lehsunia)",
    metal: 'Mixed',
    dasha: 7,
    mantra: 'Om Srām Srīm Sraum Sah Ketave Namah',
    description:
      'Ketu is the Moon’s south node — the headless tail of the serpent, a shadow graha of detachment and liberation. He signifies moksha, spirituality, intuition, past-life karma and sudden endings. Where Rahu craves, Ketu renounces. A refined Ketu gives deep insight, mysticism and the urge toward the divine.',
  },
};
