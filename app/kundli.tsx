import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CosmicBackground } from '../components/CosmicBackground';
import { KundliChart } from '../components/KundliChart';
import { DetailRow, Divider, GlassCard, Pill, SectionLabel } from '../components/ui';
import { colors, radius, spacing, type } from '../constants/theme';
import { BirthProfile, useSettings } from '../context/SettingsContext';
import { CITIES, City } from '../lib/cities';
import { longDate } from '../lib/format';
import { GRAHA_META } from '../lib/grahas';
import { computeKundli } from '../lib/kundli';
import { NAKSHATRAS, RASIS } from '../lib/panchang-data';

export default function KundliScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { birth, setBirth } = useSettings();
  const [editing, setEditing] = useState(!birth);

  return (
    <CosmicBackground>
      <View style={[styles.topBar, { paddingTop: insets.top + 6 }]}>
        <Pressable onPress={() => router.back()} hitSlop={10} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </Pressable>
        <Text style={styles.topTitle}>Janma Kundli</Text>
        <View style={{ width: 38 }} />
      </View>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: insets.bottom + 48 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {editing || !birth ? (
          <BirthForm
            initial={birth}
            onSave={(b) => {
              setBirth(b);
              setEditing(false);
            }}
          />
        ) : (
          <ChartView birth={birth} onEdit={() => setEditing(true)} />
        )}
      </ScrollView>
    </CosmicBackground>
  );
}

