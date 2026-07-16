import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, Line, LinearGradient, Path, Polygon, Rect, Stop, Text as SvgText } from 'react-native-svg';
import { colors } from '../constants/theme';

export type FestivalArtworkVariant = 'rath' | 'ganesha' | 'vishnu' | 'diya' | 'shiva' | 'durga' | 'surya' | 'lotus' | 'default';

export function festivalArtworkVariant(id?: string, deity?: string): FestivalArtworkVariant {
  const key = `${id ?? ''} ${deity ?? ''}`.toLowerCase();
  if (key.includes('rath') || key.includes('jagannath')) return 'rath';
  if (key.includes('ganesh') || key.includes('ganesha')) return 'ganesha';
  if (key.includes('ekadashi') || key.includes('vishnu') || key.includes('krishna') || key.includes('rama')) return 'vishnu';
  if (key.includes('diwali') || key.includes('dhanteras') || key.includes('navaratri')) return 'diya';
  if (key.includes('shiva') || key.includes('shivaratri') || key.includes('pradosh')) return 'shiva';
  if (key.includes('durga') || key.includes('dussehra')) return 'durga';
  if (key.includes('surya') || key.includes('chhath') || key.includes('sankranti')) return 'surya';
  if (key.includes('buddha') || key.includes('mahalaya') || key.includes('purnima')) return 'lotus';
  return 'default';
}

type Props = { id?: string; deity?: string; variant?: FestivalArtworkVariant; size?: number; animated?: boolean };

export function FestivalArtwork({ id, deity, variant, size = 88, animated = true }: Props) {
  const kind = variant ?? festivalArtworkVariant(id, deity);
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!animated) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 1500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 1500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [animated, pulse]);

  const lift = pulse.interpolate({ inputRange: [0, 1], outputRange: [0, -4] });
  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.035] });

  return (
    <View style={[styles.wrap, { width: size, height: size, borderRadius: size / 2 }]}>
      <Animated.View style={{ transform: [{ translateY: animated ? lift : 0 }, { scale: animated ? scale : 1 }] }}>
        <Svg width={size} height={size} viewBox="0 0 120 120">
          <Defs>
            <LinearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#FFE6A7" /><Stop offset="1" stopColor="#F5A623" /></LinearGradient>
            <LinearGradient id="pink" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#FF8AAE" /><Stop offset="1" stopColor="#9D4EDD" /></LinearGradient>
            <LinearGradient id="saffron" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#FFB627" /><Stop offset="1" stopColor="#E85D04" /></LinearGradient>
          </Defs>
          <Circle cx="60" cy="60" r="56" fill="rgba(245,196,81,0.09)" stroke="rgba(245,196,81,0.28)" strokeWidth="1.5" />
          {kind === 'rath' && <Rath />}
          {kind === 'ganesha' && <Ganesha />}
          {kind === 'vishnu' && <Vishnu />}
          {kind === 'diya' && <Diya />}
          {kind === 'shiva' && <Shiva />}
          {kind === 'durga' && <Durga />}
          {kind === 'surya' && <Surya />}
          {kind === 'lotus' && <Lotus />}
          {kind === 'default' && <DefaultMark />}
        </Svg>
      </Animated.View>
    </View>
  );
}

