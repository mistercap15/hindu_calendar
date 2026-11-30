import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { FestivalIcon } from '../../components/FestivalIcon';
import { useTabBarClearance } from '../../components/FloatingTabBar';
import { Screen, ScreenHeader } from '../../components/Screen';
import { GlassCard, Pill } from '../../components/ui';
import { colors, radius, spacing, type } from '../../constants/theme';
import { useSettings } from '../../context/SettingsContext';
import { useNow } from '../../hooks/useNow';
import { useFestivals } from '../../hooks/useFestivals';
import { FestivalCategory } from '../../lib/festivals';
import { addDays, dayMonth, relativeDay, startOfDay } from '../../lib/format';
import { useI18n } from '../../lib/i18n';

type Filter = 'all' | 'major' | 'vrat' | 'jayanti';
const EMPTY: import('../../lib/festivals').FestivalOccurrence[] = [];
const FILTERS: Filter[] = ['all', 'major', 'vrat', 'jayanti'];

const catTone: Record<FestivalCategory, 'good' | 'bad' | 'neutral' | 'gold'> = {
  major: 'gold',
  vrat: 'good',
  jayanti: 'neutral',
  regional: 'neutral',
  solar: 'gold',
};

export default function FestivalsScreen() {
  const router = useRouter();
  const { location } = useSettings();
  const { t } = useI18n();
  const now = useNow();
  const dayStart = startOfDay(now).getTime();
  const [filter, setFilter] = useState<Filter>('all');
  const clearance = useTabBarClearance();

  const dates = useMemo(() => {
    const start = new Date(dayStart);
    return { start, end: addDays(start, 400) };
  }, [dayStart]);
  const loaded = useFestivals(dates.start, dates.end, location.lat, location.lng);
  const occurrences = loaded ?? EMPTY;

  const filtered = useMemo(() => {
    if (filter === 'all') return occurrences;
    if (filter === 'major') return occurrences.filter((o) => o.category === 'major' || o.category === 'solar' || o.category === 'regional');
    return occurrences.filter((o) => o.category === filter);
  }, [occurrences, filter]);

  const featured = occurrences.find((o) => o.category === 'major' || o.category === 'jayanti');

  return (
    <Screen scroll={false}>
      <FlatList
        data={filtered}
        keyExtractor={o => `${o.id}-${o.date.getTime()}`}
        contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: clearance }}
        initialNumToRender={8}
        maxToRenderPerBatch={6}
        windowSize={5}
        ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
        ListHeaderComponent={<>

      <ScreenHeader title={t('festivals.title')} subtitle={t('festivals.subtitle')} />

      {/* Featured */}
      {featured && (
        <Pressable onPress={() => router.push({ pathname: '/festival/[id]', params: { id: featured.id, date: String(featured.date.getTime()) } })}>
          <LinearGradient
            colors={['rgba(255,92,138,0.28)', 'rgba(157,78,221,0.18)', 'rgba(255,122,26,0.12)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.featured}
          >
            <Text style={styles.featuredLabel}>{t('festivals.nextBig')}</Text>
            <View style={styles.featuredRow}>
              <FestivalIcon id={featured.id} emoji={featured.emoji} size={56} />
              <View style={{ flex: 1 }}>
                <Text style={styles.featuredName}>{featured.name}</Text>
                <Text style={styles.featuredDate}>
                  {dayMonth(featured.date)} · {relativeDay(featured.date)}
                </Text>
              </View>
            </View>
            <Text style={styles.featuredDesc}>{featured.description}</Text>
          </LinearGradient>
        </Pressable>
      )}

      {/* Filters */}
      <View style={styles.filterRow}>
        {FILTERS.map((f) => {
          const active = filter === f;
          return (
            <Pressable
              key={f}
              onPress={() => setFilter(f)}
              style={[styles.filterChip, active && styles.filterChipActive]}
            >
              <Text style={[styles.filterText, active && styles.filterTextActive]}>{t(`festivals.${f}`)}</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={{ height: spacing.md }} />
      </>}
      ListEmptyComponent={loaded ? <Text style={styles.empty}>{t('festivals.empty')}</Text> : <ActivityIndicator style={{ marginTop: spacing.xl }} color={colors.accent} accessibilityLabel="Loading festivals" />}
      renderItem={({ item: o }) => (
          <Pressable onPress={() => router.push({ pathname: '/festival/[id]', params: { id: o.id, date: String(o.date.getTime()) } })}>
            <GlassCard style={styles.item}>
              <View style={styles.dateBadge}>
                <Text style={styles.dateBadgeDay}>{o.date.getDate()}</Text>
                <Text style={styles.dateBadgeMon}>
                  {o.date.toLocaleDateString([], { month: 'short' }).toUpperCase()}
                </Text>
              </View>
              <FestivalIcon id={o.id} emoji={o.emoji} size={38} />
              <View style={{ flex: 1 }}>
                <Text style={styles.itemName} numberOfLines={1}>
                  {o.name}
                </Text>
                <Text style={styles.itemRel}>
                  {relativeDay(o.date)}
                  {o.deity ? ` · ${o.deity}` : ''}
                </Text>
              </View>
              <Pill label={o.category} tone={catTone[o.category]} />
            </GlassCard>
          </Pressable>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  featured: {
    borderRadius: radius.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: 'rgba(255,92,138,0.3)',
    marginBottom: spacing.lg,
  },
  featuredLabel: { ...type.micro, color: colors.accentPink },
  featuredRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.sm },
  featuredEmoji: { fontSize: 44 },
  featuredName: { ...type.h1, fontSize: 26, color: colors.text },
  featuredDate: { ...type.title, color: colors.accent, marginTop: 2 },
  featuredDesc: { ...type.body, color: colors.textDim, marginTop: spacing.md, lineHeight: 21 },

  filterRow: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
  },
  filterChipActive: { backgroundColor: 'rgba(245,196,81,0.16)', borderColor: 'rgba(245,196,81,0.4)' },
  filterText: { ...type.label, color: colors.textMuted },
  filterTextActive: { color: colors.accent },

  item: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  dateBadge: {
    width: 46,
    height: 46,
    borderRadius: radius.md,
    backgroundColor: 'rgba(245,196,81,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(245,196,81,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateBadgeDay: { ...type.h3, color: colors.accent, lineHeight: 22 },
  dateBadgeMon: { ...type.micro, fontSize: 9, color: colors.textMuted },
  itemEmoji: { fontSize: 26 },
  itemName: { ...type.title, color: colors.text },
  itemRel: { ...type.caption, color: colors.textMuted, marginTop: 2 },
  empty: { ...type.body, color: colors.textMuted, textAlign: 'center', marginTop: spacing.xl },
});
