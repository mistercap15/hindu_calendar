import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BottomSheet } from '../../components/BottomSheet';
import { Screen, ScreenHeader } from '../../components/Screen';
import { SolarSystem3D } from '../../components/SolarSystem3D';
import { DetailRow, Divider, GlassCard, Pill, SectionLabel } from '../../components/ui';
import { colors, radius, spacing, type } from '../../constants/theme';
import { GRAHA_DETAILS } from '../../lib/graha-details';
import { computeGrahas, GRAHA_META, GrahaPosition } from '../../lib/grahas';
import { useI18n } from '../../lib/i18n';
import { NAKSHATRAS, RASIS } from '../../lib/panchang-data';

export default function CosmosScreen() {
  const router = useRouter();
  const { t } = useI18n();
  const now = useMemo(() => new Date(), []);
  const grahas = useMemo(() => computeGrahas(now), [now]);
  const [selected, setSelected] = useState<GrahaPosition | null>(null);

  return (
    <Screen>
      <ScreenHeader title={t('cosmos.title')} subtitle={t('cosmos.subtitle')} />

      {/* 3D solar system */}
      <GlassCard highlight style={{ padding: 0, overflow: 'hidden' }}>
        <SolarSystem3D height={300} />
        <View style={styles.caption}>
          <View style={styles.earthDot} />
          <Text style={styles.captionText}>Earth — you are here · drag to rotate · pinch to zoom</Text>
        </View>
      </GlassCard>
      <Text style={styles.hint}>
        The physical solar system — Sun, planets & Moon at their real positions today. Of the 9 grahas, the Moon orbits
        Earth, and Rahu & Ketu are its shadow nodes (below) ✦
      </Text>

      {/* Quick links */}
      <View style={styles.links}>
        <Pressable style={styles.linkBtn} onPress={() => router.push('/kundli')}>
          <Ionicons name="grid" size={18} color={colors.accent} />
          <Text style={styles.linkText}>{t('cosmos.kundli')}</Text>
        </Pressable>
        <Pressable style={styles.linkBtn} onPress={() => router.push('/transit')}>
          <Ionicons name="pulse" size={18} color={colors.accent} />
          <Text style={styles.linkText}>{t('cosmos.dailyTransit')}</Text>
        </Pressable>
      </View>

      {/* Graha positions */}
      <SectionLabel right={<Text style={styles.tapHint}>tap for details</Text>}>Navagraha · Positions Now</SectionLabel>
      <GlassCard style={{ paddingVertical: spacing.xs }}>
        {grahas.map((g, i) => {
          const meta = GRAHA_META[g.name];
          return (
            <Pressable key={g.name} onPress={() => setSelected(g)} style={[styles.row, i < grahas.length - 1 && styles.rowBorder]}>
              <Text style={[styles.symbol, { color: meta.color }]}>{meta.symbol}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.gName}>
                  {g.name} <Text style={styles.gSan}>· {meta.sanskrit}</Text>
                </Text>
                <Text style={styles.gNak}>
                  {NAKSHATRAS[g.nakshatra].name} · pada {g.pada}
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 3 }}>
                <Text style={styles.gRasi}>
                  {RASIS[g.rashi].symbol} {RASIS[g.rashi].name} {Math.floor(g.degInRashi)}°
                </Text>
                {g.retrograde && <Pill label="Retrograde" tone="bad" />}
              </View>
              <Ionicons name="chevron-forward" size={16} color={colors.textFaint} />
            </Pressable>
          );
        })}
      </GlassCard>

      <Text style={styles.disclaimer}>
        Sidereal (Lahiri) positions computed from orbital elements — accurate to about a degree, ideal for rashi &
        nakshatra. For precise jyotish, cross-check with an ephemeris.
      </Text>

      <GrahaSheet graha={selected} onClose={() => setSelected(null)} />
    </Screen>
  );
}

