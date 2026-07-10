/**
 * Daily Rashifal — a personal gochar (transit) reading for a saved birth
 * profile. Grounded in classical daily-strength factors (not invented
 * predictions): Tara Bala (today's Moon nakshatra counted from the janma star),
 * Chandra Bala (the Moon's transit house from the janma rashi), and the running
 * Vimshottari mahadasha/antardasha.
 */
import { computeDasha } from './dasha';
import { computeGrahas } from './grahas';
import { chandraBala, computeKundli, taraBala, type ChandraBala, type TaraBala } from './kundli';
import { RASIS } from './panchang-data';
import type { BirthProfile } from '../context/SettingsContext';

export type RashifalQuality = 'auspicious' | 'good' | 'steady' | 'challenging';

export type Rashifal = {
  quality: RashifalQuality;
  moonRashi: number; // janma rashi
  tara: TaraBala;
  chandra: ChandraBala;
  maha: string;
  antar: string;
  summary: string;
  tips: string[];
  lucky: { color: string; number: number };
};

// Lucky colour & number by janma rashi (0=Mesha … 11=Meena).
const LUCKY: { color: string; number: number }[] = [
  { color: 'Red', number: 9 }, // Mesha
  { color: 'White', number: 6 }, // Vrishabha
  { color: 'Green', number: 5 }, // Mithuna
  { color: 'Silver', number: 2 }, // Karka
  { color: 'Gold', number: 1 }, // Simha
  { color: 'Green', number: 5 }, // Kanya
  { color: 'Pastel Blue', number: 6 }, // Tula
  { color: 'Maroon', number: 9 }, // Vrishchika
  { color: 'Yellow', number: 3 }, // Dhanu
  { color: 'Dark Blue', number: 8 }, // Makara
  { color: 'Sky Blue', number: 8 }, // Kumbha
  { color: 'Yellow', number: 3 }, // Meena
];

const QUALITY_SUMMARY: Record<RashifalQuality, string> = {
  auspicious: 'A highly favourable day — the Moon supports your endeavours. Move forward with confidence.',
  good: 'A positive day overall. Good energy for planned work and connecting with people.',
  steady: 'A mixed day — keep to your routine and avoid impulsive decisions.',
  challenging: 'Energies are testing today. Be patient, avoid new ventures, and focus on rest and reflection.',
};

export function getRashifal(profile: BirthProfile, when: Date, lat: number, lng: number): Rashifal {
  const birth = new Date(profile.dateISO);
  const natal = computeKundli(birth, profile.lat, profile.lng);
  const todayMoon = computeGrahas(when).find((g) => g.name === 'Moon')!;

  const tara = taraBala(natal.moonNakshatra, todayMoon.nakshatra);
  const chandra = chandraBala(natal.moonRashi, todayMoon.rashi);
  const dasha = computeDasha(birth, when);

  const taraScore = tara.quality === 'good' ? 2 : tara.quality === 'mixed' ? 1 : 0;
  const chandraScore = chandra.quality === 'good' ? 2 : 0;
  const total = taraScore + chandraScore;
  const quality: RashifalQuality = total >= 4 ? 'auspicious' : total === 3 ? 'good' : total === 2 ? 'steady' : 'challenging';

  const tips: string[] = [`${tara.name} tara — ${tara.meaning.toLowerCase()}.`, chandra.note + '.'];
  if (quality === 'auspicious' || quality === 'good') tips.push('A good window to begin important tasks and meet people.');
  else tips.push('Prefer routine work; postpone big decisions if you can.');

  return {
    quality,
    moonRashi: natal.moonRashi,
    tara,
    chandra,
    maha: dasha.currentMaha.lord,
    antar: dasha.currentAntar.lord,
    summary: `${RASIS[natal.moonRashi].name} rashi · ${QUALITY_SUMMARY[quality]}`,
    tips,
    lucky: LUCKY[natal.moonRashi],
  };
}
