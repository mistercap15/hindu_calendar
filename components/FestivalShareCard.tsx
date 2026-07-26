/**
 * A branded, shareable festival greeting card built for off-screen image
 * capture (react-native-view-shot). Shows the festival's custom artwork, a
 * greeting, the date and a line of significance — the kind of card you send on
 * WhatsApp. Not the live UI.
 */
import { LinearGradient } from 'expo-linear-gradient';
import React, { forwardRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, type } from '../constants/theme';
import type { Festival } from '../lib/festivals';
import { greetingForFestival } from '../lib/festival-art';
import { longDate } from '../lib/format';
import { FestivalIcon } from './FestivalIcon';

export const FEST_CARD_WIDTH = 360;

type Props = { festival: Festival; date: Date };

export const FestivalShareCard = forwardRef<View, Props>(({ festival, date }, ref) => {
  const greeting = greetingForFestival(festival.id, festival.name);
  return (
    <View ref={ref} collapsable={false} style={styles.card}>
      <LinearGradient colors={['#2A1560', '#1A0C38', '#0B0712']} style={StyleSheet.absoluteFill} />
      <LinearGradient
        colors={['rgba(255,122,26,0.22)', 'rgba(201,24,74,0)']}
        start={{ x: 0.5, y: 0.15 }}
        end={{ x: 0.5, y: 0.7 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.border} />

      <View style={styles.brandRow}>
        <Text style={styles.om}>ॐ</Text>
        <Text style={styles.brand}>Hindu Calendar</Text>
      </View>

      <View style={styles.iconWrap}>
        <FestivalIcon id={festival.id} emoji={festival.emoji} size={150} />
      </View>

      {greeting.hi ? <Text style={styles.greetHi}>{greeting.hi}</Text> : null}
      <Text style={styles.greetEn}>{greeting.en}</Text>

      <Text style={styles.name}>{festival.name}</Text>
      <Text style={styles.date}>{longDate(date)}</Text>

      <View style={styles.rule} />
      {festival.significance ? (
        <Text style={styles.sig} numberOfLines={3}>
          {festival.significance}
        </Text>
      ) : null}

      <Text style={styles.tagline}>॥ शुभम् ॥</Text>
    </View>
  );
});
FestivalShareCard.displayName = 'FestivalShareCard';

const styles = StyleSheet.create({
  card: {
    width: FEST_CARD_WIDTH,
    borderRadius: 28,
    overflow: 'hidden',
    alignItems: 'center',
    paddingHorizontal: 26,
    paddingTop: 22,
    paddingBottom: 22,
    backgroundColor: '#0B0712',
  },
  border: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(245,196,81,0.3)',
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 7, alignSelf: 'flex-start' },
  om: { fontSize: 18, color: colors.accent, fontWeight: '700' },
  brand: { ...type.label, color: colors.text, fontWeight: '700', letterSpacing: 0.3 },

  iconWrap: { marginTop: 14, alignItems: 'center', justifyContent: 'center' },

  greetHi: { fontSize: 30, lineHeight: 40, color: '#FFF3CC', fontWeight: '800', textAlign: 'center', marginTop: 10 },
  greetEn: { ...type.h3, color: colors.accent, fontStyle: 'italic', textAlign: 'center', marginTop: 2 },

  name: { ...type.body, color: colors.text, textAlign: 'center', marginTop: 12 },
  date: { ...type.caption, color: colors.textMuted, marginTop: 3 },

  rule: { height: 1, width: 110, backgroundColor: 'rgba(245,196,81,0.4)', marginTop: 16 },
  sig: { ...type.caption, color: colors.textDim, textAlign: 'center', lineHeight: 19, marginTop: 14 },

  tagline: { ...type.caption, color: colors.accent, letterSpacing: 1.5, marginTop: 18 },
});
