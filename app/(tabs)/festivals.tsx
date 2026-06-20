import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Screen, ScreenHeader } from '../../components/Screen';
import { GlassCard, Pill } from '../../components/ui';
import { colors, radius, spacing, type } from '../../constants/theme';
import { useSettings } from '../../context/SettingsContext';
import { FestivalCategory, getFestivals } from '../../lib/festivals';
import { addDays, dayMonth, relativeDay } from '../../lib/format';
import { dateKey } from './index';

type Filter = 'all' | 'major' | 'vrat' | 'jayanti';
const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'major', label: 'Festivals' },
  { key: 'vrat', label: 'Vrats' },
  { key: 'jayanti', label: 'Jayanti' },
];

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
  const [filter, setFilter] = useState<Filter>('all');

  const occurrences = useMemo(() => {
    const start = new Date();
    return getFestivals(start, addDays(start, 200), location.lat, location.lng);
  }, [location.lat, location.lng]);

  const filtered = useMemo(() => {
    if (filter === 'all') return occurrences;
    if (filter === 'major') return occurrences.filter((o) => o.category === 'major' || o.category === 'solar');
    return occurrences.filter((o) => o.category === filter);
  }, [occurrences, filter]);

  const featured = occurrences.find((o) => o.category === 'major' || o.category === 'jayanti');

  return (
    <Screen>
      <ScreenHeader title="Festivals" subtitle="Upcoming tyohaar & vrats" />

      {/* Featured */}
      {featured && (
        <Pressable onPress={() => router.push(`/day/${dateKey(featured.date)}`)}>
          <LinearGradient
            colors={['rgba(255,92,138,0.28)', 'rgba(157,78,221,0.18)', 'rgba(255,122,26,0.12)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.featured}
          >
            <Text style={styles.featuredLabel}>NEXT BIG CELEBRATION</Text>
            <View style={styles.featuredRow}>
              <Text style={styles.featuredEmoji}>{featured.emoji}</Text>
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
          const active = filter === f.key;
          return (
            <Pressable
              key={f.key}
              onPress={() => setFilter(f.key)}
              style={[styles.filterChip, active && styles.filterChipActive]}
            >
              <Text style={[styles.filterText, active && styles.filterTextActive]}>{f.label}</Text>
            </Pressable>
          );
        })}
      </View>

      {/* List */}
      <View style={{ gap: spacing.md, marginTop: spacing.md }}>
        {filtered.map((o, i) => (
          <Pressable key={`${o.id}-${i}`} onPress={() => router.push(`/day/${dateKey(o.date)}`)}>
            <GlassCard style={styles.item}>
              <View style={styles.dateBadge}>
                <Text style={styles.dateBadgeDay}>{o.date.getDate()}</Text>
                <Text style={styles.dateBadgeMon}>
                  {o.date.toLocaleDateString([], { month: 'short' }).toUpperCase()}
                </Text>
              </View>
              <Text style={styles.itemEmoji}>{o.emoji}</Text>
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
        ))}
        {filtered.length === 0 && <Text style={styles.empty}>No events in this window.</Text>}
      </View>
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
