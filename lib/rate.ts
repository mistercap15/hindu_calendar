/**
 * In-app rating prompt.
 *
 * Android's in-app review has an undocumented quota and silently does nothing
 * when the app wasn't installed from Play, so we never rely on the dialog
 * appearing: `promptReview()` falls back to opening the store listing, and the
 * "maybe" variant only asks once the user has actually used the app a while.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as StoreReview from 'expo-store-review';
import { Linking } from 'react-native';

const LAUNCHES_KEY = 'hc.launches.v1';
const PROMPTED_KEY = 'hc.ratePromptedAt.v1';

const MIN_LAUNCHES = 5; // don't ask before the app has proved useful
const REASK_DAYS = 120;

export const PLAY_URL = 'https://play.google.com/store/apps/details?id=com.khilan.hinducalendar';

/** Bump the launch counter; returns the new count. */
export async function recordLaunch(): Promise<number> {
  const n = Number((await AsyncStorage.getItem(LAUNCHES_KEY)) ?? '0') + 1;
  await AsyncStorage.setItem(LAUNCHES_KEY, String(n));
  return n;
}

/** Open the native review sheet, or the store listing if it isn't available. */
export async function promptReview(): Promise<void> {
  try {
    if ((await StoreReview.isAvailableAsync()) && (await StoreReview.hasAction())) {
      await StoreReview.requestReview();
      return;
    }
  } catch {
    // fall through to the store listing
  }
  const url = StoreReview.storeUrl() ?? PLAY_URL;
  Linking.openURL(url).catch(() => {});
}

/**
 * Ask for a rating only once the user has launched the app a few times, and at
 * most once every REASK_DAYS. Safe to call on every launch.
 */
export async function maybePromptReview(): Promise<void> {
  try {
    const launches = await recordLaunch();
    if (launches < MIN_LAUNCHES) return;

    const last = Number((await AsyncStorage.getItem(PROMPTED_KEY)) ?? '0');
    if (last && Date.now() - last < REASK_DAYS * 86400000) return;

    if (!(await StoreReview.isAvailableAsync())) return;
    await AsyncStorage.setItem(PROMPTED_KEY, String(Date.now()));
    await StoreReview.requestReview();
  } catch {
    // never let a rating prompt break app start
  }
}
