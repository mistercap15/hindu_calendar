import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import * as Sharing from 'expo-sharing';
import React, { useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import { MoonPhase } from '../../components/MoonPhase';
import { Screen, ScreenHeader } from '../../components/Screen';
import { FestivalIcon } from '../../components/FestivalIcon';
import { ShareableCard } from '../../components/ShareableCard';
import { GlassCard, Pill, SectionLabel } from '../../components/ui';
import { colors, radius, spacing, type } from '../../constants/theme';
import { useSettings } from '../../context/SettingsContext';
import { useNow } from '../../hooks/useNow';
import { usePanchang } from '../../hooks/usePanchang';
import { getFestivals } from '../../lib/festivals';
import { formatTime, formatTimeRange, longDate, relativeDay, shortDate, startOfDay } from '../../lib/format';
import { useI18n } from '../../lib/i18n';
import { getNextSankranti, getObservanceMoments } from '../../lib/panchang';

export default function TodayScreen() {
  const router = useRouter();
  const { location } = useSettings();
  const { t } = useI18n();
  const now = useNow();
  const dayStart = startOfDay(now).getTime();
  const sunrise = useMemo(
    () => getObservanceMoments(new Date(dayStart), location.lat, location.lng).sunrise,
    [dayStart, location.lat, location.lng],
  );
  const { panchang: sunrisePanchang } = usePanchang(sunrise);
  const { panchang: p, choghadiya, muhurats } = usePanchang(now);
  const greetKey = now.getHours() < 12 ? 'today.morning' : now.getHours() < 17 ? 'today.afternoon' : 'today.evening';

  const todaysFestivals = useMemo(
    () => getFestivals(sunrise, sunrise, location.lat, location.lng),
    [sunrise, location.lat, location.lng],
  );

  const sankranti = useMemo(() => getNextSankranti(now), [now]);

  const currentChoghadiya = useMemo(
    () => choghadiya.find((c) => now >= c.start && now < c.end),
    [choghadiya, now],
  );

  const shotRef = useRef<View>(null);
  const [sharing, setSharing] = useState(false);
  const onShare = async () => {
    if (sharing) return;
    setSharing(true);
    try {
      // Two passes: the first lays the off-screen card out, the second captures.
      await captureRef(shotRef, { format: 'png', quality: 1 });
      const uri = await captureRef(shotRef, { format: 'png', quality: 1 });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: "Today's Panchang" });
      }
    } catch {
      // user cancelled or capture failed — no-op
    } finally {
      setSharing(false);
    }
  };

  const limbs = [
    { label: t('today.tithi'), value: p.tithi.displayName, sub: `${p.paksha.name} ${t('common.paksha')}`, icon: 'moon' as const },
    { label: t('today.nakshatra'), value: p.nakshatra.name, sub: p.nakshatra.lord, icon: 'star' as const },
    { label: t('today.yoga'), value: p.yoga.name, sub: t('today.soliLunar'), icon: 'git-merge' as const },
    { label: t('today.karana'), value: p.karana.name, sub: t('today.halfTithi'), icon: 'contract' as const },
  ];

  return (
    <Screen>
      <ScreenHeader title={t(greetKey)} subtitle={longDate(now)} />

      {/* Hero */}
      <GlassCard highlight style={styles.hero}>
        <View style={styles.heroGlowWrap}>
          <MoonPhase size={130} illumination={p.moon.illumination} waxing={p.moon.waxing} />
        </View>
        <Text style={styles.heroPaksha}>TITHI AT SUNRISE</Text>
        <Text style={styles.heroTithi}>{sunrisePanchang.tithi.displayName}</Text>
        <View style={styles.liveTithi}>
          <Text style={styles.liveLabel}>CURRENT TITHI</Text>
          <Text style={styles.liveName}>{p.paksha.name} {p.tithi.displayName}</Text>
          {p.tithi.end && <Text style={styles.liveEnd}>Until {formatTime(p.tithi.end)} · {shortDate(p.tithi.end)}</Text>}
        </View>
        <Text style={styles.heroPaksha}>
          {sunrisePanchang.paksha.name} {t('common.paksha')} · {sunrisePanchang.masa} {t('common.maas')}
        </Text>
        <View style={styles.heroPills}>
          <Pill label={p.vara.sanskrit} tone="gold" />
          <Pill label={`${p.moon.phaseName} · ${Math.round(p.moon.illumination * 100)}%`} tone="neutral" />
          <Pill label={`${p.ritu.name} ${t('common.ritu')}`} tone="neutral" />
        </View>

        <View style={styles.sunRow}>
          <View style={styles.sunItem}>
            <Ionicons name="sunny" size={18} color={colors.accentWarm} />
            <Text style={styles.sunLabel}>{t('today.sunrise')}</Text>
            <Text style={styles.sunVal}>{formatTime(p.sun.rise)}</Text>
          </View>
          <View style={styles.sunDivider} />
          <View style={styles.sunItem}>
            <Ionicons name="contrast" size={18} color={colors.accent} />
            <Text style={styles.sunLabel}>{t('today.solarNoon')}</Text>
            <Text style={styles.sunVal}>{formatTime(p.sun.noon)}</Text>
          </View>
          <View style={styles.sunDivider} />
          <View style={styles.sunItem}>
            <Ionicons name="moon" size={18} color={colors.accentPink} />
            <Text style={styles.sunLabel}>{t('today.sunset')}</Text>
            <Text style={styles.sunVal}>{formatTime(p.sun.set)}</Text>
          </View>
        </View>
      </GlassCard>

      {/* Share */}
      <Pressable style={styles.shareBtn} onPress={onShare} disabled={sharing}>
        {sharing ? (
          <ActivityIndicator size="small" color={colors.accent} />
        ) : (
          <Ionicons name="share-social" size={17} color={colors.accent} />
        )}
        <Text style={styles.shareText}>{t('today.share')}</Text>
      </Pressable>

      {/* Festival banner */}
      {todaysFestivals.length > 0 && (
        <Pressable onPress={() => router.push('/festivals')}>
          <LinearGradient
            colors={['rgba(255,92,138,0.22)', 'rgba(157,78,221,0.14)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.festBanner}
          >
            <FestivalIcon id={todaysFestivals[0].id} emoji={todaysFestivals[0].emoji} size={46} />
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

      {/* Today's muhurat — auspicious & inauspicious windows */}
      <SectionLabel right={<LinkText label={t('today.allTimings')} onPress={() => router.push('/muhurat')} />}>
        {t('today.todaysMuhurat')}
      </SectionLabel>
      <GlassCard style={{ gap: 2 }}>
        {muhurats.map((m, i) => {
          const active = now >= m.start && now < m.end;
          const tint = m.quality === 'good' ? '#3FB984' : m.quality === 'bad' ? '#E5527A' : colors.accent;
          return (
            <View key={m.name} style={[styles.muhRow, i > 0 && styles.muhDivider, active && styles.muhActive]}>
              <View style={[styles.muhDot, { backgroundColor: tint }]} />
              <View style={{ flex: 1 }}>
                <Text style={styles.muhName}>
                  {m.name}
                  {active && <Text style={styles.muhNow}>  · {t('common.now')}</Text>}
                </Text>
                {m.note ? <Text style={styles.muhNote} numberOfLines={1}>{m.note}</Text> : null}
              </View>
              <Text style={[styles.muhTime, { color: tint }]}>{formatTimeRange(m.start, m.end)}</Text>
            </View>
          );
        })}
      </GlassCard>

      {/* Panchang — five limbs */}
      <SectionLabel right={<LinkText label={t('today.fullPanchang')} onPress={() => router.push(`/day/${dateKey(now)}`)} />}>
        {t('today.panchang')}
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
      <SectionLabel>{t('today.skyToday')}</SectionLabel>
      <GlassCard>
        <View style={styles.skyRow}>
          <View style={styles.skyCol}>
            <Text style={styles.skySymbol}>{p.surya.rasi.symbol}</Text>
            <Text style={styles.skyVal}>{p.surya.rasi.name}</Text>
            <Text style={styles.skyLabel}>{t('today.sun')} · {Math.floor(p.surya.degrees)}°</Text>
          </View>
          <View style={styles.sunDivider} />
          <View style={styles.skyCol}>
            <Text style={styles.skySymbol}>{p.rasi.symbol}</Text>
            <Text style={styles.skyVal}>{p.rasi.name}</Text>
            <Text style={styles.skyLabel}>{t('today.moonSign')}</Text>
          </View>
        </View>
        <View style={styles.skyDivider} />
        <View style={styles.skyRow}>
          <View style={styles.skyTimeItem}>
            <Ionicons name="arrow-up-circle" size={16} color={colors.accent} />
            <Text style={styles.skyTimeLabel}>{t('today.moonrise')}</Text>
            <Text style={styles.skyTimeVal}>{formatTime(p.moon.rise)}</Text>
          </View>
          <View style={styles.sunDivider} />
          <View style={styles.skyTimeItem}>
            <Ionicons name="arrow-down-circle" size={16} color={colors.accentPink} />
            <Text style={styles.skyTimeLabel}>{t('today.moonset')}</Text>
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
          <Text style={styles.sankrantiLabel}>{t('today.nextSankranti')} {sankranti.toRashi.name.toUpperCase()}</Text>
          <Text style={styles.sankrantiName}>{sankranti.name}</Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={styles.sankrantiDate}>{shortDate(sankranti.date)}</Text>
          <Text style={styles.sankrantiRel}>{relativeDay(sankranti.date)}</Text>
        </View>
      </LinearGradient>

      {/* Samvat */}
      <SectionLabel>{t('today.hinduEra')}</SectionLabel>
      <GlassCard style={styles.samvatCard}>
        <View style={styles.samvatItem}>
          <Text style={styles.samvatYear}>{p.samvat.vikram}</Text>
          <Text style={styles.samvatLabel}>{t('today.vikramSamvat')}</Text>
        </View>
        <View style={styles.sunDivider} />
        <View style={styles.samvatItem}>
          <Text style={styles.samvatYear}>{p.samvat.shaka}</Text>
          <Text style={styles.samvatLabel}>{t('today.shakaSamvat')}</Text>
        </View>
        <View style={styles.sunDivider} />
        <View style={styles.samvatItem}>
          <Text style={[styles.samvatYear, { fontSize: 18 }]}>{p.ritu.name}</Text>
          <Text style={styles.samvatLabel}>{p.ritu.en} {t('common.ritu')}</Text>
        </View>
      </GlassCard>

      {/* Off-screen card rendered only for image capture */}
      <View style={styles.offscreen} pointerEvents="none" collapsable={false}>
        <ShareableCard ref={shotRef} p={p} city={location.name} festival={todaysFestivals[0]} />
      </View>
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
  heroPaksha: { ...type.body, color: colors.textDim, marginTop: 2, textAlign: 'center' },
  liveTithi: { alignSelf: 'stretch', alignItems: 'center', paddingVertical: 10, marginVertical: 10, borderRadius: radius.md, backgroundColor: 'rgba(245,196,81,0.07)' },
  liveLabel: { ...type.micro, color: colors.textMuted, fontSize: 9 },
  liveName: { ...type.title, color: colors.accent, textAlign: 'center', marginTop: 4 },
  liveEnd: { ...type.caption, color: colors.textMuted, textAlign: 'center', marginTop: 3 },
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
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: spacing.md,
    paddingVertical: 13,
    borderRadius: radius.md,
    backgroundColor: 'rgba(245,196,81,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(245,196,81,0.25)',
  },
  shareText: { ...type.label, color: colors.accent, fontWeight: '700' },
  offscreen: { position: 'absolute', left: -9999, top: 0 },

  festEmoji: { fontSize: 30 },
  festName: { ...type.h3, color: colors.text },
  festSub: { ...type.caption, color: colors.textDim, marginTop: 2 },

  nowCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.md },
  nowDot: { width: 10, height: 10, borderRadius: 5 },
  nowLabel: { ...type.micro, color: colors.textMuted },
  nowValue: { ...type.title, color: colors.text, marginTop: 3 },
  nowEnd: { ...type.caption, color: colors.textMuted },

  muhRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: 11, paddingHorizontal: 6, borderRadius: 10 },
  muhDivider: { borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.06)' },
  muhActive: { backgroundColor: 'rgba(245,196,81,0.08)' },
  muhDot: { width: 9, height: 9, borderRadius: 4.5 },
  muhName: { ...type.title, color: colors.text },
  muhNow: { ...type.caption, color: colors.accent, fontWeight: '700' },
  muhNote: { ...type.caption, color: colors.textMuted, marginTop: 1 },
  muhTime: { ...type.label, fontVariant: ['tabular-nums'] },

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
