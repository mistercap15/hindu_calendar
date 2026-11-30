import { Ionicons } from '@expo/vector-icons';
import { Asset } from 'expo-asset';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import * as MediaLibrary from 'expo-media-library';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { UpdateStatus } from '../../components/UpdateStatus';
import { BottomSheet } from '../../components/BottomSheet';
import { Screen, ScreenHeader } from '../../components/Screen';
import { GlassCard, SectionLabel } from '../../components/ui';
import { colors, radius, spacing, type } from '../../constants/theme';
import { useSettings } from '../../context/SettingsContext';
import { LANGUAGES, useI18n } from '../../lib/i18n';
import { promptReview } from '../../lib/rate';

const UPI_QR = require('../../assets/images/upi-qr.png');

type IconName = keyof typeof Ionicons.glyphMap;

const TECH = [
  'React Native & Expo (SDK 54)',
  'TypeScript',
  'Expo Router',
  'react-native-reanimated & SVG',
  'Custom astronomical panchang engine',
];

const GLOSSARY: { term: string; icon: IconName; desc: string }[] = [
  { term: 'Tithi', icon: 'moon', desc: 'A lunar day — the time for the Moon to move 12° from the Sun. 30 per lunar month.' },
  { term: 'Nakshatra', icon: 'star', desc: 'One of 27 lunar mansions the Moon travels through, each with a presiding deity.' },
  { term: 'Yoga', icon: 'git-merge', desc: 'The sum of solar and lunar longitudes, divided into 27 parts.' },
  { term: 'Karana', icon: 'contract', desc: 'Half of a tithi — there are 11 karanas, 60 in a lunar month.' },
  { term: 'Paksha', icon: 'contrast', desc: 'The fortnight — Shukla (waxing) towards Purnima, Krishna (waning) towards Amavasya.' },
  { term: 'Choghadiya', icon: 'time', desc: 'Eight muhurats each for day and night, classified as auspicious or inauspicious.' },
];

