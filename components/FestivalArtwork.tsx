import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  Line,
  LinearGradient,
  Path,
  Polygon,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import { colors } from '../constants/theme';

export type FestivalArtworkVariant =
  | 'rath'
  | 'ganesha'
  | 'vishnu'
  | 'ekadashi'
  | 'devshayani'
  | 'diya'
  | 'shiva'
  | 'durga'
  | 'surya'
  | 'lotus'
  | 'newYear'
  | 'rama'
  | 'hanuman'
  | 'ganga'
  | 'guru'
  | 'teej'
  | 'naga'
  | 'rakhi'
  | 'krishna'
  | 'pitri'
  | 'moon'
  | 'karva'
  | 'govardhan'
  | 'bhaiDooj'
  | 'tulsi'
  | 'gita'
  | 'saraswati'
  | 'holi'
  | 'kite'
  | 'default';

export function festivalArtworkVariant(id?: string, deity?: string, name?: string): FestivalArtworkVariant {
  const key = `${id ?? ''} ${deity ?? ''} ${name ?? ''}`.toLowerCase();
  if (key.includes('rath') || key.includes('jagannath')) return 'rath';
  if (key.includes('ganesh') || key.includes('ganesha') || key.includes('sankashti')) return 'ganesha';
  if (key.includes('devshayani') || key.includes('dev shayani') || key.includes('shayani')) return 'devshayani';
  if (key.includes('ekadashi')) return 'ekadashi';
  if (key.includes('janmashtami') || key.includes('krishna')) return 'krishna';
  if (key.includes('ramnavami') || key.includes('rama')) return 'rama';
  if (key.includes('hanuman')) return 'hanuman';
  if (key.includes('ganga')) return 'ganga';
  if (key.includes('guru') || key.includes('vyasa')) return 'guru';
  if (key.includes('teej') || key.includes('parvati')) return 'teej';
  if (key.includes('nag') || key.includes('naga')) return 'naga';
  if (key.includes('raksha') || key.includes('rakhi')) return 'rakhi';
  if (key.includes('mahalaya') || key.includes('pitri')) return 'pitri';
  if (key.includes('karva')) return 'karva';
  if (key.includes('govardhan')) return 'govardhan';
  if (key.includes('bhai')) return 'bhaiDooj';
  if (key.includes('tulsi')) return 'tulsi';
  if (key.includes('gita')) return 'gita';
  if (key.includes('saraswati') || key.includes('vasant')) return 'saraswati';
  if (key.includes('holi') || key.includes('holika')) return 'holi';
  if (key.includes('sankranti') || key.includes('pongal') || key.includes('kite')) return 'kite';
  if (key.includes('chhath') || key.includes('surya')) return 'surya';
  if (key.includes('shiv')) return 'shiva';
  if (key.includes('durga') || key.includes('dussehra') || key.includes('navaratri')) return 'durga';
  if (key.includes('diwali') || key.includes('dhanteras') || key.includes('kartik')) return 'diya';
  if (key.includes('vishnu')) return 'vishnu';
  if (key.includes('purnima') || key.includes('moon')) return 'moon';
  if (key.includes('ugadi') || key.includes('gudi') || key.includes('akshaya') || key.includes('brahma')) return 'newYear';
  if (key.includes('buddha')) return 'lotus';
  return 'default';
}

type Props = { id?: string; deity?: string; name?: string; variant?: FestivalArtworkVariant; size?: number; animated?: boolean };

