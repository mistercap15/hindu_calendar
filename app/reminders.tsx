import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Linking, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CosmicBackground } from '../components/CosmicBackground';
import { colors, radius, spacing, type } from '../constants/theme';
import { useSettings } from '../context/SettingsContext';
import { useI18n } from '../lib/i18n';
import { requestNotificationPermission, sendTestReminder, type ReminderPrefs } from '../lib/notifications';

type IconName = keyof typeof Ionicons.glyphMap;

const TYPE_ROWS: { key: keyof ReminderPrefs; icon: IconName; labelKey: string; descKey: string }[] = [
  { key: 'festivals', icon: 'sparkles', labelKey: 'festivals.title', descKey: 'rem.festivalsSub' },
  { key: 'ekadashi', icon: 'moon', labelKey: 'calendar.ekadashi', descKey: 'rem.ekadashiSub' },
  { key: 'purnimaAmavasya', icon: 'contrast', labelKey: 'rem.purnima', descKey: 'rem.purnimaSub' },
  { key: 'monthlyVrats', icon: 'flame', labelKey: 'rem.monthlyVrats', descKey: 'rem.monthlyVratsSub' },
];

export default function RemindersModal() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { reminders, setReminders } = useSettings();
  const { t } = useI18n();
  const [showPicker, setShowPicker] = useState(false);

  const timeValue = (() => {
    const d = new Date();
    d.setHours(reminders.morningHour, reminders.morningMinute, 0, 0);
    return d;
  })();
  const timeLabel = timeValue.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const onToggleMaster = async (val: boolean) => {
    if (val) {
      const perm = await requestNotificationPermission();
      if (perm === 'blocked') {
        Alert.alert(
          'Notifications are turned off',
          'Enable notifications for Hindu Calendar in your system settings to receive reminders.',
          [
            { text: 'Open settings', onPress: () => Linking.openSettings() },
            { text: 'Not now', style: 'cancel' },
          ],
        );
      }
    }
    setReminders({ enabled: val });
  };

  const onPickTime = (_: unknown, picked?: Date) => {
    if (Platform.OS !== 'ios') setShowPicker(false);
    if (picked) setReminders({ morningHour: picked.getHours(), morningMinute: picked.getMinutes() });
  };

  const onTest = async () => {
    const ok = await sendTestReminder();
    if (!ok) Alert.alert('Notifications are off', 'Turn on reminders (and allow notifications) to send a test.');
  };

  return (
    <CosmicBackground>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Text style={styles.title}>{t('rem.title')}</Text>
        <Pressable onPress={() => router.back()} hitSlop={10} style={styles.close}>
          <Ionicons name="close" size={22} color={colors.text} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: insets.bottom + 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Master switch */}
        <View style={[styles.card, styles.masterCard]}>
          <View style={styles.masterIcon}>
            <Ionicons name="notifications" size={22} color={colors.accent} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.masterTitle}>{t('more.dailyReminders')}</Text>
            <Text style={styles.masterSub}>{t('rem.neverMiss')}</Text>
          </View>
          <Switch
            value={reminders.enabled}
            onValueChange={onToggleMaster}
            trackColor={{ false: 'rgba(255,255,255,0.15)', true: 'rgba(245,196,81,0.55)' }}
            thumbColor={reminders.enabled ? colors.accent : '#f4f3f4'}
          />
        </View>

        {reminders.enabled && (
          <>
            {/* Morning digest */}
            <Text style={styles.section}>{t('rem.morningSection')}</Text>
            <View style={styles.card}>
              <Row
                icon="sunny"
                label={t('rem.morningDigest')}
                desc={t('rem.morningSub')}
                value={reminders.morning}
                onChange={(v) => setReminders({ morning: v })}
              />
              {reminders.morning && (
                <>
                  <View style={styles.divider} />
                  <Pressable style={styles.timeRow} onPress={() => setShowPicker((s) => !s)}>
                    <Ionicons name="time-outline" size={18} color={colors.accent} />
                    <Text style={styles.timeLabel}>{t('rem.deliveryTime')}</Text>
                    <Text style={styles.timeValue}>{timeLabel}</Text>
                  </Pressable>
                  {showPicker && (
                    <View style={styles.pickerWrap}>
                      <DateTimePicker
                        value={timeValue}
                        mode="time"
                        display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                        themeVariant="dark"
                        onChange={onPickTime}
                      />
                      {Platform.OS === 'ios' && (
                        <Pressable style={styles.pickerDone} onPress={() => setShowPicker(false)}>
                          <Text style={styles.pickerDoneText}>Done</Text>
                        </Pressable>
                      )}
                    </View>
                  )}
                </>
              )}
            </View>

            {/* Event types */}
            <Text style={styles.section}>{t('rem.remindAbout')}</Text>
            <View style={styles.card}>
              {TYPE_ROWS.map((r, i) => (
                <React.Fragment key={r.key}>
                  {i > 0 && <View style={styles.divider} />}
                  <Row
                    icon={r.icon}
                    label={t(r.labelKey)}
                    desc={t(r.descKey)}
                    value={reminders[r.key] as boolean}
                    onChange={(v) => setReminders({ [r.key]: v })}
                  />
                </React.Fragment>
              ))}
            </View>

            <Pressable style={styles.testBtn} onPress={onTest}>
              <Ionicons name="send" size={16} color={colors.accent} />
              <Text style={styles.testText}>{t('rem.test')}</Text>
            </Pressable>
          </>
        )}

        <Text style={styles.note}>
          Reminders are scheduled on your device and work fully offline. Event alerts arrive the evening before; the
          morning digest arrives at your chosen time.
        </Text>
      </ScrollView>
    </CosmicBackground>
  );
}

function Row({
  icon,
  label,
  desc,
  value,
  onChange,
}: {
  icon: IconName;
  label: string;
  desc: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <View style={styles.row}>
      <View style={styles.rowIcon}>
        <Ionicons name={icon} size={18} color={colors.accent} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowDesc}>{desc}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: 'rgba(255,255,255,0.15)', true: 'rgba(245,196,81,0.55)' }}
        thumbColor={value ? colors.accent : '#f4f3f4'}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  title: { ...type.h2, color: colors.text },
  close: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.06)', alignItems: 'center', justifyContent: 'center' },

  card: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
  },
  masterCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  masterIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(245,196,81,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  masterTitle: { ...type.h3, color: colors.text },
  masterSub: { ...type.caption, color: colors.textMuted, marginTop: 2 },

  section: { ...type.micro, color: colors.textFaint, letterSpacing: 1.2, marginTop: spacing.xl, marginBottom: spacing.sm, marginLeft: 4 },

  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowLabel: { ...type.title, color: colors.text },
  rowDesc: { ...type.caption, color: colors.textMuted, marginTop: 2 },
  divider: { height: 1, backgroundColor: 'rgba(255,255,255,0.07)', marginLeft: 48 },

  timeRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.md },
  timeLabel: { ...type.body, color: colors.textDim, flex: 1 },
  timeValue: { ...type.title, color: colors.accent },
  pickerWrap: { paddingBottom: spacing.sm },
  pickerDone: { alignSelf: 'flex-end', paddingHorizontal: spacing.md, paddingVertical: 6 },
  pickerDoneText: { ...type.label, color: colors.accent },

  testBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: spacing.lg,
    paddingVertical: 13,
    borderRadius: radius.md,
    backgroundColor: 'rgba(245,196,81,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(245,196,81,0.25)',
  },
  testText: { ...type.label, color: colors.accent },

  note: { ...type.caption, color: colors.textFaint, marginTop: spacing.xl, lineHeight: 18, textAlign: 'center' },
});
