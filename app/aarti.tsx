import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CosmicBackground } from '../components/CosmicBackground';
import { colors, radius, spacing, type } from '../constants/theme';
import { CHANTS, type ChantKind } from '../lib/aarti';
import { useI18n } from '../lib/i18n';

type Filter = 'all' | ChantKind;
const FILTERS: Filter[] = ['all', 'aarti', 'mantra'];

export default function AartiScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  const [filter, setFilter] = useState<Filter>('all');

  const list = useMemo(() => (filter === 'all' ? CHANTS : CHANTS.filter((c) => c.kind === filter)), [filter]);

  return (
    <CosmicBackground>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={() => router.back()} hitSlop={10} style={styles.back}>
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{t('aarti.title')}</Text>
          <Text style={styles.subtitle}>{t('aarti.subtitle')}</Text>
        </View>
      </View>

      <View style={styles.filters}>
        {FILTERS.map((f) => {
          const active = f === filter;
          return (
            <Pressable key={f} onPress={() => setFilter(f)} style={[styles.chip, active && styles.chipActive]}>
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{t(`aarti.${f}`)}</Text>
            </Pressable>
          );
        })}
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: insets.bottom + 40 }}
        showsVerticalScrollIndicator={false}
      >
        {list.map((c) => (
          <Pressable key={c.id} style={styles.row} onPress={() => router.push(`/chant/${c.id}`)}>
            <Text style={styles.emoji}>{c.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle} numberOfLines={1}>{c.title}</Text>
              <Text style={styles.rowSub} numberOfLines={1}>
                {c.titleEn} · {c.deity}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={17} color={colors.textFaint} />
          </Pressable>
        ))}
        <Text style={styles.note}>{t('aarti.note')}</Text>
      </ScrollView>
    </CosmicBackground>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.md, paddingBottom: spacing.md },
  back: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.06)', alignItems: 'center', justifyContent: 'center' },
  title: { ...type.h2, color: colors.text },
  subtitle: { ...type.caption, color: colors.textMuted, marginTop: 1 },

  filters: { flexDirection: 'row', gap: spacing.sm, paddingHorizontal: spacing.lg, paddingBottom: spacing.md },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
  },
  chipActive: { backgroundColor: 'rgba(245,196,81,0.14)', borderColor: 'rgba(245,196,81,0.4)' },
  chipText: { ...type.label, color: colors.textMuted },
  chipTextActive: { color: colors.accent },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: 14,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
    marginBottom: spacing.sm,
  },
  emoji: { fontSize: 24 },
  rowTitle: { ...type.title, color: colors.text },
  rowSub: { ...type.caption, color: colors.textMuted, marginTop: 2 },

  note: { ...type.caption, color: colors.textFaint, marginTop: spacing.lg, textAlign: 'center', lineHeight: 18 },
});
