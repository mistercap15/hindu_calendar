import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CosmicBackground } from '../components/CosmicBackground';
import { DetailRow, Divider, GlassCard, SectionLabel } from '../components/ui';
import { colors, radius, spacing, type } from '../constants/theme';
import { useSettings } from '../context/SettingsContext';
import { longDate } from '../lib/format';
import { computeGrahas } from '../lib/grahas';
import { chandraBala, computeKundli, taraBala } from '../lib/kundli';
import { NAKSHATRAS, RASIS } from '../lib/panchang-data';

const toneColor = { good: '#3FB984', mixed: '#F5C451', bad: '#C9184A' } as const;

export default function TransitScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { birth } = useSettings();
  const now = useMemo(() => new Date(), []);

  const data = useMemo(() => {
    if (!birth) return null;
    const birthK = computeKundli(new Date(birth.dateISO), birth.lat, birth.lng);
    const moonNow = computeGrahas(now).find((g) => g.name === 'Moon')!;
    return {
      birthMoonRashi: birthK.moonRashi,
      birthNakshatra: birthK.moonNakshatra,
      todayMoonRashi: moonNow.rashi,
      todayNakshatra: moonNow.nakshatra,
      chandra: chandraBala(birthK.moonRashi, moonNow.rashi),
      tara: taraBala(birthK.moonNakshatra, moonNow.nakshatra),
    };
  }, [birth, now]);

  return (
    <CosmicBackground>
      <View style={[styles.topBar, { paddingTop: insets.top + 6 }]}>
        <Pressable onPress={() => router.back()} hitSlop={10} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </Pressable>
        <Text style={styles.topTitle}>Daily Transit</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: insets.bottom + 48 }}
        showsVerticalScrollIndicator={false}
      >
        {!data ? (
          <GlassCard highlight style={{ alignItems: 'center', paddingVertical: spacing.xxl }}>
            <Ionicons name="moon" size={36} color={colors.accent} />
            <Text style={styles.emptyTitle}>Set up your birth details</Text>
            <Text style={styles.emptyText}>
              Your daily transit (Chandra Bala & Tara Bala) is based on your janma rashi and nakshatra.
            </Text>
            <Pressable style={styles.setupBtn} onPress={() => router.push('/kundli')}>
              <Text style={styles.setupText}>Create Kundli</Text>
            </Pressable>
          </GlassCard>
        ) : (
          <>
            <Text style={styles.dateLine}>{longDate(now)}</Text>

            {/* Overall */}
            <LinearGradient
              colors={
                data.chandra.quality === 'good' && data.tara.quality === 'good'
                  ? ['rgba(63,185,132,0.25)', 'rgba(63,185,132,0.08)']
                  : data.chandra.quality === 'bad' && data.tara.quality === 'bad'
                    ? ['rgba(201,24,74,0.22)', 'rgba(201,24,74,0.08)']
                    : ['rgba(245,196,81,0.18)', 'rgba(157,78,221,0.08)']
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.overall}
            >
              <Text style={styles.overallLabel}>YOUR DAY AT A GLANCE</Text>
              <Text style={styles.overallText}>
                {data.chandra.quality === 'good' && data.tara.quality === 'good'
                  ? 'A favourable day — the Moon and stars support you. Good for important work.'
                  : data.chandra.quality === 'bad' && data.tara.quality === 'bad'
                    ? 'A guarded day — postpone major decisions and stay grounded.'
                    : 'A mixed day — proceed mindfully and lean on your strengths.'}
              </Text>
            </LinearGradient>

            {/* Chandra Bala */}
            <SectionLabel>Chandra Bala · Moon Strength</SectionLabel>
            <GlassCard style={styles.balaCard}>
              <View style={[styles.balaDot, { backgroundColor: toneColor[data.chandra.quality] }]} />
              <View style={{ flex: 1 }}>
                <Text style={styles.balaName}>
                  Moon in the {ordinal(data.chandra.house)} from your sign
                </Text>
                <Text style={styles.balaNote}>{data.chandra.note}</Text>
              </View>
              <Text style={[styles.balaTag, { color: toneColor[data.chandra.quality] }]}>
                {data.chandra.quality === 'good' ? 'Favourable' : 'Weak'}
              </Text>
            </GlassCard>

            {/* Tara Bala */}
            <SectionLabel>Tara Bala · Star Strength</SectionLabel>
            <GlassCard style={styles.balaCard}>
              <View style={[styles.balaDot, { backgroundColor: toneColor[data.tara.quality] }]} />
              <View style={{ flex: 1 }}>
                <Text style={styles.balaName}>{data.tara.name} Tara</Text>
                <Text style={styles.balaNote}>{data.tara.meaning}</Text>
              </View>
              <Text style={[styles.balaTag, { color: toneColor[data.tara.quality] }]}>
                {data.tara.quality === 'good' ? 'Good' : data.tara.quality === 'bad' ? 'Caution' : 'Mixed'}
              </Text>
            </GlassCard>

            {/* Details */}
            <SectionLabel>Today vs Your Birth Star</SectionLabel>
            <GlassCard>
              <DetailRow label="Your Rashi (Moon)" value={`${RASIS[data.birthMoonRashi].symbol} ${RASIS[data.birthMoonRashi].name}`} />
              <Divider />
              <DetailRow label="Your Nakshatra" value={NAKSHATRAS[data.birthNakshatra].name} />
              <Divider />
              <DetailRow label="Moon today" value={`${RASIS[data.todayMoonRashi].symbol} ${RASIS[data.todayMoonRashi].name}`} accent={colors.accent} />
              <Divider />
              <DetailRow label="Nakshatra today" value={NAKSHATRAS[data.todayNakshatra].name} />
            </GlassCard>

            <Text style={styles.disclaimer}>
              Computed from the Moon’s transit relative to your birth star — not a prediction. Sidereal (Lahiri)
              positions, ~1° accuracy.
            </Text>
          </>
        )}
      </ScrollView>
    </CosmicBackground>
  );
}

function ordinal(n: number) {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
  backBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.06)', alignItems: 'center', justifyContent: 'center' },
  topTitle: { ...type.title, color: colors.text },

  emptyTitle: { ...type.h3, color: colors.text, marginTop: spacing.md },
  emptyText: { ...type.body, color: colors.textDim, textAlign: 'center', marginTop: spacing.sm, lineHeight: 21 },
  setupBtn: { marginTop: spacing.lg, paddingHorizontal: spacing.xl, paddingVertical: 12, borderRadius: radius.md, backgroundColor: colors.accent },
  setupText: { ...type.title, color: colors.bg, fontWeight: '700' },

  dateLine: { ...type.label, color: colors.textMuted, textAlign: 'center', marginVertical: spacing.md },
  overall: { borderRadius: radius.lg, padding: spacing.xl, borderWidth: 1, borderColor: 'rgba(245,196,81,0.18)' },
  overallLabel: { ...type.micro, color: colors.accent },
  overallText: { ...type.h3, color: colors.text, marginTop: spacing.sm, lineHeight: 26, fontWeight: '600' },

  balaCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  balaDot: { width: 10, height: 10, borderRadius: 5 },
  balaName: { ...type.title, color: colors.text },
  balaNote: { ...type.caption, color: colors.textMuted, marginTop: 2 },
  balaTag: { ...type.label },
  disclaimer: { ...type.caption, color: colors.textFaint, marginTop: spacing.lg, lineHeight: 17, textAlign: 'center' },
});
