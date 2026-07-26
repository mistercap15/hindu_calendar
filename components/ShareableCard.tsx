/**
 * A self-contained, branded panchang card built for image export (share sheet
 * / WhatsApp). Not the live UI — a fixed-width portrait card captured off-screen
 * by react-native-view-shot. forwardRef points at the capturable root view.
 */
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { forwardRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, type } from '../constants/theme';
import type { FestivalOccurrence } from '../lib/festivals';
import { formatTime, longDate } from '../lib/format';
import type { Panchang } from '../lib/panchang';
import { FestivalIcon } from './FestivalIcon';
import { MoonPhase } from './MoonPhase';

export const SHARE_CARD_WIDTH = 380;

type Props = { p: Panchang; city: string; festival?: FestivalOccurrence };

export const ShareableCard = forwardRef<View, Props>(({ p, city, festival }, ref) => {
  const limbs = [
    { label: 'Nakshatra', value: p.nakshatra.name },
    { label: 'Yoga', value: p.yoga.name },
    { label: 'Karana', value: p.karana.name },
    { label: 'Ritu', value: p.ritu.name },
  ];
  return (
    <View ref={ref} collapsable={false} style={styles.card}>
      <LinearGradient colors={['#241556', '#160B30', '#0B0712']} style={StyleSheet.absoluteFill} />
      <LinearGradient
        colors={['rgba(255,122,26,0.18)', 'rgba(201,24,74,0)']}
        start={{ x: 0.5, y: 1 }}
        end={{ x: 0.5, y: 0.3 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Brand row */}
      <View style={styles.brandRow}>
        <View style={styles.brandLeft}>
          <Text style={styles.om}>ॐ</Text>
          <Text style={styles.brand}>Hindu Calendar</Text>
        </View>
        <Text style={styles.date}>{longDate(p.date)}</Text>
      </View>

      {/* Hero */}
      <View style={styles.hero}>
        <MoonPhase size={92} illumination={p.moon.illumination} waxing={p.moon.waxing} />
        <Text style={styles.tithi}>{p.tithi.displayName}</Text>
        <Text style={styles.sub}>
          {p.paksha.name} Paksha · {p.masa} Maas{p.adhik ? ' (Adhik)' : ''}
        </Text>
        <View style={styles.pills}>
          <View style={styles.pill}>
            <Text style={styles.pillText}>{p.vara.sanskrit}</Text>
          </View>
          <View style={styles.pill}>
            <Text style={styles.pillText}>{p.moon.phaseName} · {Math.round(p.moon.illumination * 100)}%</Text>
          </View>
        </View>
      </View>

      {festival && (
        <View style={styles.festival}>
          <FestivalIcon id={festival.id} emoji={festival.emoji} size={26} />
          <Text style={styles.festName}>{festival.name}</Text>
        </View>
      )}

      {/* Limb grid */}
      <View style={styles.grid}>
        {limbs.map((l) => (
          <View key={l.label} style={styles.gridItem}>
            <Text style={styles.gridLabel}>{l.label}</Text>
            <Text style={styles.gridValue} numberOfLines={1}>{l.value}</Text>
          </View>
        ))}
      </View>

      {/* Sun times */}
      <View style={styles.sunRow}>
        <SunCol icon="sunny" tint={colors.accentWarm} label="Sunrise" value={formatTime(p.sun.rise)} />
        <View style={styles.vline} />
        <SunCol icon="contrast" tint={colors.accent} label="Noon" value={formatTime(p.sun.noon)} />
        <View style={styles.vline} />
        <SunCol icon="moon" tint={colors.accentPink} label="Sunset" value={formatTime(p.sun.set)} />
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Ionicons name="location" size={11} color={colors.textMuted} />
        <Text style={styles.footerText}>{city} · Vikram Samvat {p.samvat.vikram}</Text>
      </View>
      <Text style={styles.tagline}>॥ शुभम् ॥</Text>
    </View>
  );
});
ShareableCard.displayName = 'ShareableCard';

function SunCol({ icon, tint, label, value }: { icon: keyof typeof Ionicons.glyphMap; tint: string; label: string; value: string }) {
  return (
    <View style={styles.sunCol}>
      <Ionicons name={icon} size={15} color={tint} />
      <Text style={styles.sunLabel}>{label}</Text>
      <Text style={styles.sunVal}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: SHARE_CARD_WIDTH,
    borderRadius: 26,
    overflow: 'hidden',
    paddingHorizontal: 22,
    paddingTop: 20,
    paddingBottom: 18,
    borderWidth: 1,
    borderColor: 'rgba(245,196,81,0.28)',
    backgroundColor: '#0B0712',
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brandLeft: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  om: { fontSize: 20, color: colors.accent, fontWeight: '700' },
  brand: { ...type.title, color: colors.text, fontWeight: '700', letterSpacing: 0.2 },
  date: { ...type.caption, color: colors.textMuted },

  hero: { alignItems: 'center', marginTop: 14 },
  tithi: { ...type.hero, fontSize: 34, color: colors.text, marginTop: 8, textAlign: 'center' },
  sub: { ...type.body, color: colors.textDim, marginTop: 2, textAlign: 'center' },
  pills: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6, marginTop: 12 },
  pill: { backgroundColor: 'rgba(245,196,81,0.12)', borderWidth: 1, borderColor: 'rgba(245,196,81,0.28)', borderRadius: 999, paddingHorizontal: 11, paddingVertical: 4 },
  pillText: { ...type.caption, color: colors.accent },

  festival: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 14,
    paddingVertical: 9,
    borderRadius: 14,
    backgroundColor: 'rgba(255,92,138,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,92,138,0.3)',
  },
  festEmoji: { fontSize: 18 },
  festName: { ...type.title, color: colors.text },

  grid: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 18, rowGap: 14 },
  gridItem: { width: '50%', paddingRight: 8 },
  gridLabel: { ...type.micro, color: colors.textMuted, letterSpacing: 0.6 },
  gridValue: { ...type.h3, color: colors.text, marginTop: 2 },

  sunRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 18,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.09)',
  },
  sunCol: { flex: 1, alignItems: 'center', gap: 2 },
  vline: { width: 1, height: 30, backgroundColor: 'rgba(255,255,255,0.09)' },
  sunLabel: { ...type.micro, color: colors.textMuted },
  sunVal: { ...type.title, color: colors.text },

  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, marginTop: 18 },
  footerText: { ...type.caption, color: colors.textMuted },
  tagline: { ...type.caption, color: colors.accent, textAlign: 'center', marginTop: 6, letterSpacing: 1 },
});
