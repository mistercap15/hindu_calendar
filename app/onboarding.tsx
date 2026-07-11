import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CosmicBackground } from '../components/CosmicBackground';
import { colors, radius, spacing, type } from '../constants/theme';
import { useSettings } from '../context/SettingsContext';
import { CITIES } from '../lib/cities';
import { currentPlace } from '../lib/geo';
import { LANGUAGES, useI18n } from '../lib/i18n';
import { requestNotificationPermission } from '../lib/notifications';

const STEPS = 3;

export default function Onboarding() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { location, setCity, setReminders, completeOnboarding } = useSettings();
  const { t, lang, setLang } = useI18n();
  const [step, setStep] = useState(0);
  const [locating, setLocating] = useState(false);

  const finish = () => {
    completeOnboarding();
    router.replace('/(tabs)');
  };

  const useMyLocation = async () => {
    setLocating(true);
    const p = await currentPlace();
    setLocating(false);
    if (p) setCity(p);
  };

  const enableReminders = async () => {
    await requestNotificationPermission();
    setReminders({ enabled: true });
    finish();
  };

  return (
    <CosmicBackground>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24, flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Progress */}
        <View style={styles.dots}>
          {Array.from({ length: STEPS }).map((_, i) => (
            <View key={i} style={[styles.dot, i === step && styles.dotActive]} />
          ))}
        </View>

        {step === 0 && (
          <View style={styles.center}>
            <LinearGradient colors={['#5A4FCF', '#9D4EDD', '#FF7A1A']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.logo}>
              <Text style={styles.logoOm}>ॐ</Text>
            </LinearGradient>
            <Text style={styles.title}>{t('onb.welcomeTitle')}</Text>
            <Text style={styles.body}>{t('onb.welcomeBody')}</Text>

            <Text style={styles.smallLabel}>{t('more.language')}</Text>
            <View style={styles.langRow}>
              {LANGUAGES.map((l) => {
                const active = l.code === lang;
                return (
                  <Pressable key={l.code} onPress={() => setLang(l.code)} style={[styles.langChip, active && styles.chipActive]}>
                    <Text style={[styles.langText, active && { color: colors.accent }]}>{l.native}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}

        {step === 1 && (
          <View style={styles.center}>
            <View style={styles.iconCircle}>
              <Ionicons name="location" size={34} color={colors.accent} />
            </View>
            <Text style={styles.title}>{t('onb.locationTitle')}</Text>
            <Text style={styles.body}>{t('onb.locationBody')}</Text>

            <Pressable style={styles.primaryGhost} onPress={useMyLocation} disabled={locating}>
              {locating ? <ActivityIndicator size="small" color={colors.accent} /> : <Ionicons name="navigate" size={17} color={colors.accent} />}
              <Text style={styles.ghostText}>{t('more.useMyLocation')}</Text>
            </Pressable>

            <Text style={styles.smallLabel}>{t('onb.orPick')}</Text>
            <View style={styles.chips}>
              {CITIES.slice(0, 8).map((c) => {
                const active = c.name === location.name;
                return (
                  <Pressable key={c.name} onPress={() => setCity(c)} style={[styles.chip, active && styles.chipActive]}>
                    <Text style={[styles.chipText, active && { color: colors.accent }]}>{c.name}</Text>
                  </Pressable>
                );
              })}
            </View>
            <Text style={styles.selected}>{t('onb.selected')}: {location.name}</Text>
          </View>
        )}

        {step === 2 && (
          <View style={styles.center}>
            <View style={styles.iconCircle}>
              <Ionicons name="notifications" size={34} color={colors.accent} />
            </View>
            <Text style={styles.title}>{t('onb.remindTitle')}</Text>
            <Text style={styles.body}>{t('onb.remindBody')}</Text>
          </View>
        )}

        <View style={{ flex: 1 }} />

        {/* Actions */}
        <View style={styles.actions}>
          {step < STEPS - 1 ? (
            <>
              <Pressable style={styles.primary} onPress={() => setStep((s) => s + 1)}>
                <Text style={styles.primaryText}>{t('onb.continue')}</Text>
                <Ionicons name="arrow-forward" size={17} color={colors.bg} />
              </Pressable>
              <Pressable onPress={finish} hitSlop={8}>
                <Text style={styles.skip}>{t('onb.skip')}</Text>
              </Pressable>
            </>
          ) : (
            <>
              <Pressable style={styles.primary} onPress={enableReminders}>
                <Text style={styles.primaryText}>{t('onb.enableReminders')}</Text>
              </Pressable>
              <Pressable onPress={finish} hitSlop={8}>
                <Text style={styles.skip}>{t('onb.notNow')}</Text>
              </Pressable>
            </>
          )}
        </View>
      </ScrollView>
    </CosmicBackground>
  );
}

const styles = StyleSheet.create({
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 7, marginBottom: spacing.xl },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.18)' },
  dotActive: { backgroundColor: colors.accent, width: 20 },

  center: { alignItems: 'center', paddingTop: spacing.xl },
  logo: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(245,196,81,0.4)',
  },
  logoOm: { fontSize: 46, color: '#fff', fontWeight: '700' },
  iconCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(245,196,81,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(245,196,81,0.3)',
  },
  title: { ...type.h1, fontSize: 26, color: colors.text, textAlign: 'center', marginTop: spacing.xl },
  body: { ...type.body, color: colors.textDim, textAlign: 'center', lineHeight: 22, marginTop: spacing.md },

  smallLabel: { ...type.micro, color: colors.textFaint, letterSpacing: 1.2, marginTop: spacing.xl, marginBottom: spacing.sm },
  langRow: { flexDirection: 'row', gap: spacing.sm },
  langChip: {
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
  },
  langText: { ...type.title, color: colors.textMuted },

  primaryGhost: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: spacing.xl,
    paddingVertical: 13,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.md,
    backgroundColor: 'rgba(245,196,81,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(245,196,81,0.25)',
  },
  ghostText: { ...type.label, color: colors.accent },

  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'center' },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
  },
  chipActive: { backgroundColor: 'rgba(245,196,81,0.14)', borderColor: 'rgba(245,196,81,0.4)' },
  chipText: { ...type.label, color: colors.textMuted },
  selected: { ...type.caption, color: colors.textMuted, marginTop: spacing.lg },

  actions: { gap: spacing.md, alignItems: 'center', marginTop: spacing.xl },
  primary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    alignSelf: 'stretch',
    paddingVertical: 16,
    borderRadius: radius.md,
    backgroundColor: colors.accent,
  },
  primaryText: { ...type.title, color: colors.bg, fontWeight: '800' },
  skip: { ...type.label, color: colors.textMuted, paddingVertical: 6 },
});
