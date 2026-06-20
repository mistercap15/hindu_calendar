/**
 * Names of the 24 (+2 adhik) Ekadashis, keyed by the AMANTA lunar month + paksha.
 *
 * Krishna-paksha names are shifted one month back from the commonly-quoted
 * purnimanta attribution (e.g. Kamika is "Shravana Krishna" in the North but
 * amanta Ashadha Krishna). Verified against known dates: Nirjala = Jyeshtha
 * Shukla, Kamika = Ashadha Krishna, Utpanna = Kartika Krishna.
 */
export type EkadashiInfo = { name: string; significance: string };

const SHUKLA: Record<string, EkadashiInfo> = {
  Chaitra: { name: 'Kamada', significance: 'Fulfils heartfelt desires and removes sins.' },
  Vaishakha: { name: 'Mohini', significance: 'Frees one from the bondage of illusion (moha) and sin.' },
  Jyeshtha: { name: 'Nirjala', significance: 'The most meritorious Ekadashi, observed without even water.' },
  Ashadha: { name: 'Devshayani', significance: 'Lord Vishnu begins His cosmic sleep — Chaturmas starts.' },
  Shravana: { name: 'Putrada (Shravana)', significance: 'Observed for the blessing of virtuous children.' },
  Bhadrapada: { name: 'Parivartini', significance: 'Vishnu turns over in His cosmic slumber (Vamana).' },
  Ashwina: { name: 'Papankusha', significance: 'Destroys sins and grants heavenly merit.' },
  Kartika: { name: 'Prabodhini', significance: 'Vishnu awakens — Chaturmas ends, weddings resume.' },
  Margashirsha: { name: 'Mokshada', significance: 'Bestows liberation; the day of Gita Jayanti.' },
  Pausha: { name: 'Putrada (Pausha)', significance: 'Vaikuntha Ekadashi — opens the gates of Vaikuntha.' },
  Magha: { name: 'Jaya', significance: 'Frees from curses and the cycle of rebirth.' },
  Phalguna: { name: 'Amalaki', significance: 'Worship of the sacred Amla tree, beloved of Vishnu.' },
};

const KRISHNA: Record<string, EkadashiInfo> = {
  Chaitra: { name: 'Varuthini', significance: 'Grants protection, prosperity and good fortune.' },
  Vaishakha: { name: 'Apara', significance: 'Removes great sins and bestows fame.' },
  Jyeshtha: { name: 'Yogini', significance: 'Frees one from sins, illness and afflictions.' },
  Ashadha: { name: 'Kamika', significance: 'Washes away sins; worship of Lord Vishnu.' },
  Shravana: { name: 'Aja', significance: 'Relieves sins, sorrows and past misdeeds.' },
  Bhadrapada: { name: 'Indira', significance: 'Brings liberation to departed ancestors.' },
  Ashwina: { name: 'Rama', significance: 'Grants prosperity — observed just before Diwali.' },
  Kartika: { name: 'Utpanna', significance: 'Marks the birth of Ekadashi Devi from Vishnu.' },
  Margashirsha: { name: 'Saphala', significance: 'Brings success and fruition to all endeavours.' },
  Pausha: { name: 'Shattila', significance: 'Charity of til (sesame) destroys sins.' },
  Magha: { name: 'Vijaya', significance: 'Grants victory over enemies and obstacles.' },
  Phalguna: { name: 'Papmochani', significance: 'Releases one from the gravest of sins.' },
};

const ADHIK_SHUKLA: EkadashiInfo = { name: 'Padmini', significance: 'The rare Ekadashi of the adhik (leap) month, highly purifying.' };
const ADHIK_KRISHNA: EkadashiInfo = { name: 'Parama', significance: 'The rare adhik-month Ekadashi that fulfils all wishes.' };

/** Look up the Ekadashi name from the amanta masa label (may be "Adhik X"). */
export function getEkadashiInfo(masa: string, isShukla: boolean): EkadashiInfo {
  const adhik = /^adhik\s/i.test(masa);
  if (adhik) return isShukla ? ADHIK_SHUKLA : ADHIK_KRISHNA;
  const base = masa.replace(/^Adhik\s+/i, '').trim();
  const table = isShukla ? SHUKLA : KRISHNA;
  return table[base] ?? { name: 'Ekadashi', significance: 'A fasting day devoted to Lord Vishnu.' };
}