export function FestivalArtwork({ id, deity, name, variant, size = 88, animated = true }: Props) {
  const kind = variant ?? festivalArtworkVariant(id, deity, name);
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!animated) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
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
            <LinearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#3B1B62" /><Stop offset=".52" stopColor="#190B34" /><Stop offset="1" stopColor="#0B0712" /></LinearGradient>
            <LinearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#FFF0B8" /><Stop offset=".48" stopColor="#F5C451" /><Stop offset="1" stopColor="#D98917" /></LinearGradient>
            <LinearGradient id="pink" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#FF9FBD" /><Stop offset="1" stopColor="#9D4EDD" /></LinearGradient>
            <LinearGradient id="saffron" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#FFD166" /><Stop offset="1" stopColor="#E85D04" /></LinearGradient>
            <LinearGradient id="teal" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#8AF3D4" /><Stop offset="1" stopColor="#2A9D8F" /></LinearGradient>
            <LinearGradient id="blue" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#7BDFF2" /><Stop offset="1" stopColor="#5A4FCF" /></LinearGradient>
          </Defs>
          <Circle cx="60" cy="60" r="57" fill="url(#bg)" stroke="rgba(245,196,81,0.32)" strokeWidth="1.4" />
          <Mandala />
          {kind === 'rath' && <Rath />}
          {kind === 'ganesha' && <Ganesha />}
          {kind === 'vishnu' && <Vishnu />}
          {kind === 'ekadashi' && <Ekadashi />}
          {kind === 'devshayani' && <Devshayani />}
          {kind === 'diya' && <Diya />}
          {kind === 'shiva' && <Shiva />}
          {kind === 'durga' && <Durga />}
          {kind === 'surya' && <Surya />}
          {kind === 'lotus' && <Lotus />}
          {kind === 'newYear' && <NewYear />}
          {kind === 'rama' && <Rama />}
          {kind === 'hanuman' && <Hanuman />}
          {kind === 'ganga' && <Ganga />}
          {kind === 'guru' && <Guru />}
          {kind === 'teej' && <Teej />}
          {kind === 'naga' && <Naga />}
          {kind === 'rakhi' && <Rakhi />}
          {kind === 'krishna' && <Krishna />}
          {kind === 'pitri' && <Pitri />}
          {kind === 'moon' && <Moon />}
          {kind === 'karva' && <Karva />}
          {kind === 'govardhan' && <Govardhan />}
          {kind === 'bhaiDooj' && <BhaiDooj />}
          {kind === 'tulsi' && <Tulsi />}
          {kind === 'gita' && <Gita />}
          {kind === 'saraswati' && <Saraswati />}
          {kind === 'holi' && <Holi />}
          {kind === 'kite' && <Kite />}
          {kind === 'default' && <DefaultMark />}
          <Circle cx="32" cy="28" r="2" fill="#F5C451" opacity=".75" />
          <Circle cx="92" cy="34" r="1.6" fill="#FF8AAE" opacity=".75" />
          <Circle cx="94" cy="88" r="2" fill="#8AF3D4" opacity=".6" />
        </Svg>
      </Animated.View>
    </View>
  );
}

