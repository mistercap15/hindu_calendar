import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { MoonPhase } from '../../components/MoonPhase';
import { Screen, ScreenHeader } from '../../components/Screen';
import { GlassCard } from '../../components/ui';
import { colors, radius, spacing, type } from '../../constants/theme';
import { useSettings } from '../../context/SettingsContext';
import { getFestivals } from '../../lib/festivals';
import { addDays, dayMonth, isSameDay, monthYear } from '../../lib/format';
import { useI18n } from '../../lib/i18n';
import { monthPageTarget } from '../../lib/month-pager';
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
  // True on the 2nd of two consecutive days that share a tithi at sunrise
  // (a vriddhi/adhika tithi — one longer than a solar day, so it repeats).
  vriddhi: boolean;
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
    vriddhi: false, // set while assembling the month (needs the previous day)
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
  let prev: Cell | null = null;
  while (cur <= end) {
    const cell = makeCell(new Date(cur), lat, lng, festDays, ekadashiDays);
    // Same tithi at two consecutive sunrises = vriddhi; flag the 2nd day so the
    // repeated label (e.g. two "K1"s) reads as intentional, not a duplicate.
    if (prev && prev.tithiNum === cell.tithiNum && prev.isShukla === cell.isShukla) {
      cell.vriddhi = true;
    }
    cells.push(cell);
    prev = cell;
    cur = addDays(cur, 1);
  }
  cellCache.set(key, cells);
  if (cellCache.size > 48) cellCache.delete(cellCache.keys().next().value as string);
  return cells;
}

function stepAnchor(anchor: Date, dir: 1 | -1, mode: Mode, lat: number, lng: number): Date {
  if (mode === 'mixed') return new Date(anchor.getFullYear(), anchor.getMonth() + dir, 1);
  const { nmStart, nmEnd } = getLunarMonthRange(anchor, lat, lng);
  return dir > 0 ? new Date(nmEnd.getTime() + 86400000) : new Date(nmStart.getTime() - 86400000);
}

function toRows(leading: number, cells: Cell[]): (Cell | null)[][] {
  const slots: (Cell | null)[] = [...Array(leading).fill(null), ...cells];
  while (slots.length % 7 !== 0) slots.push(null);
  const out: (Cell | null)[][] = [];
  for (let i = 0; i < slots.length; i += 7) out.push(slots.slice(i, i + 7));
  return out;
}

type PageModel = {
  page: number;
  title: string;
  subtitle: string;
  cells: Cell[];
  rows: (Cell | null)[][];
};

function buildPage(anchor: Date, mode: Mode, lat: number, lng: number, page: number): PageModel {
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
    return {
      page,
      title: monthYear(anchor),
      subtitle: masaLabel + ' Maas',
      cells,
      rows: toRows(first.getDay(), cells),
    };
  }

  const { masa, start, end } = getLunarMonthRange(anchor, lat, lng);
  const cells = cachedCells(`h|${lat},${lng}|${start.getTime()}`, start, end, lat, lng);
  return {
    page,
    title: `${masa} Maas`,
    subtitle: `${dayMonth(start)} – ${dayMonth(end)} ${end.getFullYear()}`,
    cells,
    rows: toRows(start.getDay(), cells),
  };
}

const PAGE_SPRING = { damping: 24, stiffness: 260, mass: 0.7, overshootClamping: true };

function MonthPage({
  page,
  width,
  position,
  active,
  children,
}: {
  page: number;
  width: number;
  position: SharedValue<number>;
  active: boolean;
  children: React.ReactNode;
}) {
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: (page - position.value) * width }],
  }));
  return (
    <Animated.View style={[active ? styles.pageActive : styles.pageSide, { width }, style]}>
      {children}
    </Animated.View>
  );
}

