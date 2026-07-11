import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CosmicBackground } from '../../components/CosmicBackground';
import { colors, radius, spacing, type } from '../../constants/theme';
import { getChant } from '../../lib/aarti';
import { useI18n } from '../../lib/i18n';

const SIZES = [17, 19, 22, 25];

export default function ChantDetail() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  const { id } = useLocalSearchParams<{ id: string }>();
  const chant = useMemo(() => getChant(id), [id]);
  const [sizeIdx, setSizeIdx] = useState(1);

  if (!chant) {
    return (
      <CosmicBackground>
        <View style={[styles.topBar, { paddingTop: insets.top + 6 }]}>
          <Pressable onPress={() => router.back()} hitSlop={10} style={styles.back}>
            <Ionicons name="chevron-back" size={22} color={colors.text} />
          </Pressable>
        </View>
        <Text style={styles.missing}>Not found.</Text>
      </CosmicBackground>
    );
  }

  const onShare = async () => {
    const body = `${chant.title}\n${chant.titleEn}\n\n${chant.lines.join('\n')}${chant.meaning ? `\n\n${chant.meaning}` : ''}`;
    try {
      await Share.share({ message: body });
    } catch {
      // user dismissed the sheet
    }
  };

  return (
    <CosmicBackground>
      <View style={[styles.topBar, { paddingTop: insets.top + 6 }]}>
        <Pressable onPress={() => router.back()} hitSlop={10} style={styles.back}>
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </Pressable>
        <Text style={styles.topTitle} numberOfLines={1}>{chant.titleEn}</Text>
        <Pressable onPress={onShare} hitSlop={10} style={styles.back}>
          <Ionicons name="share-social" size={18} color={colors.accent} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: insets.bottom + 48 }}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={['rgba(245,196,81,0.18)', 'rgba(157,78,221,0.10)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <Text style={styles.heroEmoji}>{chant.emoji}</Text>
          <Text style={styles.heroTitle}>{chant.title}</Text>
          <Text style={styles.heroSub}>{chant.deity}</Text>
          {chant.when ? <Text style={styles.heroWhen}>{chant.when}</Text> : null}
        </LinearGradient>

        {/* Text size control */}
        <View style={styles.sizeRow}>
          <Ionicons name="text" size={15} color={colors.textMuted} />
          <Text style={styles.sizeLabel}>{t('aarti.textSize')}</Text>
          <View style={{ flex: 1 }} />
          {SIZES.map((s, i) => (
            <Pressable key={s} onPress={() => setSizeIdx(i)} style={[styles.sizeBtn, i === sizeIdx && styles.sizeBtnActive]}>
              <Text style={[styles.sizeBtnText, i === sizeIdx && { color: colors.accent }]}>A</Text>
            </Pressable>
          ))}
        </View>

        {/* Verses */}
        <View style={styles.card}>
          {chant.lines.map((line, i) =>
            line === '' ? (
              <View key={i} style={{ height: spacing.md }} />
            ) : (
              <Text key={i} style={[styles.line, { fontSize: SIZES[sizeIdx], lineHeight: SIZES[sizeIdx] * 1.7 }]}>
                {line}
              </Text>
            ),
          )}
        </View>

        {chant.transliteration && (
          <View style={styles.metaCard}>
            <Text style={styles.metaLabel}>{t('aarti.transliteration')}</Text>
            <Text style={styles.metaText}>{chant.transliteration}</Text>
          </View>
        )}

        {chant.meaning && (
          <View style={styles.metaCard}>
            <Text style={styles.metaLabel}>{t('aarti.meaning')}</Text>
            <Text style={styles.metaText}>{chant.meaning}</Text>
          </View>
        )}
      </ScrollView>
    </CosmicBackground>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.md, paddingBottom: spacing.sm },
  back: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.06)', alignItems: 'center', justifyContent: 'center' },
  topTitle: { ...type.title, color: colors.text, flex: 1 },
  missing: { ...type.body, color: colors.textMuted, textAlign: 'center', marginTop: spacing.xl },

  hero: { borderRadius: radius.lg, padding: spacing.xl, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(245,196,81,0.25)' },
  heroEmoji: { fontSize: 40 },
  heroTitle: { ...type.h2, color: colors.text, marginTop: spacing.sm, textAlign: 'center' },
  heroSub: { ...type.label, color: colors.accent, marginTop: 4 },
  heroWhen: { ...type.caption, color: colors.textMuted, marginTop: 6, textAlign: 'center' },

  sizeRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: spacing.lg },
  sizeLabel: { ...type.caption, color: colors.textMuted },
  sizeBtn: { width: 30, height: 30, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.05)' },
  sizeBtnActive: { backgroundColor: 'rgba(245,196,81,0.14)', borderWidth: 1, borderColor: 'rgba(245,196,81,0.35)' },
  sizeBtnText: { ...type.caption, color: colors.textMuted },

  card: {
    marginTop: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
  },
  line: { color: colors.text, textAlign: 'center' },

  metaCard: {
    marginTop: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: 'rgba(245,196,81,0.07)',
    borderWidth: 1,
    borderColor: 'rgba(245,196,81,0.18)',
  },
  metaLabel: { ...type.micro, color: colors.accent, letterSpacing: 1.2, marginBottom: 6 },
  metaText: { ...type.body, color: colors.textDim, lineHeight: 22 },
});
