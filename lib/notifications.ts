/**
 * Local reminder scheduling for the Hindu Calendar.
 *
 * Everything is computed on-device from the panchang engine and scheduled as
 * dated local notifications (no server, no push). We plan a rolling horizon of
 * `HORIZON_DAYS` and re-schedule on every app open / preference change, so the
 * queue keeps topping up. Two kinds of reminders:
 *   • a daily "morning panchang" digest at the user's chosen time, and
 *   • event-eve reminders (6pm the day before) for festivals / vrats.
 */
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import type { LocationState } from '../context/SettingsContext';
import { getFestivals, type FestivalOccurrence } from './festivals';
import { getPanchang } from './panchang';

export type ReminderPrefs = {
  enabled: boolean; // master switch
  morning: boolean; // daily panchang digest
  morningHour: number;
  morningMinute: number;
  festivals: boolean; // major festivals + one-off vrats (teej, karva chauth…)
  ekadashi: boolean;
  purnimaAmavasya: boolean;
  monthlyVrats: boolean; // Pradosh, Sankashti, Masik Shivaratri
};

export const DEFAULT_REMINDERS: ReminderPrefs = {
  enabled: false,
  morning: true,
  morningHour: 6,
  morningMinute: 30,
  festivals: true,
  ekadashi: true,
  purnimaAmavasya: false,
  monthlyVrats: false,
};

const CHANNEL_ID = 'panchang-reminders';
const HORIZON_DAYS = 30;
const MAX_SCHEDULED = 60; // stay well under iOS's 64-pending cap
const MONTHLY_VRAT_IDS = new Set(['pradosh', 'sankashti', 'masik-shivaratri']);

let handlerSet = false;
/** Install the foreground-presentation handler once (call at app start). */
export function initNotifications() {
  if (handlerSet) return;
  handlerSet = true;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

async function ensureChannel() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Panchang reminders',
    importance: Notifications.AndroidImportance.DEFAULT,
    vibrationPattern: [0, 200, 150, 200],
    lightColor: '#F5C451',
  });
}

export type PermState = 'granted' | 'denied' | 'blocked';

/** Ensure we can post notifications. The Android 13 OS prompt only appears
 *  once a channel exists, so create it first. */
export async function requestNotificationPermission(): Promise<PermState> {
  await ensureChannel();
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return 'granted';
  if (!current.canAskAgain) return 'blocked';
  const req = await Notifications.requestPermissionsAsync({
    ios: { allowAlert: true, allowBadge: false, allowSound: true },
  });
  if (req.granted) return 'granted';
  return req.canAskAgain ? 'denied' : 'blocked';
}

const startOfDay = (d: Date) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};
const addDays = (d: Date, n: number) => new Date(d.getTime() + n * 86400000);
const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

type Planned = { id: string; date: Date; title: string; body: string };

function festivalTypeEnabled(f: FestivalOccurrence, prefs: ReminderPrefs): boolean {
  if (f.id === 'ekadashi') return prefs.ekadashi;
  if (MONTHLY_VRAT_IDS.has(f.id)) return prefs.monthlyVrats;
  return prefs.festivals;
}

/**
 * Build the list of reminders to schedule over the rolling horizon. Pure &
 * deterministic (exported so it can be unit-tested / previewed).
 */
