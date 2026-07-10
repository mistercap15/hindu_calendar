import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Screen, ScreenHeader } from '../../components/Screen';
import { GlassCard, Pill, SectionLabel } from '../../components/ui';
import { colors, radius, spacing, type } from '../../constants/theme';
import { ChoghadiyaSlot, Hora } from '../../lib/panchang';
import { addDays, formatDuration, formatTime, isSameDay, longDate } from '../../lib/format';
import { useI18n } from '../../lib/i18n';
import { usePanchang } from '../../hooks/usePanchang';

const qualityColor = { good: '#3FB984', bad: '#C9184A', neutral: '#9A7B3A' } as const;

export default function MuhuratScreen() {
  const router = useRouter();
  const { t } = useI18n();
  const today = useMemo(() => new Date(), []);
  const [offset, setOffset] = useState(0);
  const date = useMemo(() => addDays(today, offset), [today, offset]);
  const now = useMemo(() => new Date(), []);

  const { muhurats, choghadiya, horas, yogas } = usePanchang(date);
  const isToday = isSameDay(date, now);

  const dayChogh = choghadiya.filter((c) => c.period === 'day');
  const nightChogh = choghadiya.filter((c) => c.period === 'night');
  const dayHora = horas.filter((h) => h.period === 'day');
  const nightHora = horas.filter((h) => h.period === 'night');

  const step = (n: number) => {
    setOffset((o) => o + n);
  };

  return (
    <Screen>
      <ScreenHeader title={t('muhurat.title')} subtitle={t('muhurat.subtitle')} />

      {/* Shubh Muhurat finder CTA */}
      <Pressable onPress={() => router.push('/muhurat-finder')}>
        <LinearGradient
          colors={['rgba(255,122,26,0.24)', 'rgba(245,196,81,0.10)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.finderCta}
        >
          <View style={styles.finderIcon}>
            <Ionicons name="sparkles" size={20} color={colors.accentWarm} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.finderTitle}>{t('muhurat.finderTitle')}</Text>
            <Text style={styles.finderSub}>{t('muhurat.finderSub')}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.textDim} />
        </LinearGradient>
      </Pressable>

      {/* Day stepper */}
      <GlassCard style={styles.stepper}>
        <Pressable onPress={() => step(-1)} hitSlop={10} style={styles.stepBtn}>
          <Ionicons name="chevron-back" size={20} color={colors.accent} />
        </Pressable>
        <Pressable onPress={() => setOffset(0)} style={{ flex: 1, alignItems: 'center' }}>
          <Text style={styles.stepDate}>{isToday ? t('muhurat.today') : longDate(date).split(',')[0]}</Text>
          <Text style={styles.stepSub}>{longDate(date)}</Text>
        </Pressable>
        <Pressable onPress={() => step(1)} hitSlop={10} style={styles.stepBtn}>
          <Ionicons name="chevron-forward" size={20} color={colors.accent} />
        </Pressable>
      </GlassCard>

      {/* Key windows */}
      <SectionLabel>{t('muhurat.keyWindows')}</SectionLabel>
      <View style={{ gap: spacing.sm }}>
        {muhurats.map((m) => {
          const active = isToday && now >= m.start && now < m.end;
          return (
            <GlassCard key={m.name} style={[styles.window, active && styles.windowActive]}>
              <View style={[styles.qBar, { backgroundColor: qualityColor[m.quality] }]} />
              <View style={{ flex: 1 }}>
                <View style={styles.windowTop}>
                  <Text style={styles.windowName}>{m.name}</Text>
                  {active && <Text style={styles.liveTag}>NOW</Text>}
                  <Ionicons
                    name={m.quality === 'good' ? 'checkmark-circle' : 'alert-circle'}
                    size={16}
                    color={qualityColor[m.quality]}
                  />
                </View>
                <Text style={styles.windowTime}>
                  {formatTime(m.start)} – {formatTime(m.end)}
                  <Text style={styles.windowDur}> · {formatDuration(m.start, m.end)}</Text>
                </Text>
                {m.note ? <Text style={styles.windowNote}>{m.note}</Text> : null}
              </View>
            </GlassCard>
          );
        })}
      </View>

      {/* Auspicious yogas */}
      <SectionLabel>{t('muhurat.auspiciousYogas')}</SectionLabel>
      {yogas.length > 0 ? (
        <View style={{ gap: spacing.sm }}>
          {yogas.map((y, i) => (
            <GlassCard key={i} style={styles.yoga}>
              <View style={styles.yogaIcon}>
                <Ionicons name="sparkles" size={16} color="#5FE0A8" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.yogaName}>{y.name}</Text>
                <Text style={styles.yogaNote}>
                  {y.note} · {y.nakshatra}
                </Text>
              </View>
              <Text style={styles.yogaTime}>
                {formatTime(y.start)} – {formatTime(y.end)}
              </Text>
            </GlassCard>
          ))}
        </View>
      ) : (
        <GlassCard>
          <Text style={styles.empty}>{t('muhurat.noYoga')}</Text>
        </GlassCard>
      )}

      <SectionLabel>{t('muhurat.dayChoghadiya')}</SectionLabel>
      <ChoghadiyaList slots={dayChogh} now={now} isToday={isToday} />

      <SectionLabel>{t('muhurat.nightChoghadiya')}</SectionLabel>
      <ChoghadiyaList slots={nightChogh} now={now} isToday={isToday} />

      {/* Hora */}
      <SectionLabel>{t('muhurat.dayHora')}</SectionLabel>
      <HoraList horas={dayHora} now={now} isToday={isToday} />

      <SectionLabel>{t('muhurat.nightHora')}</SectionLabel>
      <HoraList horas={nightHora} now={now} isToday={isToday} />

      <Text style={styles.disclaimer}>
        Timings are computed from sunrise/sunset for your selected location. Verify critical muhurats with a local
        panchang.
      </Text>
    </Screen>
  );
}