function ChartView({ birth, onEdit }: { birth: BirthProfile; onEdit: () => void }) {
  const date = useMemo(() => new Date(birth.dateISO), [birth.dateISO]);
  const k = useMemo(() => computeKundli(date, birth.lat, birth.lng), [date, birth.lat, birth.lng]);

  return (
    <>
      <GlassCard highlight style={{ alignItems: 'center', paddingVertical: spacing.lg }}>
        <Text style={styles.personName}>{birth.name || 'Birth Chart'}</Text>
        <Text style={styles.personSub}>
          {longDate(date)} · {date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
        </Text>
        <Text style={styles.personSub}>{birth.place}</Text>
        <View style={{ marginTop: spacing.lg }}>
          <KundliChart kundli={k} size={300} />
        </View>
        <Pressable onPress={onEdit} style={styles.editBtn} hitSlop={8}>
          <Ionicons name="create-outline" size={14} color={colors.accent} />
          <Text style={styles.editText}>Edit details</Text>
        </Pressable>
      </GlassCard>

      <SectionLabel>Core Placements</SectionLabel>
      <GlassCard>
        <DetailRow label="Lagna (Ascendant)" value={`${RASIS[k.lagnaRashi].symbol} ${RASIS[k.lagnaRashi].name}`} accent={colors.accent} />
        <Divider />
        <DetailRow label="Rashi (Moon sign)" value={`${RASIS[k.moonRashi].symbol} ${RASIS[k.moonRashi].name}`} />
        <Divider />
        <DetailRow label="Janma Nakshatra" value={NAKSHATRAS[k.moonNakshatra].name} sub={NAKSHATRAS[k.moonNakshatra].deity} />
      </GlassCard>

      <SectionLabel>Grahas</SectionLabel>
      <GlassCard style={{ paddingVertical: spacing.xs }}>
        {k.grahas.map((g, i) => {
          const meta = GRAHA_META[g.name];
          return (
            <View key={g.name} style={[styles.gRow, i < k.grahas.length - 1 && styles.gBorder]}>
              <Text style={[styles.gSym, { color: meta.color }]}>{meta.symbol}</Text>
              <Text style={styles.gName}>{g.name}</Text>
              <View style={{ flex: 1 }} />
              <Text style={styles.gPlace}>
                {RASIS[g.rashi].name} · H{g.house}
              </Text>
              {g.retrograde && <Pill label="R" tone="bad" style={{ marginLeft: 6 }} />}
            </View>
          );
        })}
      </GlassCard>

      <Text style={styles.disclaimer}>
        Sidereal (Lahiri) chart with whole-sign houses, from orbital-element calculations (~1° accuracy). Birth time is
        read in your device’s timezone. For important decisions, consult a qualified jyotishi.
      </Text>
    </>
  );
}

function BirthForm({ initial, onSave }: { initial: BirthProfile | null; onSave: (b: BirthProfile) => void }) {
  const [name, setName] = useState(initial?.name ?? '');
  const [date, setDate] = useState<Date>(initial ? new Date(initial.dateISO) : new Date(1995, 0, 1, 8, 30));
  const [city, setCity] = useState<City>(
    initial ? { name: initial.place, region: '', lat: initial.lat, lng: initial.lng } : CITIES[0],
  );
  const [picker, setPicker] = useState<'date' | 'time' | null>(null);

  const onPick = (_: unknown, picked?: Date) => {
    if (Platform.OS !== 'ios') setPicker(null);
    if (!picked) return;
    setDate((prev) => {
      const d = new Date(prev);
      if (picker === 'time') {
        d.setHours(picked.getHours(), picked.getMinutes());
      } else {
        d.setFullYear(picked.getFullYear(), picked.getMonth(), picked.getDate());
      }
      return d;
    });
  };

  return (
    <>
      <Text style={styles.formIntro}>Enter birth details to generate the janma kundli.</Text>

      <SectionLabel>Name</SectionLabel>
      <View style={styles.inputWrap}>
        <Ionicons name="person-outline" size={18} color={colors.textMuted} />
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Full name (optional)"
          placeholderTextColor={colors.textFaint}
          style={styles.input}
        />
      </View>

      <SectionLabel>Date & Time of Birth</SectionLabel>
      <View style={styles.dtRow}>
        <Pressable style={styles.dtBtn} onPress={() => setPicker('date')}>
          <Ionicons name="calendar-outline" size={16} color={colors.accent} />
          <Text style={styles.dtText}>{date.toLocaleDateString([], { day: '2-digit', month: 'short', year: 'numeric' })}</Text>
        </Pressable>
        <Pressable style={styles.dtBtn} onPress={() => setPicker('time')}>
          <Ionicons name="time-outline" size={16} color={colors.accent} />
          <Text style={styles.dtText}>{date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
        </Pressable>
      </View>
      {picker && (
        <View style={styles.pickerWrap}>
          <DateTimePicker
            value={date}
            mode={picker}
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            themeVariant="dark"
            maximumDate={new Date()}
            onChange={onPick}
          />
          {Platform.OS === 'ios' && (
            <Pressable style={styles.pickerDone} onPress={() => setPicker(null)}>
              <Text style={styles.pickerDoneText}>Done</Text>
            </Pressable>
          )}
        </View>
      )}

      <SectionLabel>Place of Birth</SectionLabel>
      <View style={styles.chips}>
        {CITIES.map((c) => {
          const active = c.name === city.name;
          return (
            <Pressable key={c.name} onPress={() => setCity(c)} style={[styles.chip, active && styles.chipActive]}>
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{c.name}</Text>
            </Pressable>
          );
        })}
      </View>

      <Pressable
        style={styles.saveBtn}
        onPress={() => onSave({ name: name.trim(), dateISO: date.toISOString(), place: city.name, lat: city.lat, lng: city.lng })}
      >
        <Ionicons name="sparkles" size={18} color={colors.bg} />
        <Text style={styles.saveText}>Generate Kundli</Text>
      </Pressable>
      <Text style={styles.disclaimer}>
        Tip: accurate birth time matters most for the Lagna (ascendant) and houses.
      </Text>
    </>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
  backBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.06)', alignItems: 'center', justifyContent: 'center' },
  topTitle: { ...type.title, color: colors.text },

  personName: { ...type.h2, color: colors.text },
  personSub: { ...type.caption, color: colors.textMuted, marginTop: 2 },
  editBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: spacing.lg },
  editText: { ...type.label, color: colors.accent },

  gRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: 10 },
  gBorder: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(255,255,255,0.06)' },
  gSym: { fontSize: 18, width: 22, textAlign: 'center' },
  gName: { ...type.title, color: colors.text },
  gPlace: { ...type.label, color: colors.textDim },

  formIntro: { ...type.body, color: colors.textDim, marginTop: spacing.md, marginBottom: spacing.sm, lineHeight: 21 },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    height: 50,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
  },
  input: { flex: 1, color: colors.text, ...type.body },
  dtRow: { flexDirection: 'row', gap: spacing.md },
  dtBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: radius.md,
    backgroundColor: 'rgba(245,196,81,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(245,196,81,0.22)',
  },
  dtText: { ...type.title, color: colors.text },
  pickerWrap: { marginTop: spacing.md, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: radius.md, overflow: 'hidden' },
  pickerDone: { alignSelf: 'flex-end', paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  pickerDoneText: { ...type.title, color: colors.accent },

  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
  },
  chipActive: { backgroundColor: 'rgba(245,196,81,0.16)', borderColor: 'rgba(245,196,81,0.4)' },
  chipText: { ...type.label, color: colors.textMuted },
  chipTextActive: { color: colors.accent },

  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    paddingVertical: 16,
    borderRadius: radius.md,
    backgroundColor: colors.accent,
    marginTop: spacing.xl,
  },
  saveText: { ...type.title, color: colors.bg, fontWeight: '800' },
  disclaimer: { ...type.caption, color: colors.textFaint, marginTop: spacing.lg, lineHeight: 17, textAlign: 'center' },
});