function GrahaSheet({ graha, onClose }: { graha: GrahaPosition | null; onClose: () => void }) {
  // Keep last graha during the close animation so content doesn't blank out.
  const [shown, setShown] = useState<GrahaPosition | null>(graha);
  React.useEffect(() => {
    if (graha) setShown(graha);
  }, [graha]);

  const g = shown;
  const meta = g ? GRAHA_META[g.name] : null;
  const d = g ? GRAHA_DETAILS[g.name] : null;

  return (
    <BottomSheet visible={!!graha} onClose={onClose} title={g ? g.name : ''}>
      {g && meta && d && (
        <ScrollView style={{ maxHeight: 480 }} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.shHeader}>
            <Text style={[styles.shSymbol, { color: meta.color }]}>{meta.symbol}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.shSan}>{meta.sanskrit}</Text>
              <Text style={styles.shNature}>{d.nature}</Text>
            </View>
          </View>

          {/* Today */}
          <View style={styles.shToday}>
            <Text style={styles.shTodayLabel}>POSITION NOW</Text>
            <Text style={styles.shTodayVal}>
              {RASIS[g.rashi].symbol} {RASIS[g.rashi].name} {g.degInRashi.toFixed(1)}° · {NAKSHATRAS[g.nakshatra].name} pada{' '}
              {g.pada}
              {g.retrograde ? '  ↺ Retrograde' : ''}
            </Text>
          </View>

          {/* Signifies */}
          <Text style={styles.shKarakaLabel}>Signifies (Karaka)</Text>
          <Text style={styles.shKaraka}>{d.karaka}</Text>

          {/* Attributes */}
          <View style={styles.shCard}>
            <DetailRow label="Deity" value={d.deity} />
            <Divider />
            <DetailRow label="Day" value={d.day} />
            <Divider />
            <DetailRow label="Direction" value={d.direction} />
            <Divider />
            <DetailRow label="Colour" value={d.color} />
            <Divider />
            <DetailRow label="Gemstone" value={d.gem} accent={colors.accent} />
            <Divider />
            <DetailRow label="Metal" value={d.metal} />
            <Divider />
            <DetailRow label="Mahadasha" value={`${d.dasha} years`} />
          </View>

          {/* Mantra */}
          <View style={styles.shMantra}>
            <Text style={styles.shMantraLabel}>BEEJ MANTRA</Text>
            <Text style={styles.shMantraText}>{d.mantra}</Text>
          </View>

          <Text style={styles.shDesc}>{d.description}</Text>
          <View style={{ height: spacing.lg }} />
        </ScrollView>
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  caption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.06)',
  },
  earthDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: '#4f8ff5', borderWidth: 1, borderColor: '#6fd6ff' },
  captionText: { ...type.caption, color: colors.textDim },
  hint: { ...type.caption, color: colors.textFaint, textAlign: 'center', marginTop: spacing.sm, lineHeight: 17 },

  links: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.lg },
  linkBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: radius.md,
    backgroundColor: 'rgba(245,196,81,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(245,196,81,0.25)',
  },
  linkText: { ...type.title, color: colors.accent },

  tapHint: { ...type.caption, color: colors.textFaint },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: 11 },
  rowBorder: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(255,255,255,0.06)' },
  symbol: { fontSize: 22, width: 26, textAlign: 'center' },
  gName: { ...type.title, color: colors.text },
  gSan: { ...type.caption, color: colors.textMuted },
  gNak: { ...type.caption, color: colors.textMuted, marginTop: 1 },
  gRasi: { ...type.label, color: colors.textDim },
  disclaimer: { ...type.caption, color: colors.textFaint, marginTop: spacing.lg, lineHeight: 17, textAlign: 'center' },

  // Graha sheet
  shHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.lg },
  shSymbol: { fontSize: 40, width: 48, textAlign: 'center' },
  shSan: { ...type.h3, color: colors.text },
  shNature: { ...type.caption, color: colors.accent, marginTop: 2 },
  shToday: {
    backgroundColor: 'rgba(245,196,81,0.08)',
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(245,196,81,0.18)',
  },
  shTodayLabel: { ...type.micro, color: colors.accent },
  shTodayVal: { ...type.title, color: colors.text, marginTop: 4 },
  shKarakaLabel: { ...type.label, color: colors.textMuted, marginTop: spacing.lg },
  shKaraka: { ...type.body, color: colors.text, marginTop: 4, lineHeight: 22 },
  shCard: {
    marginTop: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
    paddingHorizontal: spacing.lg,
  },
  shMantra: {
    marginTop: spacing.lg,
    backgroundColor: 'rgba(157,78,221,0.12)',
    borderRadius: radius.md,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(157,78,221,0.25)',
    alignItems: 'center',
  },
  shMantraLabel: { ...type.micro, color: '#C9A8F0' },
  shMantraText: { ...type.title, color: colors.text, marginTop: 6, textAlign: 'center' },
  shDesc: { ...type.body, color: colors.textDim, marginTop: spacing.lg, lineHeight: 23 },
});