function ChoghadiyaList({ slots, now, isToday }: { slots: ChoghadiyaSlot[]; now: Date; isToday: boolean }) {
  return (
    <View style={styles.choghWrap}>
      {slots.map((c, i) => {
        const active = isToday && now >= c.start && now < c.end;
        return (
          <View key={i} style={[styles.chogh, active && styles.choghActive]}>
            <View style={[styles.choghDot, { backgroundColor: qualityColor[c.type] }]} />
            <View style={{ flex: 1 }}>
              <Text style={styles.choghName}>
                {c.name}
                {active ? '  •  now' : ''}
              </Text>
              <Text style={styles.choghMeaning} numberOfLines={1}>
                {c.meaning}
              </Text>
            </View>
            <Text style={styles.choghTime}>
              {formatTime(c.start)} – {formatTime(c.end)}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

function HoraList({ horas, now, isToday }: { horas: Hora[]; now: Date; isToday: boolean }) {
  const planetTone = (q: Hora['quality']): 'good' | 'bad' | 'gold' =>
    q === 'benefic' ? 'good' : q === 'malefic' ? 'bad' : 'gold';
  return (
    <View style={styles.choghWrap}>
      {horas.map((h, i) => {
        const active = isToday && now >= h.start && now < h.end;
        return (
          <View key={i} style={[styles.chogh, active && styles.choghActive]}>
            <Text style={[styles.horaSymbol, { color: h.color }]}>{h.symbol}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.choghName}>
                {h.planet} <Text style={styles.horaSan}>· {h.sanskrit}</Text>
                {active ? '  • now' : ''}
              </Text>
              <Text style={styles.choghMeaning} numberOfLines={1}>
                {h.goodFor}
              </Text>
            </View>
            <View style={{ alignItems: 'flex-end', gap: 3 }}>
              <Text style={styles.choghTime}>
                {formatTime(h.start)} – {formatTime(h.end)}
              </Text>
              <Pill label={h.quality} tone={planetTone(h.quality)} />
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  finderCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: 'rgba(255,122,26,0.28)',
    marginBottom: spacing.md,
  },
  finderIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,122,26,0.14)',
  },
  finderTitle: { ...type.h3, color: colors.text },
  finderSub: { ...type.caption, color: colors.textDim, marginTop: 2 },

  stepper: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.md },
  stepBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(245,196,81,0.10)',
  },
  stepDate: { ...type.h3, color: colors.text },
  stepSub: { ...type.caption, color: colors.textMuted, marginTop: 1 },

  window: { flexDirection: 'row', gap: spacing.md, paddingVertical: spacing.md, alignItems: 'center' },
  windowActive: { borderColor: 'rgba(245,196,81,0.4)', backgroundColor: 'rgba(245,196,81,0.07)' },
  qBar: { width: 4, alignSelf: 'stretch', borderRadius: 2 },
  windowTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  windowName: { ...type.title, color: colors.text, flex: 1 },
  liveTag: {
    ...type.micro,
    fontSize: 9,
    color: colors.bg,
    backgroundColor: colors.accent,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    overflow: 'hidden',
  },
  windowTime: { ...type.label, color: colors.textDim, marginTop: 3 },
  windowDur: { color: colors.textFaint, fontWeight: '500' },
  windowNote: { ...type.caption, color: colors.textMuted, marginTop: 3 },

  choghWrap: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
  },
  chogh: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: 11,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.06)',
  },
  choghActive: { marginHorizontal: -spacing.lg, paddingHorizontal: spacing.lg, backgroundColor: 'rgba(245,196,81,0.07)' },
  choghDot: { width: 9, height: 9, borderRadius: 4.5 },
  choghName: { ...type.title, color: colors.text },
  choghMeaning: { ...type.caption, color: colors.textMuted, marginTop: 1 },
  choghTime: { ...type.label, color: colors.textDim },

  yoga: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  yogaIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(63,185,132,0.14)',
  },
  yogaName: { ...type.title, color: colors.text },
  yogaNote: { ...type.caption, color: colors.textMuted, marginTop: 2 },
  yogaTime: { ...type.caption, color: colors.textDim, textAlign: 'right', maxWidth: 92 },

  horaSymbol: { fontSize: 19, width: 22, textAlign: 'center' },
  horaSan: { ...type.caption, color: colors.textMuted },

  empty: { ...type.body, color: colors.textMuted, textAlign: 'center', paddingVertical: spacing.sm },
  disclaimer: { ...type.caption, color: colors.textFaint, marginTop: spacing.lg, lineHeight: 17 },
});
