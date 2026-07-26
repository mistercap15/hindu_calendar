import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CosmicBackground } from '../../components/CosmicBackground';
import { FestivalIcon } from '../../components/FestivalIcon';
import { MoonPhase } from '../../components/MoonPhase';
import { DetailRow, Divider, GlassCard, Pill, SectionLabel } from '../../components/ui';
import { colors, spacing, type } from '../../constants/theme';
import { useSettings } from '../../context/SettingsContext';
import { getFestivals } from '../../lib/festivals';
import { formatTime, formatTimeRange, longDate } from '../../lib/format';
import { useI18n } from '../../lib/i18n';
import { getAuspiciousYogas, getMuhurats, getPanchang } from '../../lib/panchang';

const qualityColor = { good: '#3FB984', bad: '#C9184A', neutral: '#9A7B3A' } as const;

export default function DayDetail() {
  const { date: dateParam } = useLocalSearchParams<{ date: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { location } = useSettings();
  const { t } = useI18n();

  const date = useMemo(() => {
    const [y, m, d] = (dateParam || '').split('-').map(Number);
    const dt = new Date(y, (m || 1) - 1, d || 1, 12, 0, 0);
    return isNaN(dt.getTime()) ? new Date() : dt;
  }, [dateParam]);

  const { p, muhurats, festivals, yogas } = useMemo(() => {
    const pan = getPanchang(date, location.lat, location.lng);
    return {
      p: pan,
      muhurats: getMuhurats(pan),
      festivals: getFestivals(date, date, location.lat, location.lng),
      yogas: getAuspiciousYogas(date, location.lat, location.lng),
    };
  }, [date, location.lat, location.lng]);

  return (
    <CosmicBackground>
      <View style={[styles.topBar, { paddingTop: insets.top + 6 }]}>
        <Pressable onPress={() => router.back()} hitSlop={10} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </Pressable>
        <Text style={styles.topTitle}>{t('day.panchang')}</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: insets.bottom + 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <GlassCard highlight style={styles.hero}>
          <MoonPhase size={92} illumination={p.moon.illumination} waxing={p.moon.waxing} />
          <Text style={styles.heroDate}>{longDate(date)}</Text>
          <Text style={styles.heroTithi}>
            {p.paksha.name} {p.tithi.displayName}
          </Text>
          <View style={styles.heroPills}>
            <Pill label={`${p.masa} Maas`} tone="gold" />
            <Pill label={p.vara.sanskrit} tone="neutral" />
            <Pill label={p.moon.phaseName} tone="neutral" />
          </View>
        </GlassCard>

        {festivals.length > 0 && (
          <>
            <SectionLabel>{t('day.festivalsVrats')}</SectionLabel>
            <View style={{ gap: spacing.sm }}>
              {festivals.map((f, i) => (
                <GlassCard key={i} style={styles.festItem}>
                  <FestivalIcon id={f.id} emoji={f.emoji} size={34} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.festName}>{f.name}</Text>
                    <Text style={styles.festDesc}>{f.description}</Text>
                    {f.significance ? <Text style={styles.festSig}>✦ {f.significance}</Text> : null}
                  </View>
                </GlassCard>
              ))}
            </View>
          </>
        )}

        {/* Five limbs */}
        <SectionLabel>{t('day.fiveLimbs')}</SectionLabel>
        <GlassCard>
          <DetailRow label="Tithi" value={`${p.paksha.name} ${p.tithi.displayName}`} sub={endLabel(p.tithi.end)} accent={colors.accent} />
          <Divider />
          <DetailRow label="Nakshatra" value={p.nakshatra.name} sub={`${p.nakshatra.lord} · ${endLabel(p.nakshatra.end)}`} />
          <Divider />
          <DetailRow label="Yoga" value={p.yoga.name} sub={endLabel(p.yoga.end)} />
          <Divider />
          <DetailRow label="Karana" value={p.karana.name} sub={endLabel(p.karana.end)} />
          <Divider />
          <DetailRow label="Vara" value={p.vara.en} sub={p.vara.lord} />
        </GlassCard>

        {/* Nakshatra detail */}
        <SectionLabel>{t('today.nakshatra')} · {p.nakshatra.name}</SectionLabel>
        <GlassCard>
          <DetailRow label="Deity" value={p.nakshatra.deity} />
          <Divider />
          <DetailRow label="Symbol" value={p.nakshatra.symbol} />
          <Divider />
          <DetailRow label="Ruling planet" value={p.nakshatra.lord} />
          <Divider />
          <DetailRow label="Moon sign (Rasi)" value={`${p.rasi.symbol} ${p.rasi.name} · ${p.rasi.en}`} />
        </GlassCard>

        {/* Sun, Moon & calendar */}
        <SectionLabel>{t('day.sunMoon')}</SectionLabel>
        <GlassCard>
          <DetailRow label="Sunrise" value={formatTime(p.sun.rise)} accent={colors.accentWarm} />
          <Divider />
          <DetailRow label="Sunset" value={formatTime(p.sun.set)} accent={colors.accentPink} />
          <Divider />
          <DetailRow label="Moonrise" value={formatTime(p.moon.rise)} />
          <Divider />
          <DetailRow label="Moonset" value={formatTime(p.moon.set)} />
          <Divider />
          <DetailRow label="Sun sign (Surya)" value={`${p.surya.rasi.symbol} ${p.surya.rasi.name} · ${Math.floor(p.surya.degrees)}°`} />
          <Divider />
          <DetailRow label="Lunar month" value={`${p.masa} (${p.paksha.en})`} />
          <Divider />
          <DetailRow label="Ritu (season)" value={`${p.ritu.name}${p.ritu.en ? ` · ${p.ritu.en}` : ''}`} />
          <Divider />
          <DetailRow label="Vikram Samvat" value={String(p.samvat.vikram)} />
          <Divider />
          <DetailRow label="Shaka Samvat" value={String(p.samvat.shaka)} />
        </GlassCard>

        {/* Auspicious yogas */}
        {yogas.length > 0 && (
          <>
            <SectionLabel>{t('muhurat.auspiciousYogas')}</SectionLabel>
            <GlassCard>
              {yogas.map((y, i) => (
                <React.Fragment key={i}>
                  {i > 0 && <Divider />}
                  <DetailRow label={y.name} value={formatTimeRange(y.start, y.end)} sub={y.nakshatra} accent="#5FE0A8" />
                </React.Fragment>
              ))}
            </GlassCard>
          </>
        )}

        {/* Muhurats */}
        <SectionLabel>{t('day.muhurat')}</SectionLabel>
        <View style={{ gap: spacing.sm }}>
          {muhurats.map((m) => (
            <GlassCard key={m.name} style={styles.muhurat}>
              <View style={[styles.qBar, { backgroundColor: qualityColor[m.quality] }]} />
              <View style={{ flex: 1 }}>
                <Text style={styles.muhuratName}>{m.name}</Text>
                {m.note ? <Text style={styles.muhuratNote}>{m.note}</Text> : null}
              </View>
              <Text style={[styles.muhuratTime, { color: qualityColor[m.quality] }]}>
                {formatTimeRange(m.start, m.end)}
              </Text>
            </GlassCard>
          ))}
        </View>
      </ScrollView>
    </CosmicBackground>
  );
}

function endLabel(d?: Date) {
  return d ? `upto ${formatTime(d)}` : '';
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topTitle: { ...type.title, color: colors.text },

  hero: { alignItems: 'center', paddingVertical: spacing.xl },
  heroDate: { ...type.label, color: colors.textMuted, marginTop: spacing.md },
  heroTithi: { ...type.h1, fontSize: 26, color: colors.text, marginTop: 4, textAlign: 'center' },
  heroPills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center', marginTop: spacing.md },

  festItem: { flexDirection: 'row', gap: spacing.md },
  festEmoji: { fontSize: 30 },
  festName: { ...type.h3, color: colors.text },
  festDesc: { ...type.caption, color: colors.textDim, marginTop: 3, lineHeight: 17 },
  festSig: { ...type.caption, color: colors.accent, marginTop: 5 },

  muhurat: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  qBar: { width: 4, alignSelf: 'stretch', borderRadius: 2 },
  muhuratName: { ...type.title, color: colors.text },
  muhuratNote: { ...type.caption, color: colors.textMuted, marginTop: 2 },
  muhuratTime: { ...type.label, textAlign: 'right' },
});
