/** App-wide settings: selected location, persisted via AsyncStorage. */
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { CITIES, DEFAULT_CITY } from '../lib/cities';
import type { Lang } from '../lib/i18n';
import { DEFAULT_REMINDERS, rescheduleReminders, type ReminderPrefs } from '../lib/notifications';

export type LocationState = { name: string; region: string; lat: number; lng: number };

/** Birth details for the kundli / transit features. `dateISO` is the local
 *  wall-clock birth moment stored as an ISO string. */
export type BirthProfile = { id: string; name: string; dateISO: string; place: string; lat: number; lng: number };

const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

type SettingsContextValue = {
  location: LocationState;
  ready: boolean;
  locating: boolean;
  setCity: (c: LocationState) => void;
  detectLocation: () => Promise<boolean>;
  // Kundli birth profiles (multiple, with one active).
  profiles: BirthProfile[];
  activeProfileId: string | null;
  birth: BirthProfile | null; // the active profile (back-compat alias)
  setBirth: (b: Omit<BirthProfile, 'id'> & { id?: string }) => void; // upsert (active)
  selectProfile: (id: string) => void;
  deleteProfile: (id: string) => void;
  reminders: ReminderPrefs;
  setReminders: (patch: Partial<ReminderPrefs>) => void;
  lang: Lang;
  setLang: (l: Lang) => void;
  onboarded: boolean;
  completeOnboarding: () => void;
};

