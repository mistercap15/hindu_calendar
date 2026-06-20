import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MoonPhase } from '../../components/MoonPhase';
import { Screen, ScreenHeader } from '../../components/Screen';
import { GlassCard, Pill, SectionLabel } from '../../components/ui';
import { colors, radius, spacing, type } from '../../constants/theme';
import { useSettings } from '../../context/SettingsContext';
import { usePanchang } from '../../hooks/usePanchang';
import { getFestivals } from '../../lib/festivals';
import { formatTime, longDate, relativeDay, shortDate } from '../../lib/format';
import { getNextSankranti } from '../../lib/panchang';

function greeting(h: number) {
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function TodayScreen() {
  const router = useRouter();
  const { location } = useSettings();
  const now = useMemo(() => new Date(), []);
  const { panchang: p, choghadiya } = usePanchang(now);

  const todaysFestivals = useMemo(
    () => getFestivals(now, now, location.lat, location.lng),
    [now, location.lat, location.lng],
  );

  const sankranti = useMemo(() => getNextSankranti(now), [now]);

  const currentChoghadiya = useMemo(
    () => choghadiya.find((c) => now >= c.start && now < c.end),
    [choghadiya, now],
  );

  const limbs = [
    { label: 'Tithi', value: p.tithi.displayName, sub: p.paksha.name + ' Paksha', icon: 'moon' as const },
    { label: 'Nakshatra', value: p.nakshatra.name, sub: p.nakshatra.lord, icon: 'star' as const },
    { label: 'Yoga', value: p.yoga.name, sub: 'Soli-lunar', icon: 'git-merge' as const },
    { label: 'Karana', value: p.karana.name, sub: 'Half-tithi', icon: 'contract' as const },
  ];

  return (
    <Screen>
      <ScreenHeader title={greeting(now.getHours())} subtitle={longDate(now)} />

      {/* Hero */}
      <GlassCard highlight style={styles.hero}>
        <View style={styles.heroGlowWrap}>
          <MoonPhase size={130} illumination={p.moon.illumination} waxing={p.moon.waxing} />
        </View>
        <Text style={styles.heroTithi}>{p.tithi.displayName}</Text>
        <Text style={styles.heroPaksha}>
          {p.paksha.name} Paksha · {p.masa} Maas
        </Text>
        <View style={styles.heroPills}>
          <Pill label={p.vara.sanskrit} tone="gold" />
          <Pill label={`${p.moon.phaseName} · ${Math.round(p.moon.illumination * 100)}%`} tone="neutral" />
          <Pill label={p.ritu.name + ' Ritu'} tone="neutral" />
        </View>

        <View style={styles.sunRow}>
          <View style={styles.sunItem}>
            <Ionicons name="sunny" size={18} color={colors.accentWarm} />
            <Text style={styles.sunLabel}>Sunrise</Text>
            <Text style={styles.sunVal}>{formatTime(p.sun.rise)}</Text>
          </View>
          <View style={styles.sunDivider} />
          <View style={styles.sunItem}>
            <Ionicons name="contrast" size={18} color={colors.accent} />
            <Text style={styles.sunLabel}>Solar Noon</Text>
            <Text style={styles.sunVal}>{formatTime(p.sun.noon)}</Text>
          </View>
          <View style={styles.sunDivider} />
          <View style={styles.sunItem}>
            <Ionicons name="moon" size={18} color={colors.accentPink} />
            <Text style={styles.sunLabel}>Sunset</Text>
            <Text style={styles.sunVal}>{formatTime(p.sun.set)}</Text>
          </View>
        </View>
      </GlassCard>

      {/* Festival banner */}
      {todaysFestivals.length > 0 && (
        <Pressable onPress={() => router.push('/festivals')}>
          <LinearGradient
            colors={['rgba(255,92,138,0.22)', 'rgba(157,78,221,0.14)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.festBanner}
          >
            <Text style={styles.festEmoji}>{todaysFestivals[0].emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.festName}>{todaysFestivals[0].name}</Text>
              <Text style={styles.festSub} numberOfLines={1}>
                {todaysFestivals.length > 1
                  ? `+${todaysFestivals.length - 1} more today · ${todaysFestivals[0].description}`
                  : todaysFestivals[0].description}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textDim} />
          </LinearGradient>
        </Pressable>
      )}

      {/* Now — current Choghadiya */}
      {currentChoghadiya && (
        <Pressable onPress={() => router.push('/muhurat')}>
          <GlassCard style={styles.nowCard}>
            <View
              style={[
                styles.nowDot,
                {
                  backgroundColor:
                    currentChoghadiya.type === 'good'
                      ? '#3FB984'
                      : currentChoghadiya.type === 'bad'
                        ? '#C9184A'
                        : '#9A7B3A',
                },
              ]}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.nowLabel}>RIGHT NOW · {currentChoghadiya.period.toUpperCase()} CHOGHADIYA</Text>
              <Text style={styles.nowValue}>
                {currentChoghadiya.name} — {currentChoghadiya.meaning}
              </Text>
            </View>
            <Text style={styles.nowEnd}>till {formatTime(currentChoghadiya.end)}</Text>
          </GlassCard>
        </Pressable>
      )}

      {/* Panchang — five limbs */}
      <SectionLabel right={<LinkText label="Full panchang" onPress={() => router.push(`/day/${dateKey(now)}`)} />}>
        Panchang
      </SectionLabel>
      <View style={styles.limbGrid}>
        {limbs.map((l) => (
          <GlassCard key={l.label} style={styles.limbCard}>
            <Ionicons name={l.icon} size={16} color={colors.accent} />
            <Text style={styles.limbLabel}>{l.label}</Text>
            <Text style={styles.limbValue} numberOfLines={1} adjustsFontSizeToFit>
              {l.value}
            </Text>
            <Text style={styles.limbSub} numberOfLines={1}>
              {l.sub}
            </Text>
          </GlassCard>
        ))}
      </View>

      {/* Sun, Moon & Graha */}
      <SectionLabel>Sky Today</SectionLabel>
      <GlassCard>
        <View style={styles.skyRow}>
          <View style={styles.skyCol}>
            <Text style={styles.skySymbol}>{p.surya.rasi.symbol}</Text>
            <Text style={styles.skyVal}>{p.surya.rasi.name}</Text>
            <Text style={styles.skyLabel}>Sun · {Math.floor(p.surya.degrees)}°</Text>
          </View>
          <View style={styles.sunDivider} />
          <View style={styles.skyCol}>
            <Text style={styles.skySymbol}>{p.rasi.symbol}</Text>
            <Text style={styles.skyVal}>{p.rasi.name}</Text>
            <Text style={styles.skyLabel}>Moon sign</Text>
          </View>
        </View>
        <View style={styles.skyDivider} />
        <View style={styles.skyRow}>
          <View style={styles.skyTimeItem}>
            <Ionicons name="arrow-up-circle" size={16} color={colors.accent} />
            <Text style={styles.skyTimeLabel}>Moonrise</Text>
            <Text style={styles.skyTimeVal}>{formatTime(p.moon.rise)}</Text>
          </View>
          <View style={styles.sunDivider} />
          <View style={styles.skyTimeItem}>
            <Ionicons name="arrow-down-circle" size={16} color={colors.accentPink} />
            <Text style={styles.skyTimeLabel}>Moonset</Text>
            <Text style={styles.skyTimeVal}>{formatTime(p.moon.set)}</Text>
          </View>
        </View>
      </GlassCard>

      <LinearGradient
        colors={['rgba(255,122,26,0.22)', 'rgba(245,196,81,0.10)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.sankrantiBanner}
      >
        <View style={styles.sankrantiIcon}>
          <Ionicons name="sunny" size={20} color={colors.accentWarm} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.sankrantiLabel}>NEXT SANKRANTI · SUN ENTERS {sankranti.toRashi.name.toUpperCase()}</Text>
          <Text style={styles.sankrantiName}>{sankranti.name}</Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={styles.sankrantiDate}>{shortDate(sankranti.date)}</Text>
          <Text style={styles.sankrantiRel}>{relativeDay(sankranti.date)}</Text>
        </View>
      </LinearGradient>

      {/* Samvat */}
      <SectionLabel>Hindu Era</SectionLabel>
      <GlassCard style={styles.samvatCard}>
        <View style={styles.samvatItem}>
          <Text style={styles.samvatYear}>{p.samvat.vikram}</Text>
          <Text style={styles.samvatLabel}>Vikram Samvat</Text>
        </View>
        <View style={styles.sunDivider} />
        <View style={styles.samvatItem}>
          <Text style={styles.samvatYear}>{p.samvat.shaka}</Text>
          <Text style={styles.samvatLabel}>Shaka Samvat</Text>
        </View>
        <View style={styles.sunDivider} />
        <View style={styles.samvatItem}>
          <Text style={[styles.samvatYear, { fontSize: 18 }]}>{p.ritu.name}</Text>
          <Text style={styles.samvatLabel}>{p.ritu.en} Ritu</Text>
        </View>
      </GlassCard>
    </Screen>
  );
}

function LinkText({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} hitSlop={8} style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
      <Text style={{ ...type.label, color: colors.accent }}>{label}</Text>
      <Ionicons name="chevron-forward" size={13} color={colors.accent} />
    </Pressable>
  );
}

export function dateKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', paddingTop: spacing.xl, paddingBottom: spacing.lg },
  heroGlowWrap: { marginBottom: spacing.sm },
  heroTithi: { ...type.hero, fontSize: 38, color: colors.text },
  heroPaksha: { ...type.body, color: colors.textDim, marginTop: 2 },
  heroPills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center', marginTop: spacing.md },
  sunRow: {
    flexDirection: 'row',
    marginTop: spacing.lg,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)',
    alignSelf: 'stretch',
  },
  sunItem: { flex: 1, alignItems: 'center', gap: 3 },
  sunDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.08)' },
  sunLabel: { ...type.caption, color: colors.textMuted },
  sunVal: { ...type.title, color: colors.text },

  festBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: 'rgba(255,92,138,0.25)',
    marginTop: spacing.lg,
  },
  festEmoji: { fontSize: 30 },
  festName: { ...type.h3, color: colors.text },
  festSub: { ...type.caption, color: colors.textDim, marginTop: 2 },

  nowCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.md },
  nowDot: { width: 10, height: 10, borderRadius: 5 },
  nowLabel: { ...type.micro, color: colors.textMuted },
  nowValue: { ...type.title, color: colors.text, marginTop: 3 },
  nowEnd: { ...type.caption, color: colors.textMuted },

  limbGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  limbCard: { width: '47.8%', gap: 4, paddingVertical: spacing.md },
  limbLabel: { ...type.micro, color: colors.textMuted, marginTop: 2 },
  limbValue: { ...type.h3, color: colors.text },
  limbSub: { ...type.caption, color: colors.textFaint },

  samvatCard: { flexDirection: 'row', alignItems: 'center' },
  samvatItem: { flex: 1, alignItems: 'center', gap: 3 },
  samvatYear: { ...type.h2, color: colors.accent },
  samvatLabel: { ...type.caption, color: colors.textMuted },

  skyRow: { flexDirection: 'row', alignItems: 'center' },
  skyCol: { flex: 1, alignItems: 'center', gap: 2 },
  skySymbol: { fontSize: 26, color: colors.accent },
  skyVal: { ...type.title, color: colors.text },
  skyLabel: { ...type.caption, color: colors.textMuted },
  skyDivider: { height: 1, backgroundColor: 'rgba(255,255,255,0.08)', marginVertical: spacing.lg },
  skyTimeItem: { flex: 1, alignItems: 'center', gap: 3 },
  skyTimeLabel: { ...type.caption, color: colors.textMuted },
  skyTimeVal: { ...type.title, color: colors.text },

  sankrantiBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: 'rgba(255,122,26,0.25)',
    marginTop: spacing.md,
  },
  sankrantiIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,122,26,0.14)',
  },
  sankrantiLabel: { ...type.micro, fontSize: 9, color: colors.accentWarm },
  sankrantiName: { ...type.h3, color: colors.text, marginTop: 2 },
  sankrantiDate: { ...type.title, color: colors.accent },
  sankrantiRel: { ...type.caption, color: colors.textMuted, marginTop: 1 },
});
