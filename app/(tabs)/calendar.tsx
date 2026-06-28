import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MoonPhase } from '../../components/MoonPhase';
import { Screen, ScreenHeader } from '../../components/Screen';
import { GlassCard } from '../../components/ui';
import { colors, radius, spacing, type } from '../../constants/theme';
import { useSettings } from '../../context/SettingsContext';
import { getFestivals } from '../../lib/festivals';
import { addDays, dayMonth, isSameDay, monthYear } from '../../lib/format';
import { getLunarMonthRange, getTithiAtSunrise } from '../../lib/panchang';
import { dateKey } from './index';

const WEEK = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
type Mode = 'hindu' | 'mixed';

type Cell = {
  date: Date;
  tithiNum: number;
  isShukla: boolean;
  illum: number;
  isPurnima: boolean;
  isAmavasya: boolean;
  isEkadashi: boolean;
  hasFestival: boolean;
};

/** Synthetic moon illumination from the tithi (no sunrise calc needed). */
function illumFromTithi(tithiNum: number, isShukla: boolean): number {
  const lunarDay = isShukla ? tithiNum - 1 : 14 + tithiNum; // 0..29
  return (1 - Math.cos((lunarDay / 30) * Math.PI * 2)) / 2;
}

function makeCell(date: Date, lat: number, lng: number, festDays: Set<string>, ekadashiDays: Set<string>): Cell {
  const { tithiNum, isShukla } = getTithiAtSunrise(date, lat, lng);
  return {
    date,
    tithiNum,
    isShukla,
    illum: illumFromTithi(tithiNum, isShukla),
    isPurnima: tithiNum === 15 && isShukla,
    isAmavasya: tithiNum === 15 && !isShukla,
    // Use the festival engine's Ekadashi days (kshaya-aware) rather than the
    // raw sunrise tithi, so a skipped Ekadashi (e.g. Dev Uthani) is still shown.
    isEkadashi: ekadashiDays.has(dateKey(date)),
    hasFestival: festDays.has(dateKey(date)),
  };
}

// Cache the heavy per-day computation so revisiting a month (toggling back and
// forth) is instant instead of recomputing all the astronomy each time.
const cellCache = new Map<string, Cell[]>();

function cachedCells(key: string, start: Date, end: Date, lat: number, lng: number): Cell[] {
  const cached = cellCache.get(key);
  if (cached) return cached;
  const fests = getFestivals(start, end, lat, lng);
  const festDays = new Set(fests.filter((f) => f.category !== 'vrat').map((f) => dateKey(f.date)));
  const ekadashiDays = new Set(fests.filter((f) => f.id === 'ekadashi').map((f) => dateKey(f.date)));
  const cells: Cell[] = [];
  let cur = new Date(start);
  while (cur <= end) {
    cells.push(makeCell(new Date(cur), lat, lng, festDays, ekadashiDays));
    cur = addDays(cur, 1);
  }
  cellCache.set(key, cells);
  if (cellCache.size > 48) cellCache.delete(cellCache.keys().next().value as string);
  return cells;
}

