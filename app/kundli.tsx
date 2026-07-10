import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CosmicBackground } from '../components/CosmicBackground';
import { KundliChart } from '../components/KundliChart';
import { DetailRow, Divider, GlassCard, Pill, SectionLabel } from '../components/ui';
import { colors, radius, spacing, type } from '../constants/theme';
import { BirthProfile, useSettings } from '../context/SettingsContext';
import { CITIES } from '../lib/cities';
import { computeDasha } from '../lib/dasha';
import { longDate } from '../lib/format';
import { currentPlace, searchPlaces } from '../lib/geo';
import { useI18n } from '../lib/i18n';
import { GRAHA_META } from '../lib/grahas';
import { computeKundli } from '../lib/kundli';
import { NAKSHATRAS, RASIS } from '../lib/panchang-data';
import { getRashifal, type RashifalQuality } from '../lib/rashifal';

type Place = { name: string; lat: number; lng: number };

const fullLabel = (p: { name: string; region: string }) => (p.region ? `${p.name}, ${p.region}` : p.name);

const QUALITY_COLOR: Record<RashifalQuality, string> = {
  auspicious: '#3FB984',
  good: '#8BC34A',
  steady: '#F5C451',
  challenging: '#E5527A',
};

export default function KundliScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { birth, profiles, activeProfileId, setBirth, selectProfile, deleteProfile } = useSettings();
  const { t } = useI18n();
  const [editing, setEditing] = useState(false);
  const [editTarget, setEditTarget] = useState<BirthProfile | null>(null);

  const showForm = editing || !birth;
  const startEdit = (target: BirthProfile | null) => {
    setEditTarget(target);
    setEditing(true);
  };

  return (
    <CosmicBackground>
      <View style={[styles.topBar, { paddingTop: insets.top + 6 }]}>
        <Pressable onPress={() => router.back()} hitSlop={10} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </Pressable>
        <Text style={styles.topTitle}>{t('kundli.title')}</Text>
        <View style={{ width: 38 }} />
      </View>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: insets.bottom + 48 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {!showForm && profiles.length > 0 && (
          <View style={styles.profileBar}>
            {profiles.map((p) => {
              const active = p.id === activeProfileId;
              return (
                <Pressable key={p.id} onPress={() => selectProfile(p.id)} style={[styles.profileChip, active && styles.profileChipActive]}>
                  <Ionicons name="person" size={12} color={active ? colors.accent : colors.textMuted} />
                  <Text style={[styles.profileChipText, active && { color: colors.accent }]} numberOfLines={1}>
                    {p.name || 'Chart'}
                  </Text>
                </Pressable>
              );
            })}
            <Pressable onPress={() => startEdit(null)} style={[styles.profileChip, styles.profileAdd]}>
              <Ionicons name="add" size={14} color={colors.accent} />
              <Text style={[styles.profileChipText, { color: colors.accent }]}>{t('kundli.add')}</Text>
            </Pressable>
          </View>
        )}

        {showForm ? (
          <BirthForm
            initial={editTarget}
            canCancel={!!birth}
            onCancel={() => {
              setEditing(false);
              setEditTarget(null);
            }}
            onSave={(b) => {
              setBirth(b);
              setEditing(false);
              setEditTarget(null);
            }}
          />
        ) : (
          <ChartView
            birth={birth}
            onEdit={() => startEdit(birth)}
            onDelete={profiles.length > 1 ? () => deleteProfile(birth.id) : undefined}
          />
        )}
      </ScrollView>
    </CosmicBackground>
  );
}