function Rath() { return <G><Polygon points="60,13 30,45 90,45" fill="url(#saffron)"/><Rect x="28" y="45" width="64" height="37" rx="7" fill="#8B1E3F"/><Path d="M38 49h44v26H38z" fill="#F5C451" opacity=".25"/><Circle cx="45" cy="88" r="10" fill="#241544" stroke="url(#gold)" strokeWidth="5"/><Circle cx="75" cy="88" r="10" fill="#241544" stroke="url(#gold)" strokeWidth="5"/><Line x1="22" y1="92" x2="98" y2="92" stroke="#F5C451" strokeWidth="3"/><Circle cx="60" cy="62" r="13" fill="#111"/><Circle cx="55" cy="60" r="2.5" fill="#fff"/><Circle cx="65" cy="60" r="2.5" fill="#fff"/><Path d="M52 70Q60 75 68 70" stroke="#E33" strokeWidth="3" fill="none"/><SvgText x="60" y="39" fontSize="15" fill="#3A1B00" fontWeight="700" textAnchor="middle">ॐ</SvgText></G>; }
function Ganesha() { return <G><Circle cx="60" cy="56" r="27" fill="url(#pink)"/><Path d="M38 57C20 49 19 72 38 72" fill="none" stroke="#F5C451" strokeWidth="8" strokeLinecap="round"/><Path d="M82 57c18-8 19 15 0 15" fill="none" stroke="#F5C451" strokeWidth="8" strokeLinecap="round"/><Path d="M58 60c13 12 7 28-8 28" fill="none" stroke="#FFE6A7" strokeWidth="10" strokeLinecap="round"/><Circle cx="51" cy="53" r="3" fill="#241544"/><Circle cx="69" cy="53" r="3" fill="#241544"/><Path d="M45 38Q60 18 75 38" fill="url(#gold)"/><Path d="M39 84h42" stroke="#F5C451" strokeWidth="5" strokeLinecap="round"/><SvgText x="60" y="103" fontSize="13" fill="#F5C451" fontWeight="700" textAnchor="middle">श्री गणेशाय</SvgText></G>; }
function Vishnu() { return <G><Circle cx="60" cy="56" r="20" fill="#3F88C5"/><Path d="M60 23v66" stroke="url(#gold)" strokeWidth="4"/><Circle cx="60" cy="38" r="13" fill="none" stroke="url(#gold)" strokeWidth="4"/><Path d="M43 68q17 18 34 0" stroke="#F5C451" strokeWidth="5" fill="none" strokeLinecap="round"/><Ellipse cx="60" cy="57" rx="5" ry="10" fill="#FBF3E4"/><Path d="M49 28q11-18 22 0" fill="#55D6BE"/><Circle cx="60" cy="19" r="4" fill="#5A4FCF"/></G>; }
function Diya() { return <G><Path d="M28 72q32 28 64 0q-9 24-32 24T28 72z" fill="url(#gold)"/><Path d="M60 61c-12-15 3-28 0-39c14 14 20 30 0 39z" fill="url(#saffron)"/><Circle cx="60" cy="76" r="10" fill="#FF5C8A" opacity=".35"/><Line x1="35" y1="101" x2="85" y2="101" stroke="#F5C451" strokeWidth="3" strokeLinecap="round"/></G>; }
function Shiva() { return <G><Path d="M60 20v58" stroke="#F5C451" strokeWidth="5" strokeLinecap="round"/><Path d="M38 34c7 10 37 10 44 0" stroke="#F5C451" strokeWidth="5" fill="none" strokeLinecap="round"/><Path d="M43 22c8 10 26 10 34 0" stroke="#F5C451" strokeWidth="5" fill="none" strokeLinecap="round"/><Circle cx="60" cy="86" r="17" fill="#2E1A52" stroke="#9D4EDD" strokeWidth="4"/><Path d="M50 85h20" stroke="#FBF3E4" strokeWidth="3"/><Path d="M48 93h24" stroke="#FBF3E4" strokeWidth="3"/></G>; }
function Durga() { return <G><Circle cx="60" cy="50" r="20" fill="url(#saffron)"/><Path d="M34 78q26-26 52 0" fill="#C9184A"/><Path d="M60 22l6 17H54z" fill="url(#gold)"/><Path d="M32 38l56 40M88 38L32 78" stroke="#F5C451" strokeWidth="4" strokeLinecap="round"/><Circle cx="52" cy="49" r="2.5" fill="#241544"/><Circle cx="68" cy="49" r="2.5" fill="#241544"/></G>; }
function Surya() { return <G><Circle cx="60" cy="60" r="23" fill="url(#saffron)"/><G stroke="#F5C451" strokeWidth="5" strokeLinecap="round"><Line x1="60" y1="18" x2="60" y2="29"/><Line x1="60" y1="91" x2="60" y2="102"/><Line x1="18" y1="60" x2="29" y2="60"/><Line x1="91" y1="60" x2="102" y2="60"/><Line x1="31" y1="31" x2="39" y2="39"/><Line x1="81" y1="81" x2="89" y2="89"/><Line x1="89" y1="31" x2="81" y2="39"/><Line x1="39" y1="81" x2="31" y2="89"/></G></G>; }
function Lotus() { return <G><Path d="M60 86C36 70 42 46 60 35c18 11 24 35 0 51z" fill="url(#pink)"/><Path d="M60 87C30 82 24 62 45 50c8 11 12 23 15 37z" fill="#FF8AAE"/><Path d="M60 87c30-5 36-25 15-37c-8 11-12 23-15 37z" fill="#C9184A"/><Line x1="35" y1="94" x2="85" y2="94" stroke="#F5C451" strokeWidth="4" strokeLinecap="round"/></G>; }
function DefaultMark() { return <G><Circle cx="60" cy="58" r="27" fill="url(#gold)" opacity=".9"/><SvgText x="60" y="70" fontSize="32" fill="#241544" fontWeight="700" textAnchor="middle">ॐ</SvgText></G>; }

const styles = StyleSheet.create({ wrap: { alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.04)', shadowColor: colors.accent, shadowOpacity: 0.28, shadowRadius: 16, shadowOffset: { width: 0, height: 0 }, elevation: 6 } });