export function planReminders(prefs: ReminderPrefs, loc: LocationState, now = new Date()): Planned[] {
  if (!prefs.enabled) return [];
  const { lat, lng } = loc;
  const today = startOfDay(now);
  const end = addDays(today, HORIZON_DAYS);
  const fests = getFestivals(today, end, lat, lng);

  const byDay = new Map<string, FestivalOccurrence[]>();
  for (const f of fests) {
    const k = dayKey(f.date);
    const arr = byDay.get(k);
    if (arr) arr.push(f);
    else byDay.set(k, [f]);
  }

  const out: Planned[] = [];

  // Event-eve reminders — 6pm the day before, for enabled types.
  for (const f of fests) {
    if (!festivalTypeEnabled(f, prefs)) continue;
    const eve = startOfDay(addDays(f.date, -1));
    eve.setHours(18, 0, 0, 0);
    if (eve > now) {
      out.push({
        id: `eve-${f.id}-${dayKey(f.date)}`,
        date: eve,
        title: `${f.emoji} ${f.name} tomorrow`,
        body: f.significance || f.description,
      });
    }
  }

  // Per-day pass (needs panchang) — morning digest and Purnima/Amavasya.
  if (prefs.morning || prefs.purnimaAmavasya) {
    for (let i = 0; i <= HORIZON_DAYS; i++) {
      const d = addDays(today, i);
      const p = getPanchang(new Date(d.getTime() + 6 * 3600000), lat, lng); // ~dawn sample
      const todays = (byDay.get(dayKey(d)) ?? []).filter((f) => festivalTypeEnabled(f, prefs));

      // Purnima/Amavasya eve — but only when no enabled festival already claims
      // that day (e.g. Guru Purnima), so we don't double-notify.
      if (prefs.purnimaAmavasya && (p.isPurnima || p.isAmavasya) && todays.length === 0) {
        const eve = startOfDay(addDays(d, -1));
        eve.setHours(18, 0, 0, 0);
        const label = p.isPurnima ? '🌕 Purnima' : '🌑 Amavasya';
        if (eve > now) out.push({ id: `eve-moon-${dayKey(d)}`, date: eve, title: `${label} tomorrow`, body: `${p.masa} maas · a day for puja, daan and vrat.` });
      }

      if (prefs.morning) {
        const at = new Date(d);
        at.setHours(prefs.morningHour, prefs.morningMinute, 0, 0);
        if (at <= now) continue;
        const fest = todays.find((f) => f.id !== 'ekadashi' && !MONTHLY_VRAT_IDS.has(f.id));
        const eka = todays.find((f) => f.id === 'ekadashi');
        let lead = '';
        if (fest) lead = `${fest.emoji} ${fest.name}`;
        else if (eka) lead = `${eka.emoji} ${eka.name}`;
        else if (prefs.purnimaAmavasya && p.isPurnima) lead = '🌕 Purnima';
        else if (prefs.purnimaAmavasya && p.isAmavasya) lead = '🌑 Amavasya';
        out.push({
          id: `morn-${dayKey(d)}`,
          date: at,
          title: lead ? `${lead} — today` : "Today's Panchang",
          body: `${p.paksha.en} ${p.tithi.displayName} · ${p.nakshatra.name} nakshatra · ${p.masa} maas`,
        });
      }
    }
  }

  out.sort((a, b) => a.date.getTime() - b.date.getTime());
  return out.slice(0, MAX_SCHEDULED);
}

/**
 * Cancel everything and re-schedule from scratch. Safe to call on every app
 * open / setting change. Returns the permission state so callers can surface a
 * "blocked in system settings" hint.
 */
export async function rescheduleReminders(prefs: ReminderPrefs, loc: LocationState): Promise<PermState | 'off'> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!prefs.enabled) return 'off';
  const perm = await requestNotificationPermission();
  if (perm !== 'granted') return perm;
  await ensureChannel();

  const planned = planReminders(prefs, loc);
  for (const p of planned) {
    await Notifications.scheduleNotificationAsync({
      identifier: p.id,
      content: { title: p.title, body: p.body },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: p.date, channelId: CHANNEL_ID },
    });
  }
  return 'granted';
}

/** Fire a sample notification a few seconds out (used by the settings screen). */
export async function sendTestReminder(): Promise<boolean> {
  const perm = await requestNotificationPermission();
  if (perm !== 'granted') return false;
  await ensureChannel();
  await Notifications.scheduleNotificationAsync({
    content: { title: '🔔 Panchang reminders on', body: 'This is how your daily reminders will look.' },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 3, channelId: CHANNEL_ID },
  });
  return true;
}