export default function MoreScreen() {
  const router = useRouter();
  const { location, detectLocation, locating, reminders } = useSettings();
  const { t, lang, setLang } = useI18n();
  const { width } = useWindowDimensions();
  const [supportOpen, setSupportOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const qrSize = Math.min(width * 0.62, 280);

  const onUseDevice = async () => {
    const ok = await detectLocation();
    if (!ok) {
      Alert.alert('Location unavailable', 'Please enable location access or pick a city manually.');
    }
  };

  const saveQr = async () => {
    try {
      setSaving(true);
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Please allow photo access to save the QR code.');
        return;
      }
      const asset = Asset.fromModule(UPI_QR);
      await asset.downloadAsync();
      if (!asset.localUri) throw new Error('asset unavailable');
      await MediaLibrary.saveToLibraryAsync(asset.localUri);
      Alert.alert('Saved 📸', 'The UPI QR code has been saved to your gallery.');
    } catch {
      Alert.alert('Could not save', 'Something went wrong. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen>
      <ScreenHeader title={t('more.title')} subtitle={t('more.subtitle')} />

      {/* Location card */}
      <SectionLabel>{t('more.location')}</SectionLabel>
      <GlassCard highlight>
        <View style={styles.locRow}>
          <View style={styles.locIcon}>
            <Ionicons name="location" size={20} color={colors.accent} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.locName}>{location.name}</Text>
            <Text style={styles.locSub}>
              {location.region ? location.region + ' · ' : ''}
              {location.lat.toFixed(2)}°, {location.lng.toFixed(2)}°
            </Text>
          </View>
        </View>
        <Text style={styles.locHelp}>{t('more.locationHelp')}</Text>
        <View style={styles.locBtns}>
          <Pressable style={[styles.btn, styles.btnPrimary]} onPress={() => router.push('/location')}>
            <Ionicons name="search" size={16} color={colors.bg} />
            <Text style={styles.btnPrimaryText}>{t('more.changeCity')}</Text>
          </Pressable>
          <Pressable style={[styles.btn, styles.btnGhost]} onPress={onUseDevice} disabled={locating}>
            {locating ? (
              <ActivityIndicator size="small" color={colors.accent} />
            ) : (
              <Ionicons name="navigate" size={16} color={colors.accent} />
            )}
            <Text style={styles.btnGhostText}>{t('more.useMyLocation')}</Text>
          </Pressable>
        </View>
      </GlassCard>

      {/* Reminders */}
      <SectionLabel>{t('more.notifications')}</SectionLabel>
      <Pressable onPress={() => router.push('/reminders')}>
        <GlassCard style={styles.remRow}>
          <View style={styles.remIcon}>
            <Ionicons name="notifications" size={20} color={colors.accent} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.remTitle}>{t('more.dailyReminders')}</Text>
            <Text style={styles.remSub}>{t('more.reminderSub')}</Text>
          </View>
          <Text style={[styles.remStatus, { color: reminders.enabled ? colors.accent : colors.textFaint }]}>
            {reminders.enabled ? t('common.on') : t('common.off')}
          </Text>
          <Ionicons name="chevron-forward" size={18} color={colors.textFaint} />
        </GlassCard>
      </Pressable>

      {/* Devotion & tools */}
      <SectionLabel>{t('more.tools')}</SectionLabel>
      <View style={{ gap: spacing.sm }}>
        <Pressable onPress={() => router.push('/aarti')}>
          <GlassCard style={styles.remRow}>
            <View style={styles.remIcon}>
              <Ionicons name="musical-notes" size={20} color={colors.accent} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.remTitle}>{t('more.aarti')}</Text>
              <Text style={styles.remSub}>{t('more.aartiSub')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textFaint} />
          </GlassCard>
        </Pressable>
        <Pressable onPress={() => router.push('/janma-tithi')}>
          <GlassCard style={styles.remRow}>
            <View style={styles.remIcon}>
              <Ionicons name="gift" size={20} color={colors.accent} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.remTitle}>{t('more.janma')}</Text>
              <Text style={styles.remSub}>{t('more.janmaSub')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textFaint} />
          </GlassCard>
        </Pressable>
      </View>

      {/* Language */}
      <SectionLabel>{t('more.language')}</SectionLabel>
      <View style={styles.langRow}>
        {LANGUAGES.map((l) => {
          const active = l.code === lang;
          return (
            <Pressable key={l.code} onPress={() => setLang(l.code)} style={[styles.langChip, active && styles.langChipActive]}>
              <Text style={[styles.langNative, active && { color: colors.accent }]}>{l.native}</Text>
              <Text style={styles.langLabel}>{l.label}</Text>
              {active && <Ionicons name="checkmark-circle" size={16} color={colors.accent} />}
            </Pressable>
          );
        })}
      </View>

      {/* Glossary */}
      <SectionLabel>{t('more.understanding')}</SectionLabel>
      <View style={{ gap: spacing.sm }}>
        {GLOSSARY.map((g) => (
          <GlassCard key={g.term} style={styles.glossItem}>
            <View style={styles.glossIcon}>
              <Ionicons name={g.icon} size={18} color={colors.accent} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.glossTerm}>{g.term}</Text>
              <Text style={styles.glossDesc}>{g.desc}</Text>
            </View>
          </GlassCard>
        ))}
      </View>

      {/* Developer */}
      <SectionLabel>{t('more.developer')}</SectionLabel>
      <GlassCard highlight style={styles.devCard}>
        <LinearGradient
          colors={['#5A4FCF', '#9D4EDD', '#FF7A1A']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.avatar}
        >
          <Text style={styles.avatarOm}>ॐ</Text>
        </LinearGradient>
        <Text style={styles.devName}>Khilan Patel</Text>
        <Text style={styles.devRole}>Full Stack Developer</Text>
        <View style={styles.devDivider} />
        <Text style={styles.devAbout}>
          I built Panchang to bring the wisdom of the Hindu calendar to everyone — accurate tithi, nakshatra, festivals
          and auspicious muhurats, computed astronomically for your location. Completely free, ad-free, and crafted with
          devotion. 🙏
        </Text>
      </GlassCard>

      {/* Built with */}
      <GlassCard style={styles.techCard}>
        <View style={styles.techHeader}>
          <Ionicons name="code-slash" size={16} color={colors.accent} />
          <Text style={styles.techTitle}>Built With</Text>
        </View>
        {TECH.map((tech) => (
          <View key={tech} style={styles.techRow}>
            <View style={styles.techDot} />
            <Text style={styles.techText}>{tech}</Text>
          </View>
        ))}
      </GlassCard>

      {/* Support */}
      <Pressable onPress={() => setSupportOpen(true)} style={{ marginTop: spacing.lg }}>
        <LinearGradient
          colors={['#FF7A1A', '#E85D04']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.supportBtn}
        >
          <Ionicons name="heart" size={18} color="#fff" />
          <Text style={styles.supportText}>{t('more.supportUpi')}</Text>
        </LinearGradient>
      </Pressable>
      <Text style={styles.supportHint}>Your support keeps Panchang free & ad-free 🙏</Text>

      <Pressable style={styles.rateBtn} onPress={() => promptReview()}>
        <Ionicons name="star" size={16} color={colors.accent} />
        <Text style={styles.rateText}>{t('more.rate')}</Text>
      </Pressable>


      <Text style={styles.disclaimer}>
        Calculations are astronomical approximations for general guidance. For ceremonies and important muhurats, please
        consult a qualified pandit and your regional panchang.
      </Text>

      <UpdateStatus />

      <BottomSheet visible={supportOpen} onClose={() => setSupportOpen(false)} title="Support this app">
        <Text style={styles.sheetSub}>Scan the QR with any UPI app to send a contribution</Text>
        <View style={styles.qrFrame}>
          <Image source={UPI_QR} style={{ width: qrSize, height: qrSize, borderRadius: 10 }} contentFit="contain" />
        </View>
        <Text style={styles.sheetName}>Khilan Patel</Text>
        <Pressable style={styles.saveBtn} onPress={saveQr} disabled={saving}>
          {saving ? (
            <ActivityIndicator size="small" color={colors.accent} />
          ) : (
            <Ionicons name="download-outline" size={18} color={colors.accent} />
          )}
          <Text style={styles.saveBtnText}>Save QR to Gallery</Text>
        </Pressable>
        <Text style={styles.sheetFooter}>Every contribution helps keep Panchang free for everyone 🙏</Text>
      </BottomSheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  locRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  locIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(245,196,81,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  locName: { ...type.h3, color: colors.text },
  locSub: { ...type.caption, color: colors.textMuted, marginTop: 2 },
  locHelp: { ...type.caption, color: colors.textFaint, marginTop: spacing.md, lineHeight: 17 },
  locBtns: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg },
  btn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 12,
    borderRadius: radius.md,
  },
  btnPrimary: { backgroundColor: colors.accent },
  btnPrimaryText: { ...type.label, color: colors.bg, fontWeight: '700' },
  btnGhost: { backgroundColor: 'rgba(245,196,81,0.10)', borderWidth: 1, borderColor: 'rgba(245,196,81,0.25)' },
  btnGhostText: { ...type.label, color: colors.accent },

  remRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  remIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(245,196,81,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  remTitle: { ...type.h3, color: colors.text },
  remSub: { ...type.caption, color: colors.textMuted, marginTop: 2 },
  remStatus: { ...type.label, marginRight: 2 },

  langRow: { flexDirection: 'row', gap: spacing.sm },
  langChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
  },
  langChipActive: { backgroundColor: 'rgba(245,196,81,0.12)', borderColor: 'rgba(245,196,81,0.4)' },
  langNative: { ...type.title, color: colors.text },
  langLabel: { ...type.caption, color: colors.textMuted, flex: 1 },

  glossItem: { flexDirection: 'row', gap: spacing.md, paddingVertical: spacing.md },
  glossIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  glossTerm: { ...type.title, color: colors.text },
  glossDesc: { ...type.caption, color: colors.textMuted, marginTop: 3, lineHeight: 17 },

  devCard: { alignItems: 'center', paddingVertical: spacing.xl },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(245,196,81,0.4)',
    shadowColor: '#9D4EDD',
    shadowOpacity: 0.5,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 0 },
  },
  avatarOm: { fontSize: 40, color: '#FFFFFF', fontWeight: '700' },
  devName: { ...type.h2, color: colors.text, marginTop: spacing.md },
  devRole: { ...type.label, color: colors.accent, marginTop: 2 },
  devDivider: { height: 1, width: 60, backgroundColor: 'rgba(255,255,255,0.12)', marginVertical: spacing.lg },
  devAbout: { ...type.body, color: colors.textDim, textAlign: 'center', lineHeight: 22 },

  techCard: { marginTop: spacing.md },
  techHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: spacing.md },
  techTitle: { ...type.title, color: colors.text },
  techRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 9 },
  techDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.accent },
  techText: { ...type.body, color: colors.textDim },

  supportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    paddingVertical: 15,
    borderRadius: radius.md,
  },
  supportText: { ...type.title, color: '#fff', fontWeight: '800' },
  supportHint: { ...type.caption, color: colors.textMuted, textAlign: 'center', marginTop: spacing.sm },

  rateBtn: {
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
  rateText: { ...type.label, color: colors.accent },

  aboutVersion: { ...type.caption, color: colors.textFaint, marginTop: spacing.xl, textAlign: 'center' },
  disclaimer: { ...type.caption, color: colors.textFaint, marginTop: spacing.md, lineHeight: 17, textAlign: 'center' },

  // Support sheet
  sheetSub: { ...type.body, color: colors.textDim, textAlign: 'center', marginBottom: spacing.lg, lineHeight: 21 },
  qrFrame: {
    alignSelf: 'center',
    padding: spacing.md,
    backgroundColor: '#FFFFFF',
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: 'rgba(245,196,81,0.3)',
  },
  sheetName: { ...type.h3, color: colors.text, textAlign: 'center', marginTop: spacing.lg, letterSpacing: 0.3 },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    paddingVertical: 14,
    borderRadius: radius.md,
    backgroundColor: 'rgba(245,196,81,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(245,196,81,0.28)',
    marginTop: spacing.xl,
  },
  saveBtnText: { ...type.label, color: colors.accent },
  sheetFooter: { ...type.caption, color: colors.textFaint, textAlign: 'center', marginTop: spacing.lg, lineHeight: 17 },
});