function Mandala() { return <G opacity=".23"><Circle cx="60" cy="60" r="45" fill="none" stroke="#F5C451" strokeWidth=".7"/><Circle cx="60" cy="60" r="35" fill="none" stroke="#FF5C8A" strokeWidth=".6"/><G stroke="#F5C451" strokeWidth=".7"><Line x1="60" y1="14" x2="60" y2="22"/><Line x1="60" y1="98" x2="60" y2="106"/><Line x1="14" y1="60" x2="22" y2="60"/><Line x1="98" y1="60" x2="106" y2="60"/><Line x1="27" y1="27" x2="33" y2="33"/><Line x1="87" y1="87" x2="93" y2="93"/><Line x1="93" y1="27" x2="87" y2="33"/><Line x1="33" y1="87" x2="27" y2="93"/></G></G>; }
function Rath() { return <G><Polygon points="60,12 25,45 95,45" fill="url(#saffron)"/><Path d="M31 45h58v36H31z" fill="#8B1E3F"/><Path d="M39 50h42v24H39z" fill="#F5C451" opacity=".25"/><Circle cx="45" cy="89" r="10" fill="#241544" stroke="url(#gold)" strokeWidth="5"/><Circle cx="75" cy="89" r="10" fill="#241544" stroke="url(#gold)" strokeWidth="5"/><Line x1="23" y1="93" x2="97" y2="93" stroke="#F5C451" strokeWidth="3"/><Circle cx="60" cy="62" r="13" fill="#111"/><Circle cx="55" cy="60" r="2.3" fill="#fff"/><Circle cx="65" cy="60" r="2.3" fill="#fff"/><Path d="M52 70Q60 75 68 70" stroke="#E33" strokeWidth="3" fill="none"/><SvgText x="60" y="38" fontSize="14" fill="#3A1B00" fontWeight="700" textAnchor="middle">ॐ</SvgText></G>; }
function Ganesha() { return <G><Path d="M39 44q21-25 42 0q7 9 4 24q-4 24-25 27q-21-3-25-27q-3-15 4-24z" fill="url(#pink)"/><Path d="M37 59C18 49 18 75 38 72" fill="none" stroke="#F5C451" strokeWidth="8" strokeLinecap="round"/><Path d="M83 59c19-10 19 16-1 13" fill="none" stroke="#F5C451" strokeWidth="8" strokeLinecap="round"/><Path d="M59 62c14 13 7 30-9 29" fill="none" stroke="#FFF0B8" strokeWidth="10" strokeLinecap="round"/><Circle cx="51" cy="54" r="3" fill="#241544"/><Circle cx="69" cy="54" r="3" fill="#241544"/><Path d="M46 38q14-23 28 0" fill="url(#gold)"/><Path d="M39 84h42" stroke="#F5C451" strokeWidth="5" strokeLinecap="round"/></G>; }
function Vishnu() { return <G><Circle cx="60" cy="58" r="20" fill="#3F88C5"/><Path d="M60 22v67" stroke="url(#gold)" strokeWidth="4"/><Circle cx="60" cy="38" r="13" fill="none" stroke="url(#gold)" strokeWidth="4"/><Path d="M42 70q18 17 36 0" stroke="#F5C451" strokeWidth="5" fill="none" strokeLinecap="round"/><Ellipse cx="60" cy="58" rx="5" ry="10" fill="#FBF3E4"/><Path d="M49 29q11-18 22 0" fill="url(#teal)"/><Circle cx="60" cy="19" r="4" fill="#5A4FCF"/></G>; }
function Ekadashi() { return <G><Circle cx="43" cy="43" r="21" fill="#FBF3E4"/><Circle cx="52" cy="36" r="21" fill="#190B34"/><Path d="M60 29v39" stroke="url(#gold)" strokeWidth="4" strokeLinecap="round"/><Path d="M48 47q12 13 24 0" stroke="url(#gold)" strokeWidth="4" fill="none" strokeLinecap="round"/><Circle cx="60" cy="74" r="7" fill="#F5C451"/><Path d="M33 91c12-9 42-9 54 0" stroke="#8AF3D4" strokeWidth="4" fill="none" strokeLinecap="round"/><SvgText x="60" y="100" fontSize="13" fill="#F5C451" fontWeight="800" textAnchor="middle">11</SvgText></G>; }
function Devshayani() { return <G><Path d="M27 80c15-13 25 13 39 0s24 12 35 1" stroke="url(#teal)" strokeWidth="7" fill="none" strokeLinecap="round"/><Path d="M33 92c13-10 47-10 61 0" stroke="#F5C451" strokeWidth="4" fill="none" strokeLinecap="round"/><Path d="M37 59c18-18 45-18 55 2c-20 17-47 17-65 2c4-2 7-3 10-4z" fill="#3F88C5"/><Circle cx="52" cy="52" r="13" fill="#7BDFF2"/><Path d="M48 52h8" stroke="#241544" strokeWidth="2" strokeLinecap="round"/><Path d="M28 49c16-19 43-24 66-10" stroke="url(#gold)" strokeWidth="5" fill="none" strokeLinecap="round"/><Path d="M76 31q12-12 22 2q-14 3-20 14q-4-7-2-16z" fill="url(#teal)"/><SvgText x="63" y="105" fontSize="11" fill="#F5C451" fontWeight="800" textAnchor="middle">हरि शयन</SvgText></G>; }
function Diya() { return <G><Path d="M28 72q32 28 64 0q-9 24-32 24T28 72z" fill="url(#gold)"/><Path d="M60 61c-12-15 3-28 0-39c14 14 20 30 0 39z" fill="url(#saffron)"/><Circle cx="60" cy="76" r="10" fill="#FF5C8A" opacity=".35"/><Line x1="35" y1="101" x2="85" y2="101" stroke="#F5C451" strokeWidth="3" strokeLinecap="round"/></G>; }
function Shiva() { return <G><Path d="M60 19v58" stroke="#F5C451" strokeWidth="5" strokeLinecap="round"/><Path d="M38 34c7 10 37 10 44 0" stroke="#F5C451" strokeWidth="5" fill="none" strokeLinecap="round"/><Path d="M43 22c8 10 26 10 34 0" stroke="#F5C451" strokeWidth="5" fill="none" strokeLinecap="round"/><Circle cx="60" cy="86" r="17" fill="#2E1A52" stroke="#9D4EDD" strokeWidth="4"/><Path d="M50 85h20M48 93h24" stroke="#FBF3E4" strokeWidth="3"/></G>; }
function Durga() { return <G><Circle cx="60" cy="50" r="20" fill="url(#saffron)"/><Path d="M34 80q26-29 52 0" fill="#C9184A"/><Path d="M60 20l7 19H53z" fill="url(#gold)"/><Path d="M32 38l56 40M88 38L32 78" stroke="#F5C451" strokeWidth="4" strokeLinecap="round"/><Circle cx="52" cy="49" r="2.5" fill="#241544"/><Circle cx="68" cy="49" r="2.5" fill="#241544"/></G>; }
function Surya() { return <G><Circle cx="60" cy="60" r="23" fill="url(#saffron)"/><G stroke="#F5C451" strokeWidth="5" strokeLinecap="round"><Line x1="60" y1="18" x2="60" y2="29"/><Line x1="60" y1="91" x2="60" y2="102"/><Line x1="18" y1="60" x2="29" y2="60"/><Line x1="91" y1="60" x2="102" y2="60"/><Line x1="31" y1="31" x2="39" y2="39"/><Line x1="81" y1="81" x2="89" y2="89"/><Line x1="89" y1="31" x2="81" y2="39"/><Line x1="39" y1="81" x2="31" y2="89"/></G><Path d="M41 72q19 12 38 0" stroke="#8B1E3F" strokeWidth="3" fill="none"/></G>; }
function Lotus() { return <G><Path d="M60 86C36 70 42 46 60 35c18 11 24 35 0 51z" fill="url(#pink)"/><Path d="M60 87C30 82 24 62 45 50c8 11 12 23 15 37z" fill="#FF8AAE"/><Path d="M60 87c30-5 36-25 15-37c-8 11-12 23-15 37z" fill="#C9184A"/><Line x1="35" y1="94" x2="85" y2="94" stroke="#F5C451" strokeWidth="4" strokeLinecap="round"/></G>; }
function NewYear() { return <G><Path d="M35 88c10-25 40-25 50 0" fill="#3FB984"/><Path d="M60 84c-1-27 10-42 28-50c-2 21-12 37-28 50z" fill="url(#teal)"/><Path d="M58 84c-15-20-18-38-8-56c10 18 13 36 8 56z" fill="#FFB627"/><Circle cx="60" cy="88" r="8" fill="#F5C451"/></G>; }
function Rama() { return <G><Path d="M43 88c29-20 31-48 9-64" fill="none" stroke="url(#gold)" strokeWidth="6" strokeLinecap="round"/><Line x1="69" y1="24" x2="50" y2="95" stroke="#8AF3D4" strokeWidth="3"/><Path d="M50 28l38 38" stroke="#FF8AAE" strokeWidth="4" strokeLinecap="round"/><Polygon points="89,67 78,64 86,56" fill="#FF8AAE"/></G>; }
function Hanuman() { return <G><Circle cx="59" cy="52" r="23" fill="url(#saffron)"/><Path d="M42 52c-18-5-15 23 4 17M76 52c18-5 15 23-4 17" stroke="#F5C451" strokeWidth="7" fill="none" strokeLinecap="round"/><Circle cx="52" cy="51" r="2.5" fill="#241544"/><Circle cx="66" cy="51" r="2.5" fill="#241544"/><Path d="M51 65q9 7 18 0" stroke="#8B1E3F" strokeWidth="3" fill="none"/><Path d="M34 88q34-19 54 0" fill="#C9184A"/><Path d="M44 33q16-18 32 0" fill="url(#gold)"/></G>; }
function Ganga() { return <G><Path d="M27 79c12-12 22 12 34 0s22 12 34 0" stroke="url(#blue)" strokeWidth="8" fill="none" strokeLinecap="round"/><Path d="M30 94c12-12 22 12 34 0s18 10 28 1" stroke="#7BDFF2" strokeWidth="5" fill="none" strokeLinecap="round"/><Path d="M61 24c-17 20-18 36 0 51c18-15 17-31 0-51z" fill="url(#blue)"/><Circle cx="60" cy="28" r="6" fill="#F5C451" opacity=".7"/></G>; }
function Guru() { return <G><Circle cx="60" cy="38" r="16" fill="url(#gold)"/><Path d="M38 89q22-34 44 0" fill="#9D4EDD"/><Path d="M35 69h50" stroke="#F5C451" strokeWidth="5" strokeLinecap="round"/><Circle cx="60" cy="78" r="10" fill="#241544" stroke="#F5C451" strokeWidth="3"/><SvgText x="60" y="83" fontSize="13" fill="#F5C451" fontWeight="700" textAnchor="middle">ॐ</SvgText></G>; }
function Teej() { return <G><Line x1="36" y1="25" x2="84" y2="25" stroke="#F5C451" strokeWidth="4" strokeLinecap="round"/><Path d="M43 27c0 35 34 35 34 0" stroke="#8AF3D4" strokeWidth="3" fill="none"/><Path d="M40 80q20-22 40 0" fill="#FF5C8A"/><Circle cx="60" cy="58" r="12" fill="url(#gold)"/><Path d="M48 85h24" stroke="#F5C451" strokeWidth="4" strokeLinecap="round"/></G>; }
function Naga() { return <G><Path d="M36 85c22 12 52-2 34-20c-12-12-33-4-27-22c5-17 36-15 43 6" stroke="url(#teal)" strokeWidth="8" fill="none" strokeLinecap="round"/><Path d="M75 32q19 4 20 24q-18-7-32 0q-2-18 12-24z" fill="#3FB984"/><Circle cx="78" cy="45" r="2" fill="#241544"/><Circle cx="88" cy="48" r="2" fill="#241544"/></G>; }
function Rakhi() { return <G><Line x1="18" y1="60" x2="102" y2="60" stroke="#F5C451" strokeWidth="5" strokeLinecap="round"/><Circle cx="60" cy="60" r="22" fill="url(#pink)" stroke="url(#gold)" strokeWidth="5"/><Circle cx="60" cy="60" r="9" fill="url(#gold)"/><Path d="M60 29v62M29 60h62" stroke="#FFF0B8" strokeWidth="2" opacity=".65"/></G>; }
function Krishna() { return <G><Path d="M42 76q18 18 36 0" stroke="url(#gold)" strokeWidth="6" fill="none" strokeLinecap="round"/><Line x1="37" y1="61" x2="86" y2="38" stroke="#F5C451" strokeWidth="5" strokeLinecap="round"/><Circle cx="49" cy="55" r="4" fill="#8B1E3F"/><Path d="M57 36c9-28 32-17 24 2c-8 20-23 9-24-2z" fill="url(#teal)"/><Circle cx="77" cy="28" r="5" fill="#5A4FCF"/><Path d="M58 36q12 4 23 1" stroke="#F5C451" strokeWidth="2"/></G>; }
function Pitri() { return <G><Path d="M39 87c5-20 37-20 42 0" fill="#5A4FCF"/><Circle cx="60" cy="48" r="18" fill="url(#gold)"/><Path d="M45 50q15 16 30 0" stroke="#241544" strokeWidth="3" fill="none"/><Path d="M35 94h50" stroke="#F5C451" strokeWidth="4" strokeLinecap="round"/><Path d="M60 17v17" stroke="#F5C451" strokeWidth="4" strokeLinecap="round"/></G>; }
function Moon() { return <G><Circle cx="62" cy="56" r="28" fill="#FBF3E4"/><Circle cx="73" cy="48" r="28" fill="#190B34"/><Path d="M30 91c15-10 45-10 60 0" stroke="#F5C451" strokeWidth="4" fill="none" strokeLinecap="round"/><Circle cx="45" cy="33" r="2" fill="#F5C451"/><Circle cx="82" cy="82" r="2" fill="#FF8AAE"/></G>; }
function Karva() { return <G><Path d="M42 47h36l8 35q-26 18-52 0z" fill="#C9184A"/><Ellipse cx="60" cy="47" rx="19" ry="8" fill="url(#gold)"/><Path d="M42 65h36" stroke="#F5C451" strokeWidth="3"/><Circle cx="83" cy="32" r="14" fill="#FBF3E4"/><Circle cx="90" cy="27" r="14" fill="#190B34"/></G>; }
function Govardhan() { return <G><Path d="M27 85q33-49 66 0z" fill="#3FB984"/><Path d="M45 85q15-27 30 0" fill="#241544" opacity=".35"/><Path d="M38 41q22-23 44 0" stroke="#F5C451" strokeWidth="6" fill="none" strokeLinecap="round"/><Line x1="60" y1="40" x2="60" y2="84" stroke="#F5C451" strokeWidth="4"/><Circle cx="60" cy="36" r="7" fill="#5A4FCF"/></G>; }
function BhaiDooj() { return <G><Circle cx="47" cy="52" r="15" fill="url(#gold)"/><Circle cx="73" cy="52" r="15" fill="url(#pink)"/><Path d="M30 91c5-24 29-26 36-5c7-21 31-19 36 5" fill="#5A4FCF"/><Path d="M44 75q16 13 32 0" stroke="#F5C451" strokeWidth="4" fill="none" strokeLinecap="round"/><Circle cx="60" cy="35" r="6" fill="#C9184A"/></G>; }
function Tulsi() { return <G><Rect x="42" y="66" width="36" height="25" rx="4" fill="#C9184A"/><Path d="M40 66h40l-7-13H47z" fill="url(#gold)"/><Path d="M60 65c-4-27 13-38 29-43c-1 22-12 37-29 43z" fill="url(#teal)"/><Path d="M58 65C42 52 37 37 42 22c14 9 21 23 16 43z" fill="#3FB984"/><Line x1="60" y1="41" x2="60" y2="79" stroke="#F5C451" strokeWidth="3"/></G>; }
function Gita() { return <G><Path d="M30 36q18-10 30 3v48q-14-12-30-4z" fill="url(#gold)"/><Path d="M60 39q13-13 30-3v47q-16-8-30 4z" fill="#FFF0B8"/><Line x1="60" y1="39" x2="60" y2="88" stroke="#9A7B3A" strokeWidth="2"/><SvgText x="60" y="67" fontSize="18" fill="#241544" fontWeight="700" textAnchor="middle">गीता</SvgText></G>; }
function Saraswati() { return <G><Path d="M28 80c16-22 48-22 64 0" stroke="#F5C451" strokeWidth="6" fill="none" strokeLinecap="round"/><Line x1="37" y1="72" x2="83" y2="43" stroke="#FFF0B8" strokeWidth="6" strokeLinecap="round"/><Line x1="44" y1="79" x2="90" y2="50" stroke="#FFF0B8" strokeWidth="4" strokeLinecap="round"/><Circle cx="39" cy="73" r="9" fill="url(#gold)"/><Path d="M41 35q19-18 38 0" fill="#FFB627"/><Path d="M35 93h50" stroke="#F5C451" strokeWidth="4" strokeLinecap="round"/></G>; }
function Holi() { return <G><Path d="M43 89q17-49 34 0z" fill="url(#saffron)"/><Path d="M57 76c-10-15 3-26 1-38c13 13 17 27 1 38z" fill="#FF5C8A"/><Circle cx="34" cy="40" r="8" fill="#FF5C8A"/><Circle cx="83" cy="43" r="9" fill="#8AF3D4"/><Circle cx="71" cy="25" r="6" fill="#F5C451"/><Circle cx="42" cy="64" r="5" fill="#5A4FCF"/></G>; }
function Kite() { return <G><Polygon points="60,19 88,47 60,77 32,47" fill="url(#saffron)"/><Line x1="60" y1="19" x2="60" y2="77" stroke="#FFF0B8" strokeWidth="2"/><Line x1="32" y1="47" x2="88" y2="47" stroke="#FFF0B8" strokeWidth="2"/><Path d="M60 77c-4 16 14 15 8 28" stroke="#F5C451" strokeWidth="3" fill="none" strokeLinecap="round"/><Path d="M74 33l14-14" stroke="#8AF3D4" strokeWidth="3" strokeLinecap="round"/></G>; }
function DefaultMark() { return <G><Circle cx="60" cy="58" r="27" fill="url(#gold)" opacity=".92"/><SvgText x="60" y="70" fontSize="32" fill="#241544" fontWeight="700" textAnchor="middle">ॐ</SvgText></G>; }

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(245,196,81,0.18)',
    shadowColor: colors.accent,
    shadowOpacity: 0.34,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
});
