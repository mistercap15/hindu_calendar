import { LinearGradient } from 'expo-linear-gradient';
import React, { forwardRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient as SvgLinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { colors, type } from '../constants/theme';
import type { Festival } from '../lib/festivals';
import { longDate } from '../lib/format';
import { FestivalArtwork } from './FestivalArtwork';

export const FESTIVAL_CARD_WIDTH = 380;

type Props = { festival: Festival; date?: Date };

export const FestivalShareCard = forwardRef<View, Props>(({ festival, date }, ref) => (
  <View ref={ref} collapsable={false} style={styles.card}>
    <LinearGradient colors={['#35124F', '#1A0D34', '#0B0712']} style={StyleSheet.absoluteFill} />
    <LinearGradient colors={['rgba(245,196,81,0.28)', 'rgba(255,92,138,0.10)', 'rgba(157,78,221,0)']} style={StyleSheet.absoluteFill} />
    <CardOrnament />

    <View style={styles.brandRow}>
      <Text style={styles.om}>ॐ</Text>
      <Text style={styles.brand}>Hindu Calendar</Text>
      <Text style={styles.om}>ॐ</Text>
    </View>

    <View style={styles.heroRing}>
      <FestivalArtwork id={festival.id} deity={festival.deity} name={festival.name} size={142} animated={false} />
    </View>

    <Text style={styles.title}>{festival.name}</Text>
    {festival.deity ? <Text style={styles.deity}>{festival.deity}</Text> : null}
    {date ? <Text style={styles.date}>{longDate(date)}</Text> : null}

    <View style={styles.messageBox}>
      <Text style={styles.desc}>{festival.significance ?? festival.description}</Text>
    </View>

    <Text style={styles.blessing}>May this sacred day bring devotion, abundance and auspicious beginnings.</Text>
    <Text style={styles.tagline}>॥ शुभ त्योहार ॥</Text>
  </View>
));
FestivalShareCard.displayName = 'FestivalShareCard';

function CardOrnament() {
  return (
    <Svg pointerEvents="none" width="380" height="560" viewBox="0 0 380 560" style={StyleSheet.absoluteFill}>
      <Defs>
        <SvgLinearGradient id="lineGold" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#FFF0B8" />
          <Stop offset="1" stopColor="#D98917" />
        </SvgLinearGradient>
      </Defs>
      <Rect x="15" y="15" width="350" height="530" rx="25" fill="none" stroke="url(#lineGold)" strokeWidth="1.2" opacity="0.55" />
      <Rect x="27" y="27" width="326" height="506" rx="20" fill="none" stroke="#FF5C8A" strokeWidth="0.7" opacity="0.32" />
      <Circle cx="55" cy="88" r="58" fill="#FF5C8A" opacity="0.12" />
      <Circle cx="321" cy="444" r="76" fill="#F5C451" opacity="0.12" />
      <Circle cx="315" cy="145" r="42" fill="#9D4EDD" opacity="0.15" />
      <Path d="M76 503c34-26 194-26 228 0" stroke="url(#lineGold)" strokeWidth="2" fill="none" opacity="0.5" />
      <Path d="M94 61c25 18 167 18 192 0" stroke="url(#lineGold)" strokeWidth="2" fill="none" opacity="0.45" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  card: {
    width: FESTIVAL_CARD_WIDTH,
    minHeight: 560,
    borderRadius: 30,
    overflow: 'hidden',
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(245,196,81,0.32)',
    backgroundColor: '#0B0712',
  },
  brandRow: { alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  om: { fontSize: 20, color: colors.accent, fontWeight: '800' },
  brand: { ...type.title, color: colors.text, letterSpacing: 0.8, textTransform: 'uppercase' },
  heroRing: {
    marginTop: 30,
    padding: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(245,196,81,0.34)',
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  title: { ...type.h1, color: colors.text, textAlign: 'center', marginTop: 22, fontSize: 31, lineHeight: 36 },
  deity: { ...type.label, color: colors.accent, marginTop: 8, textTransform: 'uppercase', letterSpacing: 1.2 },
  date: { ...type.title, color: colors.accentPink, marginTop: 18 },
  messageBox: {
    alignSelf: 'stretch',
    marginTop: 20,
    padding: 16,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(245,196,81,0.18)',
  },
  desc: { ...type.body, color: colors.textDim, textAlign: 'center', lineHeight: 24 },
  blessing: { ...type.caption, color: colors.textMuted, textAlign: 'center', lineHeight: 19, marginTop: 18, paddingHorizontal: 10 },
  tagline: { ...type.title, color: colors.accent, marginTop: 20, letterSpacing: 1.4 },
});
