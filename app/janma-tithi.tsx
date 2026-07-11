import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CosmicBackground } from '../components/CosmicBackground';
import { colors, radius, spacing, type } from '../constants/theme';
import { useSettings } from '../context/SettingsContext';
import { longDate, relativeDay } from '../lib/format';
import { useI18n } from '../lib/i18n';
import { janmaTithi } from '../lib/janma-tithi';
import { dateKey } from './(tabs)/index';

export default function JanmaTithiScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { location, birth } = useSettings();
  const { t } = useI18n();

  const [date, setDate] = useState<Date>(() => (birth ? new Date(birth.dateISO) : new Date(1995, 0, 1)));
  const [picker, setPicker] = useState(false);

  const { detail, upcoming } = useMemo(
    () => janmaTithi(date, location.lat, location.lng, 6),
    [date, location.lat, location.lng],
  );

  const onPick = (_: unknown, picked?: Date) => {
    if (Platform.OS !== 'ios') setPicker(false);
    if (picked) setDate(picked);
  };

  return (
    <CosmicBackground>
      <View style={[styles.topBar, { paddingTop: insets.top + 6 }]}>
        <Pressable onPress={() => router.back()} hitSlop={10} style={styles.back}>
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </Pressable>
        <Text style={styles.topTitle}>{t('janma.title')}</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: insets.bottom + 48 }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.intro}>{t('janma.intro')}</Text>

        {/* Date picker */}
        <Pressable style={styles.dateBtn} onPress={() => setPicker((p) => !p)}>
          <Ionicons name="calendar-outline" size={18} color={colors.accent} />
          <Text style={styles.dateText}>{longDate(date)}</Text>
          <Ionicons name="chevron-down" size={16} color={colors.textMuted} />
        </Pressable>
        {picker && (
          <View style={styles.pickerWrap}>
            <DateTimePicker
              value={date}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              themeVariant="dark"
              maximumDate={new Date()}
              onChange={onPick}
            />
            {Platform.OS === 'ios' && (
              <Pressable style={styles.pickerDone} onPress={() => setPicker(false)}>
                <Text style={styles.pickerDoneText}>Done</Text>
              </Pressable>
            )}
          </View>
        )}

        {/* The janma tithi itself */}
        <View style={styles.resultCard}>
          <Text style={styles.resultLabel}>{t('janma.yourTithi')}</Text>
          <Text style={styles.resultTithi}>
            {detail.pakshaName} {detail.tithiName}
          </Text>
          <Text style={styles.resultMasa}>{detail.masaLabel} Maas</Text>
        </View>

        {/* Upcoming */}
        <Text style={styles.section}>{t('janma.upcoming')}</Text>
        {upcoming.map((d) => (
          <Pressable key={d.toISOString()} style={styles.row} onPress={() => router.push(`/day/${dateKey(d)}`)}>
            <View style={styles.dateBadge}>
              <Text style={styles.badgeDay}>{d.getDate()}</Text>
              <Text style={styles.badgeMon}>{d.toLocaleDateString([], { month: 'short' }).toUpperCase()}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowDate}>{longDate(d)}</Text>
              <Text style={styles.rowRel}>{relativeDay(d)}</Text>
            </View>
            <Ionicons name="chevron-forward" size={17} color={colors.textFaint} />
          </Pressable>
        ))}
        {upcoming.length === 0 && <Text style={styles.empty}>{t('janma.none')}</Text>}

        <Text style={styles.note}>{t('janma.note')}</Text>
      </ScrollView>
    </CosmicBackground>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
  back: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.06)', alignItems: 'center', justifyContent: 'center' },
  topTitle: { ...type.title, color: colors.text },

  intro: { ...type.body, color: colors.textDim, lineHeight: 21, marginTop: spacing.md, marginBottom: spacing.lg },

  dateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    borderRadius: radius.md,
    backgroundColor: 'rgba(245,196,81,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(245,196,81,0.22)',
  },
  dateText: { ...type.title, color: colors.text, flex: 1 },
  pickerWrap: { marginTop: spacing.md, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: radius.md, overflow: 'hidden' },
  pickerDone: { alignSelf: 'flex-end', paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  pickerDoneText: { ...type.title, color: colors.accent },

  resultCard: {
    marginTop: spacing.lg,
    padding: spacing.xl,
    borderRadius: radius.lg,
    alignItems: 'center',
    backgroundColor: 'rgba(157,78,221,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(157,78,221,0.3)',
  },
  resultLabel: { ...type.micro, color: colors.textMuted, letterSpacing: 1.2 },
  resultTithi: { ...type.h1, fontSize: 26, color: colors.text, marginTop: 6, textAlign: 'center' },
  resultMasa: { ...type.label, color: colors.accent, marginTop: 4 },

  section: { ...type.micro, color: colors.textFaint, letterSpacing: 1.2, marginTop: spacing.xl, marginBottom: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
    marginBottom: spacing.sm,
  },
  dateBadge: {
    width: 46,
    height: 46,
    borderRadius: radius.md,
    backgroundColor: 'rgba(245,196,81,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(245,196,81,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeDay: { ...type.h3, color: colors.accent, lineHeight: 22 },
  badgeMon: { ...type.micro, fontSize: 9, color: colors.textMuted },
  rowDate: { ...type.title, color: colors.text },
  rowRel: { ...type.caption, color: colors.textMuted, marginTop: 2 },

  empty: { ...type.body, color: colors.textMuted, textAlign: 'center', marginTop: spacing.lg },
  note: { ...type.caption, color: colors.textFaint, marginTop: spacing.xl, lineHeight: 18, textAlign: 'center' },
});