function MonthBody({
  page,
  mode,
  today,
  onOpenDay,
  onToday,
}: {
  page: PageModel;
  mode: Mode;
  today: Date;
  onOpenDay: (date: Date) => void;
  onToday: () => void;
}) {
  return (
    <View>
      <View style={styles.navRow}>
        <View style={styles.navSpacer} />
        <Pressable onPress={onToday} style={styles.titleHit}>
          <Text style={styles.monthTitle} numberOfLines={1}>
            {page.title}
          </Text>
          <Text style={styles.monthSub} numberOfLines={1}>
            {page.subtitle}
          </Text>
        </Pressable>
        <View style={styles.navSpacer} />
      </View>
      <View style={styles.weekRow}>
        {WEEK.map((w, i) => (
          <Text key={i} style={[styles.weekday, (i === 0 || i === 6) && { color: colors.accentPink }]}>
            {w}
          </Text>
        ))}
      </View>
      {page.rows.map((row, ri) => (
        <View key={ri} style={styles.weekRowCells}>
          {row.map((c, ci) => {
            if (!c) return <View key={ci} style={styles.cell} />;
            const isToday = isSameDay(c.date, today);
            const special = c.isPurnima || c.isAmavasya;
            return (
              <Pressable key={ci} style={styles.cell} onPress={() => onOpenDay(c.date)}>
                {/* dayBox hugs the content and carries its own padding, so the
                    today highlight never touches the moon or the dots. */}
                <View style={[styles.dayBox, isToday && styles.dayBoxToday]}>
                  {mode === 'hindu' ? (
                    <>
                      <MoonPhase size={18} illumination={c.illum} waxing={c.isShukla} glow={false} />
                      <Text style={[styles.tithiLabel, { color: c.isShukla ? colors.text : colors.textDim }]}>
                        {c.isShukla ? 'S' : 'K'}
                        {c.tithiNum}
                        {c.vriddhi && <Text style={styles.vriddhiMark}>+</Text>}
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
                          {c.vriddhi && <Text style={styles.vriddhiMark}>+</Text>}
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
    </View>
  );
}

export default function CalendarScreen() {
  // Page anchors live in a ref, so the compiler must not reuse an old page list.
  'use no memo';
  const router = useRouter();
  const { location } = useSettings();
  const { t } = useI18n();
  const today = useMemo(() => new Date(), []);
  const [mode, setMode] = useState<Mode>('hindu');
  const [center, setCenter] = useState(0);
  const [generation, setGeneration] = useState(0);
  const [pageWidth, setPageWidth] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);

  const position = useSharedValue(0);
  const widthSV = useSharedValue(0);
  const startPos = useSharedValue(0);
  const reduce = useSharedValue(false);
  const reveal = useSharedValue(1);

  const cacheRef = useRef(new Map<number, Date>([[0, new Date()]]));
  const modeRef = useRef(mode);
  const locRef = useRef(location);
  const resetKeyRef = useRef(`${mode}|${location.lat}|${location.lng}`);
  const pendingJump = useRef(false);
  modeRef.current = mode;
  locRef.current = location;

  useEffect(() => {
    reduce.value = reduceMotion;
  }, [reduce, reduceMotion]);

  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (alive) setReduceMotion(enabled);
    });
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => {
      alive = false;
      sub.remove();
    };
  }, []);

  const dateForPage = useCallback((page: number) => {
    const cache = cacheRef.current;
    const hit = cache.get(page);
    if (hit) return hit;
    let nearest = 0;
    let best = Number.POSITIVE_INFINITY;
    for (const key of cache.keys()) {
      const distance = Math.abs(key - page);
      if (distance < best) {
        best = distance;
        nearest = key;
      }
    }
    let cursor = cache.get(nearest) ?? new Date();
    const dir: 1 | -1 = page > nearest ? 1 : -1;
    const { lat, lng } = locRef.current;
    const currentMode = modeRef.current;
    for (let index = nearest; index !== page; index += dir) {
      cursor = stepAnchor(cursor, dir, currentMode, lat, lng);
      cache.set(index + dir, cursor);
    }
    return cursor;
  }, []);

  const resetKey = `${mode}|${location.lat}|${location.lng}`;
  if (resetKeyRef.current !== resetKey) {
    resetKeyRef.current = resetKey;
    const anchor = cacheRef.current.get(center) ?? new Date();
    cacheRef.current = new Map([[0, anchor]]);
    position.value = 0;
    if (center !== 0) setCenter(0);
  }

  const pages = [center - 1, center, center + 1].map((page) =>
    buildPage(dateForPage(page), mode, location.lat, location.lng, page),
  );

  useAnimatedReaction(
    () => Math.round(position.value),
    (next, prev) => {
      if (prev == null || next === prev) return;
      runOnJS(setCenter)(next);
    },
  );

  useLayoutEffect(() => {
    if (!pendingJump.current) return;
    pendingJump.current = false;
    position.value = 0;
    reveal.value = withTiming(1, { duration: 220 });
  }, [center, generation, position, reveal]);

  const revealStyle = useAnimatedStyle(() => ({ opacity: reveal.value }));

  const go = useCallback(
    (dir: 1 | -1) => {
      const target = Math.round(position.value) + dir;
      if (reduceMotion) {
        position.value = withTiming(target, { duration: 180, easing: Easing.out(Easing.cubic) });
      } else {
        position.value = withSpring(target, PAGE_SPRING);
      }
    },
    [position, reduceMotion],
  );

  const jumpToday = useCallback(() => {
    const showing = pages.find((page) => page.page === center);
    if (showing?.cells.some((cell) => isSameDay(cell.date, today))) return;
    cacheRef.current = new Map([[0, new Date(today.getTime())]]);
    reveal.value = 0;
    pendingJump.current = true;
    setCenter(0);
    setGeneration((value) => value + 1);
  }, [center, pages, reveal, today]);

  const openDay = useCallback(
    (date: Date) => {
      router.push(`/day/${dateKey(date)}`);
    },
    [router],
  );

  const onPagerLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const width = event.nativeEvent.layout.width;
      if (width > 0 && width !== pageWidth) {
        widthSV.value = width;
        setPageWidth(width);
      }
    },
    [pageWidth, widthSV],
  );

  const pan = Gesture.Pan()
    .activeOffsetX([-10, 10])
    .failOffsetY([-12, 12])
    .onStart(() => {
      startPos.value = position.value;
    })
    .onUpdate((event) => {
      const width = widthSV.value;
      if (width <= 0) return;
      position.value = startPos.value - event.translationX / width;
    })
    .onEnd((event) => {
      const target = monthPageTarget(startPos.value, position.value, event.velocityX);
      if (reduce.value) {
        position.value = withTiming(target, { duration: 180, easing: Easing.out(Easing.cubic) });
      } else {
        const width = widthSV.value || 1;
        position.value = withSpring(target, { ...PAGE_SPRING, velocity: -event.velocityX / width });
      }
    });

  const shown = pages.find((page) => page.page === center) ?? pages[1];

  return (
    <Screen>
      <ScreenHeader title={t('calendar.title')} subtitle={t('calendar.subtitle')} />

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
                {m === 'hindu' ? t('calendar.hinduMaas') : t('calendar.englishHindu')}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <GlassCard style={{ paddingHorizontal: spacing.md }}>
        <View style={styles.pagerClip} onLayout={onPagerLayout} collapsable={false}>
          {pageWidth > 0 ? (
            <GestureDetector gesture={pan}>
              <Animated.View key={generation} style={revealStyle}>
                {pages.map((page) => (
                  <MonthPage
                    key={page.page}
                    page={page.page}
                    width={pageWidth}
                    position={position}
                    active={page.page === center}
                  >
                    <MonthBody page={page} mode={mode} today={today} onOpenDay={openDay} onToday={jumpToday} />
                  </MonthPage>
                ))}
              </Animated.View>
            </GestureDetector>
          ) : (
            <MonthBody page={shown} mode={mode} today={today} onOpenDay={openDay} onToday={jumpToday} />
          )}
          <View pointerEvents="box-none" style={[styles.navRow, styles.navOverlay]}>
            <Pressable onPress={() => go(-1)} hitSlop={10} style={styles.navBtn} accessibilityRole="button">
              <Ionicons name="chevron-back" size={20} color={colors.accent} />
            </Pressable>
            <View pointerEvents="none" style={styles.titleHit} />
            <Pressable onPress={() => go(1)} hitSlop={10} style={styles.navBtn} accessibilityRole="button">
              <Ionicons name="chevron-forward" size={20} color={colors.accent} />
            </Pressable>
          </View>
        </View>
      </GlassCard>

      {/* Legend */}
      <View style={styles.legend}>
        <Legend color={colors.accentPink} label={t('calendar.festival')} />
        <Legend color={colors.accent} label={t('calendar.ekadashi')} />
        <LegendText text={mode === 'hindu' ? t('calendar.legendHindu') : t('calendar.legendMixed')} />
      </View>
      <Text style={styles.hint}>{t('calendar.hint')}</Text>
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

  pagerClip: { overflow: 'hidden' },
  pageActive: {},
  pageSide: { position: 'absolute', top: 0, left: 0 },
  navRow: { height: 58, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  navOverlay: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 2 },
  titleHit: { flex: 1, alignItems: 'center' },
  navSpacer: { width: 36, height: 36 },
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
  // A touch taller than the original 0.74: the highlight needs a few dp of its
  // own padding, and the old cell was exactly the height of its content.
  cell: { flex: 1, aspectRatio: 0.66, padding: 3, alignItems: 'center', justifyContent: 'center' },
  // The today highlight lives here, NOT on a flex:1 filler that fills the whole
  // cell — so it hugs the content with its own padding instead of butting up
  // against the moon above and the dots below.
  // NOTE: never add `overflow: 'hidden'` — on Android a rounded view with a
  // visible border clips its children away entirely (it blanked today's cell).
  dayBox: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
    paddingVertical: 3,
    paddingHorizontal: 7,
    borderRadius: 12,
    // Transparent border on every day, so today's border doesn't shift content.
    borderWidth: 1,
    borderColor: 'transparent',
  },
  dayBoxToday: {
    backgroundColor: 'rgba(245,196,81,0.12)',
    borderColor: 'rgba(245,196,81,0.45)',
  },
  // Hindu mode
  tithiLabel: { ...type.micro, fontSize: 10, color: colors.text },
  gregSmall: { ...type.micro, fontSize: 8.5, color: colors.textFaint, letterSpacing: 0 },
  // Mixed mode
  dayNum: { ...type.title, color: colors.text },
  dayNumToday: { color: colors.accent },
  tithiTiny: { ...type.micro, fontSize: 9, color: colors.textFaint },
  vriddhiMark: { color: colors.accent, fontWeight: '700' },

  dotRow: { flexDirection: 'row', gap: 3, height: 5, marginTop: 1 },
  dot: { width: 5, height: 5, borderRadius: 2.5 },

  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg, marginTop: spacing.lg, justifyContent: 'center' },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendText: { ...type.caption, color: colors.textMuted },
  hint: { ...type.caption, color: colors.textFaint, textAlign: 'center', marginTop: spacing.md },
});
