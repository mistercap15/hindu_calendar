/** App-wide settings: selected location, persisted via AsyncStorage. */
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { CITIES, DEFAULT_CITY } from '../lib/cities';

export type LocationState = { name: string; region: string; lat: number; lng: number };

/** Birth details for the kundli / transit features. `dateISO` is the local
 *  wall-clock birth moment stored as an ISO string. */
export type BirthProfile = { name: string; dateISO: string; place: string; lat: number; lng: number };

type SettingsContextValue = {
  location: LocationState;
  ready: boolean;
  locating: boolean;
  setCity: (c: LocationState) => void;
  detectLocation: () => Promise<boolean>;
  birth: BirthProfile | null;
  setBirth: (b: BirthProfile) => void;
};

const STORAGE_KEY = 'hc.location.v1';
const BIRTH_KEY = 'hc.birth.v1';

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useState<LocationState>(DEFAULT_CITY);
  const [birth, setBirthState] = useState<BirthProfile | null>(null);
  const [ready, setReady] = useState(false);
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [raw, birthRaw] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEY),
          AsyncStorage.getItem(BIRTH_KEY),
        ]);
        if (raw) setLocation(JSON.parse(raw));
        if (birthRaw) setBirthState(JSON.parse(birthRaw));
      } catch {
        // ignore — fall back to default
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const setBirth = useCallback((b: BirthProfile) => {
    setBirthState(b);
    AsyncStorage.setItem(BIRTH_KEY, JSON.stringify(b)).catch(() => {});
  }, []);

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
    <SettingsContext.Provider value={{ location, ready, locating, setCity, detectLocation, birth, setBirth }}>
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