function ChartView({ birth, onEdit, onDelete }: { birth: BirthProfile; onEdit: () => void; onDelete?: () => void }) {
  const { location } = useSettings();
  const { t } = useI18n();
  const date = useMemo(() => new Date(birth.dateISO), [birth.dateISO]);
  const k = useMemo(() => computeKundli(date, birth.lat, birth.lng), [date, birth.lat, birth.lng]);
  const dasha = useMemo(() => computeDasha(date), [date]);
  const rashifal = useMemo(() => getRashifal(birth, new Date(), location.lat, location.lng), [birth, location.lat, location.lng]);
  const qColor = QUALITY_COLOR[rashifal.quality];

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
        <View style={styles.chartActions}>
          <Pressable onPress={onEdit} style={styles.editBtn} hitSlop={8}>
            <Ionicons name="create-outline" size={14} color={colors.accent} />
            <Text style={styles.editText}>{t('kundli.edit')}</Text>
          </Pressable>
          {onDelete && (
            <Pressable onPress={onDelete} style={styles.editBtn} hitSlop={8}>
              <Ionicons name="trash-outline" size={14} color={colors.accentPink} />
              <Text style={[styles.editText, { color: colors.accentPink }]}>{t('kundli.delete')}</Text>
            </Pressable>
          )}
        </View>
      </GlassCard>

      {/* Today's Rashifal */}
      <SectionLabel>{t('kundli.rashifal')}</SectionLabel>
      <GlassCard style={{ borderColor: qColor + '44', borderWidth: 1 }}>
        <View style={styles.rashHead}>
          <View style={[styles.qBadge, { backgroundColor: qColor + '22', borderColor: qColor + '66' }]}>
            <Text style={[styles.qBadgeText, { color: qColor }]}>{rashifal.quality.toUpperCase()}</Text>
          </View>
          <Text style={styles.rashDasha}>
            {rashifal.maha}–{rashifal.antar} dasha
          </Text>
        </View>
        <Text style={styles.rashSummary}>{rashifal.summary}</Text>
        {rashifal.tips.map((t, i) => (
          <View key={i} style={styles.tipRow}>
            <View style={[styles.tipDot, { backgroundColor: qColor }]} />
            <Text style={styles.tipText}>{t}</Text>
          </View>
        ))}
        <View style={styles.luckyRow}>
          <View style={styles.luckyItem}>
            <Text style={styles.luckyLabel}>Lucky colour</Text>
            <Text style={styles.luckyValue}>{rashifal.lucky.color}</Text>
          </View>
          <View style={styles.vSep} />
          <View style={styles.luckyItem}>
            <Text style={styles.luckyLabel}>Lucky number</Text>
            <Text style={styles.luckyValue}>{rashifal.lucky.number}</Text>
          </View>
          <View style={styles.vSep} />
          <View style={styles.luckyItem}>
            <Text style={styles.luckyLabel}>Tara Bala</Text>
            <Text style={styles.luckyValue}>{rashifal.tara.name}</Text>
          </View>
        </View>
      </GlassCard>

      {/* Vimshottari Dasha */}
      <SectionLabel>{t('kundli.dasha')}</SectionLabel>
      <GlassCard highlight style={styles.dashaNow}>
        <Ionicons name="planet" size={20} color={colors.accent} />
        <View style={{ flex: 1 }}>
          <Text style={styles.dashaNowLabel}>{t('kundli.runningPeriod')}</Text>
          <Text style={styles.dashaNowValue}>
            {dasha.currentMaha.lord} Mahadasha · {dasha.currentAntar.lord} Antardasha
          </Text>
          <Text style={styles.dashaNowSub}>
            Antardasha till {longDate(dasha.currentAntar.end)}
          </Text>
        </View>
      </GlassCard>
      <GlassCard style={{ paddingVertical: spacing.xs }}>
        {dasha.mahadashas.map((m, i) => {
          const active = i === dasha.currentMahaIndex;
          return (
            <View key={m.lord + i} style={[styles.dashaRow, i < dasha.mahadashas.length - 1 && styles.gBorder, active && styles.dashaRowActive]}>
              <Text style={[styles.dashaLord, active && { color: colors.accent }]}>{m.lord}</Text>
              <View style={{ flex: 1 }} />
              <Text style={styles.dashaYears}>
                {m.start.getFullYear()} – {m.end.getFullYear()}
              </Text>
              {active && <Ionicons name="ellipse" size={8} color={colors.accent} style={{ marginLeft: 8 }} />}
            </View>
          );
        })}
      </GlassCard>

      <SectionLabel>{t('kundli.corePlacements')}</SectionLabel>
      <GlassCard>
        <DetailRow label="Lagna (Ascendant)" value={`${RASIS[k.lagnaRashi].symbol} ${RASIS[k.lagnaRashi].name}`} accent={colors.accent} />
        <Divider />
        <DetailRow label="Rashi (Moon sign)" value={`${RASIS[k.moonRashi].symbol} ${RASIS[k.moonRashi].name}`} />
        <Divider />
        <DetailRow label="Janma Nakshatra" value={NAKSHATRAS[k.moonNakshatra].name} sub={NAKSHATRAS[k.moonNakshatra].deity} />
      </GlassCard>

      <SectionLabel>{t('kundli.grahas')}</SectionLabel>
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

function BirthForm({
  initial,
  onSave,
  onCancel,
  canCancel,
}: {
  initial: BirthProfile | null;
  onSave: (b: Omit<BirthProfile, 'id'> & { id?: string }) => void;
  onCancel: () => void;
  canCancel: boolean;
}) {
  const [name, setName] = useState(initial?.name ?? '');
  const [date, setDate] = useState<Date>(initial ? new Date(initial.dateISO) : new Date(1995, 0, 1, 8, 30));
  const [place, setPlace] = useState<Place>(
    initial ? { name: initial.place, lat: initial.lat, lng: initial.lng } : { name: CITIES[0].name, lat: CITIES[0].lat, lng: CITIES[0].lng },
  );
  const [picker, setPicker] = useState<'date' | 'time' | null>(null);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Place[]>([]);
  const [searching, setSearching] = useState(false);

  // Instant matches from the bundled city list (works offline). With an empty
  // box we still show the full list so places stay browsable without typing.
  const localMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CITIES;
    return CITIES.filter((c) => c.name.toLowerCase().includes(q) || c.region.toLowerCase().includes(q)).slice(0, 6);
  }, [query]);

  const pick = (p: Place) => {
    setPlace(p);
    setQuery('');
    setResults([]);
  };

  /** Geocode any place name via the device geocoder (needs location permission). */
  const searchAnywhere = async () => {
    const q = query.trim();
    if (!q) return;
    setSearching(true);
    setResults([]);
    const res = await searchPlaces(q);
    setSearching(false);
    if (res.ok) {
      setResults(res.places.map((p) => ({ name: fullLabel(p), lat: p.lat, lng: p.lng })));
      return;
    }
    if (res.reason === 'permission') Alert.alert('Permission needed', 'Allow location access so we can look up any place name.');
    else if (res.reason === 'notfound') Alert.alert('Not found', `Could not find “${q}”. Try a nearby town or city.`);
    else Alert.alert('Search failed', 'Could not search right now. Please check your connection and try again.');
  };

  const useCurrentLocation = async () => {
    setSearching(true);
    const p = await currentPlace();
    setSearching(false);
    if (p) pick({ name: fullLabel(p), lat: p.lat, lng: p.lng });
    else Alert.alert('Location unavailable', 'Could not get your location. Please search for the place instead.');
  };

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
      <View style={styles.formHead}>
        <Text style={styles.formIntro}>
          {initial ? 'Edit birth details.' : 'Enter birth details to generate the janma kundli.'}
        </Text>
        {canCancel && (
          <Pressable onPress={onCancel} hitSlop={8}>
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
        )}
      </View>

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

      {/* Currently selected place */}
      <View style={styles.selectedPlace}>
        <Ionicons name="location" size={16} color={colors.accent} />
        <View style={{ flex: 1 }}>
          <Text style={styles.selectedName} numberOfLines={1}>{place.name}</Text>
          <Text style={styles.selectedCoords}>
            {place.lat.toFixed(3)}°, {place.lng.toFixed(3)}°
          </Text>
        </View>
      </View>

      {/* Search any place */}
      <View style={styles.searchWrap}>
        <Ionicons name="search" size={17} color={colors.textMuted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search any city, town or village…"
          placeholderTextColor={colors.textFaint}
          style={styles.input}
          autoCorrect={false}
          returnKeyType="search"
          onSubmitEditing={searchAnywhere}
        />
        {searching ? (
          <ActivityIndicator size="small" color={colors.accent} />
        ) : query.trim() ? (
          <Pressable onPress={searchAnywhere} hitSlop={8}>
            <Text style={styles.searchGo}>Search</Text>
          </Pressable>
        ) : null}
      </View>

      {/* Offline matches from the bundled list */}
      {localMatches.length > 0 && (
        <View style={styles.chips}>
          {localMatches.map((c) => {
            const active = c.name === place.name;
            return (
              <Pressable
                key={c.name}
                onPress={() => pick({ name: c.name, lat: c.lat, lng: c.lng })}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{c.name}</Text>
              </Pressable>
            );
          })}
        </View>
      )}

      {/* Geocoded results for anywhere in the world */}
      {results.map((r) => (
        <Pressable key={`${r.lat},${r.lng}`} onPress={() => pick(r)} style={styles.resultRow}>
          <Ionicons name="navigate-outline" size={16} color={colors.accent} />
          <View style={{ flex: 1 }}>
            <Text style={styles.resultName} numberOfLines={1}>{r.name}</Text>
            <Text style={styles.selectedCoords}>
              {r.lat.toFixed(3)}°, {r.lng.toFixed(3)}°
            </Text>
          </View>
        </Pressable>
      ))}

      <Pressable style={styles.currentBtn} onPress={useCurrentLocation} disabled={searching}>
        <Ionicons name="navigate" size={16} color={colors.accent} />
        <Text style={styles.currentText}>Use my current location</Text>
      </Pressable>

      <Pressable
        style={styles.saveBtn}
        onPress={() => onSave({ id: initial?.id, name: name.trim(), dateISO: date.toISOString(), place: place.name, lat: place.lat, lng: place.lng })}
      >
        <Ionicons name="sparkles" size={18} color={colors.bg} />
        <Text style={styles.saveText}>{initial ? 'Save Changes' : 'Generate Kundli'}</Text>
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
  chartActions: { flexDirection: 'row', gap: spacing.xl, marginTop: spacing.lg },
  editBtn: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  editText: { ...type.label, color: colors.accent },

  profileBar: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.md, marginBottom: spacing.sm },
  profileChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    maxWidth: 150,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
  },
  profileChipActive: { backgroundColor: 'rgba(245,196,81,0.14)', borderColor: 'rgba(245,196,81,0.4)' },
  profileAdd: { borderStyle: 'dashed', borderColor: 'rgba(245,196,81,0.4)' },
  profileChipText: { ...type.label, color: colors.textMuted },

  formHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  cancelText: { ...type.label, color: colors.textMuted },

  rashHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.sm },
  qBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, borderWidth: 1 },
  qBadgeText: { ...type.micro, fontWeight: '800', letterSpacing: 0.5 },
  rashDasha: { ...type.caption, color: colors.textMuted },
  rashSummary: { ...type.body, color: colors.textDim, lineHeight: 21, marginBottom: spacing.md },
  tipRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 9, marginBottom: 7 },
  tipDot: { width: 6, height: 6, borderRadius: 3, marginTop: 6 },
  tipText: { ...type.caption, color: colors.textDim, flex: 1, lineHeight: 18 },
  luckyRow: {
    flexDirection: 'row',
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)',
  },
  luckyItem: { flex: 1, alignItems: 'center', gap: 2 },
  vSep: { width: 1, backgroundColor: 'rgba(255,255,255,0.08)' },
  luckyLabel: { ...type.micro, color: colors.textMuted },
  luckyValue: { ...type.title, color: colors.text },

  dashaNow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  dashaNowLabel: { ...type.micro, color: colors.textMuted, letterSpacing: 0.6 },
  dashaNowValue: { ...type.title, color: colors.text, marginTop: 2 },
  dashaNowSub: { ...type.caption, color: colors.textMuted, marginTop: 2 },
  dashaRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 11, paddingHorizontal: 4, borderRadius: 8 },
  dashaRowActive: { backgroundColor: 'rgba(245,196,81,0.08)' },
  dashaLord: { ...type.title, color: colors.text },
  dashaYears: { ...type.label, color: colors.textDim, fontVariant: ['tabular-nums'] },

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

  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.sm },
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

  selectedPlace: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    borderRadius: radius.md,
    backgroundColor: 'rgba(245,196,81,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(245,196,81,0.28)',
    marginBottom: spacing.sm,
  },
  selectedName: { ...type.title, color: colors.text },
  selectedCoords: { ...type.micro, color: colors.textMuted, marginTop: 1 },

  searchWrap: {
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
  searchGo: { ...type.label, color: colors.accent, fontWeight: '700' },

  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
    marginTop: spacing.sm,
  },
  resultName: { ...type.title, color: colors.text },

  currentBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: spacing.md,
    paddingVertical: 12,
    borderRadius: radius.md,
    backgroundColor: 'rgba(245,196,81,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(245,196,81,0.25)',
  },
  currentText: { ...type.label, color: colors.accent },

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
