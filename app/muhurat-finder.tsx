import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CosmicBackground } from '../components/CosmicBackground';
import { colors, radius, spacing, type } from '../constants/theme';
import { useSettings } from '../context/SettingsContext';
import { formatTime, longDate } from '../lib/format';
import { useI18n } from '../lib/i18n';
import { ACTIVITIES, findMuhurats, getActivity, type Rating } from '../lib/muhurat-finder';

const SCAN_DAYS = 30;

const RATING_COLOR: Record<Rating, string> = {
  excellent: '#3FB984',
  good: '#8BC34A',
  fair: '#F5C451',
  neutral: '#9A7B3A',
  avoid: '#C9184A',
};

const RANK: Record<Rating, number> = { excellent: 0, good: 1, fair: 2, neutral: 3, avoid: 4 };

export default function MuhuratFinder() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { location } = useSettings();
  const { t } = useI18n();
  const [activityId, setActivityId] = useState(ACTIVITIES[0].id);
  const [onlyGood, setOnlyGood] = useState(true);

  const activity = getActivity(activityId);
  const results = useMemo(
    () => findMuhurats(activityId, new Date(), SCAN_DAYS, location.lat, location.lng),
    [activityId, location.lat, location.lng],
  );

  const best = useMemo(() => {
    const rated = results.filter((r) => r.windows.length > 0);
    return [...rated].sort((a, b) => RANK[a.rating] - RANK[b.rating] || a.date.getTime() - b.date.getTime())[0];
  }, [results]);

  const shown = onlyGood ? results.filter((r) => r.rating !== 'avoid' && r.rating !== 'neutral') : results;

  return (
    <CosmicBackground>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={() => router.back()} hitSlop={10} style={styles.back}>
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{t('finder.title')}</Text>
          <Text style={styles.subtitle}>{location.name} · {SCAN_DAYS} {t('finder.days')}</Text>
        </View>
      </View>

      {/* Activity chips — must not shrink, or the row gets clipped vertically */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
        style={styles.chipsScroll}
      >
        {ACTIVITIES.map((a) => {
          const active = a.id === activityId;
          return (
            <Pressable key={a.id} onPress={() => setActivityId(a.id)} style={[styles.chip, active && styles.chipActive]}>
              <Text style={styles.chipEmoji}>{a.emoji}</Text>
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{a.name}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: insets.bottom + 40 }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.activityDesc}>{activity.desc}</Text>

        {/* Best pick */}
        {best && (
          <View style={styles.bestCard}>
            <View style={styles.bestBadge}>
              <Ionicons name="star" size={13} color="#0B0712" />
              <Text style={styles.bestBadgeText}>{t('finder.bestUpcoming')}</Text>
            </View>
            <Text style={styles.bestDate}>{longDate(best.date)}</Text>
            <Text style={styles.bestMeta}>
              {best.nakshatra} · {best.tithi}
            </Text>
            <View style={styles.bestWindows}>
              {best.windows.slice(0, 4).map((w) => (
                <View key={w.name + w.start.toISOString()} style={styles.bestWin}>
                  <Text style={styles.bestWinName}>{w.name}</Text>
                  <Text style={styles.bestWinTime}>{formatTime(w.start)}–{formatTime(w.end)}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Filter toggle */}
        <Pressable style={styles.filterRow} onPress={() => setOnlyGood((s) => !s)}>
          <Ionicons name={onlyGood ? 'checkbox' : 'square-outline'} size={18} color={colors.accent} />
          <Text style={styles.filterText}>{t('finder.onlyFavourable')}</Text>
        </Pressable>

        {/* Day list */}
        {shown.map((r) => {
          const color = RATING_COLOR[r.rating];
          return (
            <View key={r.date.toISOString()} style={styles.dayCard}>
              <View style={styles.dayHead}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.dayDate}>{longDate(r.date)}</Text>
                  <Text style={styles.dayMeta}>
                    {r.vara} · {r.nakshatra} · {r.tithi}
                  </Text>
                </View>
                <View style={[styles.ratingBadge, { backgroundColor: color + '22', borderColor: color + '66' }]}>
                  <Text style={[styles.ratingText, { color }]}>{t(`finder.${r.rating}`)}</Text>
                </View>
              </View>

              {r.rating === 'avoid' ? (
                <Text style={styles.avoidReason}>{r.reasons[0]}</Text>
              ) : r.windows.length > 0 ? (
                <View style={styles.winWrap}>
                  {r.windows.map((w) => (
                    <View key={w.name + w.start.toISOString()} style={styles.winChip}>
                      <Text style={styles.winName}>{w.name}</Text>
                      <Text style={styles.winTime}>{formatTime(w.start)}–{formatTime(w.end)}</Text>
                    </View>
                  ))}
                </View>
              ) : (
                <Text style={styles.avoidReason}>No auspicious windows remaining today.</Text>
              )}
            </View>
          );
        })}

        <Text style={styles.note}>
          A simplified electional guide based on the day’s nakshatra, weekday, tithi and choghadiya. For weddings and
          major ceremonies, please confirm the muhurat with a qualified pandit.
        </Text>
      </ScrollView>
    </CosmicBackground>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.md, paddingBottom: spacing.md },
  back: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.06)', alignItems: 'center', justifyContent: 'center' },
  title: { ...type.h2, color: colors.text },
  subtitle: { ...type.caption, color: colors.textMuted, marginTop: 1 },

  chipsScroll: { flexGrow: 0, flexShrink: 0 },
  chips: { paddingHorizontal: spacing.lg, gap: spacing.sm, paddingBottom: spacing.md, alignItems: 'center' },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
  },
  chipActive: { backgroundColor: 'rgba(245,196,81,0.14)', borderColor: 'rgba(245,196,81,0.4)' },
  chipEmoji: { fontSize: 15 },
  chipText: { ...type.label, color: colors.textMuted },
  chipTextActive: { color: colors.accent },

  activityDesc: { ...type.body, color: colors.textDim, marginBottom: spacing.md },

  bestCard: {
    borderRadius: radius.lg,
    padding: spacing.lg,
    backgroundColor: 'rgba(63,185,132,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(63,185,132,0.35)',
  },
  bestBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', backgroundColor: '#3FB984', paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999 },
  bestBadgeText: { ...type.micro, color: '#0B0712', fontWeight: '800', letterSpacing: 0.6 },
  bestDate: { ...type.h3, color: colors.text, marginTop: spacing.sm },
  bestMeta: { ...type.caption, color: colors.textDim, marginTop: 2 },
  bestWindows: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: spacing.md },
  bestWin: { backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6 },
  bestWinName: { ...type.label, color: colors.text },
  bestWinTime: { ...type.micro, color: colors.textMuted, marginTop: 1, fontVariant: ['tabular-nums'] },

  filterRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: spacing.lg, marginBottom: spacing.sm },
  filterText: { ...type.label, color: colors.textDim },

  dayCard: {
    borderRadius: radius.lg,
    padding: spacing.md,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
    marginTop: spacing.sm,
  },
  dayHead: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  dayDate: { ...type.title, color: colors.text },
  dayMeta: { ...type.caption, color: colors.textMuted, marginTop: 2 },
  ratingBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, borderWidth: 1 },
  ratingText: { ...type.micro, fontWeight: '800', letterSpacing: 0.4 },

  winWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: spacing.md },
  winChip: { backgroundColor: 'rgba(245,196,81,0.10)', borderWidth: 1, borderColor: 'rgba(245,196,81,0.22)', borderRadius: 9, paddingHorizontal: 9, paddingVertical: 5, alignItems: 'center' },
  winName: { ...type.caption, color: colors.accent, fontWeight: '700' },
  winTime: { ...type.micro, color: colors.textMuted, marginTop: 1, fontVariant: ['tabular-nums'] },

  avoidReason: { ...type.caption, color: colors.textMuted, marginTop: spacing.sm, fontStyle: 'italic' },

  note: { ...type.caption, color: colors.textFaint, marginTop: spacing.xl, lineHeight: 18, textAlign: 'center' },
});
