import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Sharing from 'expo-sharing';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { captureRef } from 'react-native-view-shot';
import { CosmicBackground } from '../../components/CosmicBackground';
import { FestivalArtwork } from '../../components/FestivalArtwork';
import { FestivalShareCard } from '../../components/FestivalShareCard';
import { colors, radius, spacing, type } from '../../constants/theme';
import { useSettings } from '../../context/SettingsContext';
import { getFestivalMeta, nextOccurrence } from '../../lib/festivals';
import { FESTIVAL_GUIDE } from '../../lib/festival-guide';
import { longDate, relativeDay } from '../../lib/format';
import { useI18n } from '../../lib/i18n';
import { dateKey } from '../(tabs)/index';

export default function FestivalDetail() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { location } = useSettings();
  const { t } = useI18n();
  const { id } = useLocalSearchParams<{ id: string }>();

  const meta = useMemo(() => getFestivalMeta(id), [id]);
  const guide = FESTIVAL_GUIDE[id] ?? {};
  const next = useMemo(() => (meta ? nextOccurrence(id, location.lat, location.lng) : undefined), [id, meta, location.lat, location.lng]);
  const shotRef = useRef<View>(null);
  const [sharing, setSharing] = useState(false);

  const onShareFestival = async () => {
    if (!meta || sharing) return;
    setSharing(true);
    try {
      await captureRef(shotRef, { format: 'png', quality: 1 });
      const uri = await captureRef(shotRef, { format: 'png', quality: 1 });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: meta.name });
      }
    } catch {
      // User cancelled or capture failed — keep the detail screen uninterrupted.
    } finally {
      setSharing(false);
    }
  };

  if (!meta) {
    return (
      <CosmicBackground>
        <View style={[styles.topBar, { paddingTop: insets.top + 6 }]}>
          <Pressable onPress={() => router.back()} hitSlop={10} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={22} color={colors.text} />
          </Pressable>
        </View>
        <Text style={styles.missing}>Festival not found.</Text>
      </CosmicBackground>
    );
  }

  return (
    <CosmicBackground>
      <View style={[styles.topBar, { paddingTop: insets.top + 6 }]}>
        <Pressable onPress={() => router.back()} hitSlop={10} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </Pressable>
        <Text style={styles.topTitle} numberOfLines={1}>{meta.name}</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: insets.bottom + 48 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <LinearGradient
          colors={['rgba(255,92,138,0.24)', 'rgba(157,78,221,0.14)', 'rgba(255,122,26,0.10)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <FestivalArtwork id={meta.id} deity={meta.deity} name={meta.name} size={116} />
          <Text style={styles.heroName}>{meta.name}</Text>
          {meta.deity ? <Text style={styles.heroDeity}>{meta.deity}</Text> : null}
          <Pressable style={styles.shareFestivalBtn} onPress={onShareFestival} disabled={sharing}>
            {sharing ? <ActivityIndicator size="small" color={colors.accent} /> : <Ionicons name="share-social" size={14} color={colors.accent} />}
            <Text style={styles.shareFestivalText}>Share festival card</Text>
          </Pressable>
          {next && (
            <Pressable style={styles.nextPill} onPress={() => router.push(`/day/${dateKey(next)}`)}>
              <Ionicons name="calendar" size={13} color={colors.accent} />
              <Text style={styles.nextText}>{longDate(next)} · {relativeDay(next)}</Text>
              <Ionicons name="chevron-forward" size={13} color={colors.accent} />
            </Pressable>
          )}
        </LinearGradient>

        {/* Significance */}
        {meta.significance && (
          <Section icon="sparkles" title={t('fest.significance')}>
            <Text style={styles.body}>{meta.significance}</Text>
            <Text style={[styles.body, { marginTop: spacing.sm }]}>{meta.description}</Text>
          </Section>
        )}

        {/* Vidhi */}
        {guide.vidhi && guide.vidhi.length > 0 && (
          <Section icon="list" title={t('fest.vidhi')}>
            {guide.vidhi.map((step, i) => (
              <View key={i} style={styles.stepRow}>
                <View style={styles.stepNum}>
                  <Text style={styles.stepNumText}>{i + 1}</Text>
                </View>
                <Text style={styles.stepText}>{step}</Text>
              </View>
            ))}
          </Section>
        )}

        {/* Fasting */}
        {guide.fasting && (
          <Section icon="restaurant" title={t('fest.fasting')}>
            <Text style={styles.body}>{guide.fasting}</Text>
          </Section>
        )}

        {/* Katha */}
        {guide.katha && (
          <Section icon="book" title={t('fest.katha')}>
            <Text style={styles.body}>{guide.katha}</Text>
          </Section>
        )}

        {/* Mantra */}
        {guide.mantra && (
          <View style={styles.mantraCard}>
            <Text style={styles.mantraLabel}>{t('fest.mantra')}</Text>
            <Text style={styles.mantraText}>{guide.mantra}</Text>
          </View>
        )}

        <View style={styles.offscreen} pointerEvents="none" collapsable={false}>
          <FestivalShareCard ref={shotRef} festival={meta} date={next} />
        </View>

        <Text style={styles.disclaimer}>
          Observances and dates vary by region and tradition. Please follow your family’s custom and local panchang.
        </Text>
      </ScrollView>
    </CosmicBackground>
  );
}

function Section({ icon, title, children }: { icon: keyof typeof Ionicons.glyphMap; title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHead}>
        <Ionicons name={icon} size={16} color={colors.accent} />
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
  backBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.06)', alignItems: 'center', justifyContent: 'center' },
  topTitle: { ...type.title, color: colors.text, flex: 1 },
  missing: { ...type.body, color: colors.textMuted, textAlign: 'center', marginTop: spacing.xl },

  hero: { borderRadius: radius.xl, padding: spacing.xl, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,92,138,0.3)' },
  heroName: { ...type.h1, fontSize: 26, color: colors.text, marginTop: spacing.sm, textAlign: 'center' },
  heroDeity: { ...type.label, color: colors.accent, marginTop: 4 },
  shareFestivalBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: spacing.lg,
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: 'rgba(245,196,81,0.13)',
    borderWidth: 1,
    borderColor: 'rgba(245,196,81,0.32)',
  },
  shareFestivalText: { ...type.label, color: colors.accent, fontWeight: '800' },
  nextPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: spacing.lg,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(245,196,81,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(245,196,81,0.25)',
  },
  nextText: { ...type.label, color: colors.accent },

  section: { marginTop: spacing.xl },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: spacing.md },
  sectionTitle: { ...type.h3, color: colors.text },
  body: { ...type.body, color: colors.textDim, lineHeight: 23 },

  stepRow: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.md },
  stepNum: { width: 24, height: 24, borderRadius: 12, backgroundColor: 'rgba(245,196,81,0.15)', alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  stepNumText: { ...type.caption, color: colors.accent, fontWeight: '800' },
  stepText: { ...type.body, color: colors.textDim, flex: 1, lineHeight: 22 },

  mantraCard: {
    marginTop: spacing.xl,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: 'rgba(245,196,81,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(245,196,81,0.22)',
    alignItems: 'center',
  },
  mantraLabel: { ...type.micro, color: colors.accent, letterSpacing: 1.5 },
  mantraText: { ...type.h3, color: colors.text, marginTop: spacing.sm, textAlign: 'center', lineHeight: 30 },

  offscreen: { position: 'absolute', left: -9999, top: 0 },
  disclaimer: { ...type.caption, color: colors.textFaint, marginTop: spacing.xl, lineHeight: 17, textAlign: 'center' },
});