export default function CalendarScreen() {
  const router = useRouter();
  const { location } = useSettings();
  const today = useMemo(() => new Date(), []);
  const [mode, setMode] = useState<Mode>('hindu');
  // A date contained within the currently displayed period.
  const [anchor, setAnchor] = useState<Date>(() => new Date());

  const view = useMemo(() => {
    const { lat, lng } = location;

    if (mode === 'mixed') {
      const year = anchor.getFullYear();
      const month = anchor.getMonth();
      const first = new Date(year, month, 1);
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      const last = new Date(year, month, daysInMonth);
      const cells = cachedCells(`m|${lat},${lng}|${year}-${month}`, first, last, lat, lng);

      const lm = getLunarMonthRange(first, lat, lng);
      const lm2 = getLunarMonthRange(last, lat, lng);
      const masaLabel = lm.masa === lm2.masa ? lm.masa : `${lm.masa} – ${lm2.masa}`;
      return { title: monthYear(anchor), subtitle: masaLabel + ' Maas', leading: first.getDay(), cells, prev: () => setAnchor(new Date(year, month - 1, 1)), next: () => setAnchor(new Date(year, month + 1, 1)) };
    }

    // Hindu (lunar month) mode
    const { masa, start, end, nmStart, nmEnd } = getLunarMonthRange(anchor, lat, lng);
    const cells = cachedCells(`h|${lat},${lng}|${start.getTime()}`, start, end, lat, lng);
    const subtitle = `${dayMonth(start)} – ${dayMonth(end)} ${end.getFullYear()}`;
    return {
      title: `${masa} Maas`,
      subtitle,
      leading: start.getDay(),
      cells,
      // Anchor a day inside the adjacent lunation (relative to the new-moon
      // instants) so navigation never lands back on the same month.
      prev: () => setAnchor(new Date(nmStart.getTime() - 86400000)),
      next: () => setAnchor(new Date(nmEnd.getTime() + 86400000)),
    };
  }, [mode, anchor, location]);

  // Build aligned week rows (fixes the 7th-column wrap bug).
  const rows = useMemo(() => {
    const slots: (Cell | null)[] = [...Array(view.leading).fill(null), ...view.cells];
    while (slots.length % 7 !== 0) slots.push(null);
    const out: (Cell | null)[][] = [];
    for (let i = 0; i < slots.length; i += 7) out.push(slots.slice(i, i + 7));
    return out;
  }, [view]);

  const nav = (fn: () => void) => {
    fn();
  };

  return (
    <Screen>
      <ScreenHeader title="Calendar" subtitle="Panchang month view" />

      {/* Mode toggle */}
      <View style={styles.toggle}>
        {(['hindu', 'mixed'] as Mode[]).map((m) => {
          const active = mode === m;
          return (
            <Pressable
              key={m}
              style={[styles.toggleBtn, active && styles.toggleBtnActive]}
              onPress={() => setMode(m)}
            >
              <Ionicons
                name={m === 'hindu' ? 'moon' : 'calendar'}
                size={14}
                color={active ? colors.bg : colors.textMuted}
              />
              <Text style={[styles.toggleText, active && styles.toggleTextActive]}>
                {m === 'hindu' ? 'Hindu Maas' : 'English + Hindu'}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <GlassCard style={{ paddingHorizontal: spacing.md }}>
        {/* Period nav */}
        <View style={styles.navRow}>
          <Pressable onPress={() => nav(view.prev)} hitSlop={10} style={styles.navBtn}>
            <Ionicons name="chevron-back" size={20} color={colors.accent} />
          </Pressable>
          <Pressable onPress={() => setAnchor(new Date())} style={{ alignItems: 'center' }}>
            <Text style={styles.monthTitle}>{view.title}</Text>
            <Text style={styles.monthSub}>{view.subtitle}</Text>
          </Pressable>
          <Pressable onPress={() => nav(view.next)} hitSlop={10} style={styles.navBtn}>
            <Ionicons name="chevron-forward" size={20} color={colors.accent} />
          </Pressable>
        </View>

        {/* Weekday header */}
        <View style={styles.weekRow}>
          {WEEK.map((w, i) => (
            <Text key={i} style={[styles.weekday, (i === 0 || i === 6) && { color: colors.accentPink }]}>
              {w}
            </Text>
          ))}
        </View>

        {/* Grid — explicit rows of 7 */}
        {rows.map((row, ri) => (
          <View key={ri} style={styles.weekRowCells}>
            {row.map((c, ci) => {
              if (!c) return <View key={ci} style={styles.cell} />;
              const isToday = isSameDay(c.date, today);
              const special = c.isPurnima || c.isAmavasya;
              return (
                <Pressable
                  key={ci}
                  style={styles.cell}
                  onPress={() => router.push(`/day/${dateKey(c.date)}`)}
                >
                  <View style={[styles.cellInner, isToday && styles.cellToday]}>
                    {mode === 'hindu' ? (
                      <>
                        <MoonPhase size={20} illumination={c.illum} waxing={c.isShukla} glow={false} />
                        <Text style={[styles.tithiLabel, { color: c.isShukla ? colors.text : colors.textDim }]}>
                          {c.isShukla ? 'S' : 'K'}
                          {c.tithiNum}
                        </Text>
                        <Text style={styles.gregSmall}>{c.date.getDate()}</Text>
                      </>
                    ) : (
                      <>
                        <Text style={[styles.dayNum, isToday && styles.dayNumToday]}>{c.date.getDate()}</Text>
                        {special ? (
                          <MoonPhase size={15} illumination={c.illum} waxing={c.isShukla} glow={false} />
                        ) : (
                          <Text style={styles.tithiTiny}>
                            {c.isShukla ? 'S' : 'K'}
                            {c.tithiNum}
                          </Text>
                        )}
                      </>
                    )}
                    <View style={styles.dotRow}>
                      {c.hasFestival && <View style={[styles.dot, { backgroundColor: colors.accentPink }]} />}
                      {c.isEkadashi && <View style={[styles.dot, { backgroundColor: colors.accent }]} />}
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </View>
        ))}
      </GlassCard>

      {/* Legend */}
      <View style={styles.legend}>
        <Legend color={colors.accentPink} label="Festival" />
        <Legend color={colors.accent} label="Ekadashi" />
        <LegendText text={mode === 'hindu' ? 'Moon = tithi phase · S/K = Shukla/Krishna' : 'S/K = Shukla/Krishna tithi'} />
      </View>
      <Text style={styles.hint}>Tap any day for the full panchang ✦</Text>
    </Screen>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={styles.legendText}>{label}</Text>
    </View>
  );
}
function LegendText({ text }: { text: string }) {
  return <Text style={styles.legendText}>{text}</Text>;
}

const styles = StyleSheet.create({
  toggle: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: radius.pill,
    padding: 4,
    marginBottom: spacing.lg,
    gap: 4,
  },
  toggleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: radius.pill,
  },
  toggleBtnActive: { backgroundColor: colors.accent },
  toggleText: { ...type.label, color: colors.textMuted },
  toggleTextActive: { color: colors.bg, fontWeight: '700' },

  navRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing.sm },
  navBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(245,196,81,0.10)',
  },
  monthTitle: { ...type.h3, color: colors.text },
  monthSub: { ...type.caption, color: colors.accent, marginTop: 1 },

  weekRow: { flexDirection: 'row', marginTop: spacing.sm, marginBottom: spacing.xs },
  weekday: { flex: 1, textAlign: 'center', ...type.micro, color: colors.textMuted },

  weekRowCells: { flexDirection: 'row' },
  cell: { flex: 1, aspectRatio: 0.74, padding: 2 },
  cellInner: {
    flex: 1,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
  },
  cellToday: {
    backgroundColor: 'rgba(245,196,81,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(245,196,81,0.45)',
  },
  // Hindu mode
  tithiLabel: { ...type.micro, fontSize: 10, color: colors.text },
  gregSmall: { ...type.micro, fontSize: 8.5, color: colors.textFaint, letterSpacing: 0 },
  // Mixed mode
  dayNum: { ...type.title, color: colors.text },
  dayNumToday: { color: colors.accent },
  tithiTiny: { ...type.micro, fontSize: 9, color: colors.textFaint },

  dotRow: { flexDirection: 'row', gap: 3, height: 5, marginTop: 1 },
  dot: { width: 5, height: 5, borderRadius: 2.5 },

  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg, marginTop: spacing.lg, justifyContent: 'center' },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendText: { ...type.caption, color: colors.textMuted },
  hint: { ...type.caption, color: colors.textFaint, textAlign: 'center', marginTop: spacing.md },
});
