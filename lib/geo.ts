/**
 * Place lookup shared by the location picker and the kundli birth-place form.
 *
 * Uses the device geocoder (expo-location). Android requires foreground
 * location permission for both geocode and reverse-geocode, and geocoding
 * generally needs a network — so callers should always keep the bundled
 * `CITIES` list as an offline fallback.
 */
import * as Location from 'expo-location';

export type GeoPlace = { name: string; region: string; lat: number; lng: number };

export type SearchResult =
  | { ok: true; places: GeoPlace[] }
  | { ok: false; reason: 'permission' | 'notfound' | 'error' };

export async function requestGeoPermission(): Promise<boolean> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  return status === 'granted';
}

/** Reverse-geocode coordinates into a readable name + region. */
export async function describeCoords(lat: number, lng: number): Promise<{ name: string; region: string }> {
  try {
    const rev = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lng });
    const a = rev[0];
    if (a) {
      const name = a.city || a.subregion || a.district || a.name || '';
      const region = [a.region, a.country].filter(Boolean).join(', ');
      if (name) return { name, region };
      if (region) return { name: region, region: '' };
    }
  } catch {
    // fall through to coordinates
  }
  return { name: `${lat.toFixed(2)}°, ${lng.toFixed(2)}°`, region: '' };
}

/** Forward-geocode a free-text place name into up to `limit` candidates. */
export async function searchPlaces(query: string, limit = 5): Promise<SearchResult> {
  const q = query.trim();
  if (!q) return { ok: true, places: [] };
  try {
    if (!(await requestGeoPermission())) return { ok: false, reason: 'permission' };
    const hits = await Location.geocodeAsync(q);
    if (!hits.length) return { ok: false, reason: 'notfound' };
    const places: GeoPlace[] = [];
    for (const h of hits.slice(0, limit)) {
      const { name, region } = await describeCoords(h.latitude, h.longitude);
      places.push({ name: name || q, region, lat: h.latitude, lng: h.longitude });
    }
    return { ok: true, places };
  } catch {
    return { ok: false, reason: 'error' };
  }
}

/** Resolve the device's current position into a labelled place. */
export async function currentPlace(): Promise<GeoPlace | null> {
  try {
    if (!(await requestGeoPermission())) return null;
    const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low });
    const { latitude, longitude } = pos.coords;
    const { name, region } = await describeCoords(latitude, longitude);
    return { name, region, lat: latitude, lng: longitude };
  } catch {
    return null;
  }
}
