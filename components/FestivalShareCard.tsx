import { LinearGradient } from 'expo-linear-gradient';
import React, { forwardRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, type } from '../constants/theme';
import type { Festival } from '../lib/festivals';
import { longDate } from '../lib/format';
import { FestivalArtwork } from './FestivalArtwork';

export const FESTIVAL_CARD_WIDTH = 380;

type Props = { festival: Festival; date?: Date };

export const FestivalShareCard = forwardRef<View, Props>(({ festival, date }, ref) => (
  <View ref={ref} collapsable={false} style={styles.card}>
    <LinearGradient colors={['#2E103F', '#160B30', '#0B0712']} style={StyleSheet.absoluteFill} />
    <LinearGradient colors={['rgba(245,196,81,0.24)', 'rgba(255,92,138,0.08)', 'rgba(157,78,221,0)']} style={StyleSheet.absoluteFill} />
    <View style={styles.sparkleA} /><View style={styles.sparkleB} /><View style={styles.sparkleC} />
    <View style={styles.brandRow}><Text style={styles.om}>ॐ</Text><Text style={styles.brand}>Hindu Calendar</Text></View>
    <View style={styles.hero}><FestivalArtwork id={festival.id} deity={festival.deity} size={132} animated={false} /></View>
    <Text style={styles.title}>{festival.name}</Text>
    {festival.deity ? <Text style={styles.deity}>{festival.deity}</Text> : null}
    {date ? <Text style={styles.date}>{longDate(date)}</Text> : null}
    <Text style={styles.desc}>{festival.significance ?? festival.description}</Text>
    <View style={styles.divider} />
    <Text style={styles.blessing}>May this festival bring light, devotion and auspicious beginnings.</Text>
    <Text style={styles.tagline}>॥ शुभ त्योहार ॥</Text>
  </View>
));
FestivalShareCard.displayName = 'FestivalShareCard';

const styles = StyleSheet.create({
  card: { width: FESTIVAL_CARD_WIDTH, minHeight: 560, borderRadius: 30, overflow: 'hidden', padding: 24, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(245,196,81,0.32)', backgroundColor: '#0B0712' },
  brandRow: { alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  om: { fontSize: 22, color: colors.accent, fontWeight: '800' },
  brand: { ...type.title, color: colors.text, letterSpacing: 0.3 },
  hero: { marginTop: 34 },
  title: { ...type.h1, color: colors.text, textAlign: 'center', marginTop: 24, fontSize: 30 },
  deity: { ...type.label, color: colors.accent, marginTop: 7, textTransform: 'uppercase', letterSpacing: 1.1 },
  date: { ...type.title, color: colors.accentPink, marginTop: 18 },
  desc: { ...type.body, color: colors.textDim, textAlign: 'center', lineHeight: 24, marginTop: 18 },
  divider: { width: 86, height: 1, backgroundColor: 'rgba(245,196,81,0.35)', marginTop: 24 },
  blessing: { ...type.caption, color: colors.textMuted, textAlign: 'center', lineHeight: 18, marginTop: 18 },
  tagline: { ...type.title, color: colors.accent, marginTop: 20, letterSpacing: 1.2 },
  sparkleA: { position: 'absolute', width: 110, height: 110, borderRadius: 55, backgroundColor: 'rgba(255,92,138,0.16)', top: 70, left: -20 },
  sparkleB: { position: 'absolute', width: 140, height: 140, borderRadius: 70, backgroundColor: 'rgba(245,196,81,0.12)', bottom: 65, right: -35 },
  sparkleC: { position: 'absolute', width: 70, height: 70, borderRadius: 35, backgroundColor: 'rgba(157,78,221,0.18)', top: 230, right: 24 },
});