const STORAGE_KEY = 'hc.location.v1';
const LANG_KEY = 'hc.lang.v1';
const ONBOARDED_KEY = 'hc.onboarded.v1';
const BIRTH_KEY = 'hc.birth.v1';
const PROFILES_KEY = 'hc.profiles.v1';
const ACTIVE_KEY = 'hc.activeProfile.v1';
const REMINDERS_KEY = 'hc.reminders.v1';

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useState<LocationState>(DEFAULT_CITY);
  const [profiles, setProfiles] = useState<BirthProfile[]>([]);
  const [activeProfileId, setActiveProfileId] = useState<string | null>(null);
  const [reminders, setRemindersState] = useState<ReminderPrefs>(DEFAULT_REMINDERS);
  const [lang, setLangState] = useState<Lang>('en');
  const [onboarded, setOnboarded] = useState(true); // assume done until storage says otherwise
  const [ready, setReady] = useState(false);
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [raw, profilesRaw, activeRaw, birthRaw, remRaw, langRaw, onboardedRaw] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEY),
          AsyncStorage.getItem(PROFILES_KEY),
          AsyncStorage.getItem(ACTIVE_KEY),
          AsyncStorage.getItem(BIRTH_KEY),
          AsyncStorage.getItem(REMINDERS_KEY),
          AsyncStorage.getItem(LANG_KEY),
          AsyncStorage.getItem(ONBOARDED_KEY),
        ]);
        if (raw) setLocation(JSON.parse(raw));
        if (langRaw === 'en' || langRaw === 'hi') setLangState(langRaw);
        // Existing installs (they have a saved location) skip onboarding.
        setOnboarded(onboardedRaw === '1' || !!raw);
        if (profilesRaw) {
          const list: BirthProfile[] = JSON.parse(profilesRaw);
          setProfiles(list);
          setActiveProfileId(activeRaw || list[0]?.id || null);
        } else if (birthRaw) {
          // Migrate the old single birth profile into the new list.
          const legacy = { id: newId(), ...JSON.parse(birthRaw) } as BirthProfile;
          setProfiles([legacy]);
          setActiveProfileId(legacy.id);
          AsyncStorage.setItem(PROFILES_KEY, JSON.stringify([legacy])).catch(() => {});
          AsyncStorage.setItem(ACTIVE_KEY, legacy.id).catch(() => {});
        }
        if (remRaw) setRemindersState({ ...DEFAULT_REMINDERS, ...JSON.parse(remRaw) });
      } catch {
        // ignore — fall back to default
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const persistProfiles = useCallback((list: BirthProfile[], activeId: string | null) => {
    AsyncStorage.setItem(PROFILES_KEY, JSON.stringify(list)).catch(() => {});
    AsyncStorage.setItem(ACTIVE_KEY, activeId ?? '').catch(() => {});
  }, []);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    AsyncStorage.setItem(LANG_KEY, l).catch(() => {});
  }, []);

  const completeOnboarding = useCallback(() => {
    setOnboarded(true);
    AsyncStorage.setItem(ONBOARDED_KEY, '1').catch(() => {});
  }, []);

  const setReminders = useCallback((patch: Partial<ReminderPrefs>) => {
    setRemindersState((prev) => {
      const next = { ...prev, ...patch };
      AsyncStorage.setItem(REMINDERS_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  // Keep the scheduled reminder queue in sync with prefs & location. Runs once
  // per launch (tops up the rolling horizon) and whenever either changes. When
  // reminders are off this just clears the queue; no permission prompt fires
  // until the user explicitly enables them.
  useEffect(() => {
    if (!ready) return;
    rescheduleReminders(reminders, location).catch(() => {});
  }, [ready, reminders, location]);

  // Upsert a profile and make it active. Existing id → update in place; no id
  // (or unknown id) → add a new profile.
  const setBirth = useCallback(
    (b: Omit<BirthProfile, 'id'> & { id?: string }) => {
      setProfiles((prev) => {
        let id = b.id;
        let next: BirthProfile[];
        if (id && prev.some((p) => p.id === id)) {
          next = prev.map((p) => (p.id === id ? { ...p, ...b, id: id! } : p));
        } else {
          id = newId();
          next = [...prev, { ...b, id }];
        }
        setActiveProfileId(id!);
        persistProfiles(next, id!);
        return next;
      });
    },
    [persistProfiles],
  );

  const selectProfile = useCallback(
    (id: string) => {
      setActiveProfileId(id);
      AsyncStorage.setItem(ACTIVE_KEY, id).catch(() => {});
    },
    [],
  );

  const deleteProfile = useCallback(
    (id: string) => {
      setProfiles((prev) => {
        const next = prev.filter((p) => p.id !== id);
        setActiveProfileId((cur) => {
          const nextActive = cur === id ? next[0]?.id ?? null : cur;
          persistProfiles(next, nextActive);
          return nextActive;
        });
        return next;
      });
    },
    [persistProfiles],
  );

  const birth = profiles.find((p) => p.id === activeProfileId) ?? profiles[0] ?? null;

  const persist = useCallback((loc: LocationState) => {
    setLocation(loc);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(loc)).catch(() => {});
  }, []);

  const setCity = useCallback((c: LocationState) => persist(c), [persist]);

  const detectLocation = useCallback(async () => {
    setLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return false;
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low });
      const { latitude, longitude } = pos.coords;

      let name = 'Current location';
      let region = '';
      try {
        const geo = await Location.reverseGeocodeAsync({ latitude, longitude });
        if (geo[0]) {
          name = geo[0].city || geo[0].subregion || geo[0].region || name;
          region = geo[0].country || '';
        }
      } catch {
        // nearest known city as a label fallback
        const near = nearestCity(latitude, longitude);
        name = near.name;
        region = near.region;
      }

      persist({ name, region, lat: latitude, lng: longitude });
      return true;
    } catch {
      return false;
    } finally {
      setLocating(false);
    }
  }, [persist]);

  return (
    <SettingsContext.Provider
      value={{
        location,
        ready,
        locating,
        setCity,
        detectLocation,
        profiles,
        activeProfileId,
        birth,
        setBirth,
        selectProfile,
        deleteProfile,
        reminders,
        setReminders,
        lang,
        setLang,
        onboarded,
        completeOnboarding,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

function nearestCity(lat: number, lng: number) {
  let best = CITIES[0];
  let bestD = Infinity;
  for (const c of CITIES) {
    const d = (c.lat - lat) ** 2 + (c.lng - lng) ** 2;
    if (d < bestD) {
      bestD = d;
      best = c;
    }
  }
  return best;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
  return ctx;
}
