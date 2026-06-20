import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CosmicBackground } from '../components/CosmicBackground';
import { colors, radius, spacing, type } from '../constants/theme';
import { useSettings } from '../context/SettingsContext';
import { CITIES } from '../lib/cities';

export default function LocationModal() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { location, setCity, detectLocation, locating } = useSettings();
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CITIES;
    return CITIES.filter((c) => c.name.toLowerCase().includes(q) || c.region.toLowerCase().includes(q));
  }, [query]);

  const onDevice = async () => {
    const ok = await detectLocation();
    if (ok) router.back();
  };

  return (
    <CosmicBackground>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Text style={styles.title}>Choose location</Text>
        <Pressable onPress={() => router.back()} hitSlop={10} style={styles.close}>
          <Ionicons name="close" size={22} color={colors.text} />
        </Pressable>
      </View>

      <View style={styles.searchWrap}>
        <Ionicons name="search" size={18} color={colors.textMuted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search city…"
          placeholderTextColor={colors.textFaint}
          style={styles.search}
          autoCorrect={false}
        />
      </View>

      <Pressable style={styles.deviceBtn} onPress={onDevice} disabled={locating}>
        {locating ? (
          <ActivityIndicator size="small" color={colors.accent} />
        ) : (
          <Ionicons name="navigate" size={18} color={colors.accent} />
        )}
        <Text style={styles.deviceText}>Use my current location</Text>
      </Pressable>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: insets.bottom + 40 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {results.map((c) => {
          const active = c.name === location.name;
          return (
            <Pressable
              key={`${c.name}-${c.lat}`}
              style={[styles.city, active && styles.cityActive]}
              onPress={() => {
                setCity(c);
                router.back();
              }}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.cityName}>{c.name}</Text>
                <Text style={styles.cityRegion}>{c.region}</Text>
              </View>
              {active && <Ionicons name="checkmark-circle" size={20} color={colors.accent} />}
            </Pressable>
          );
        })}
        {results.length === 0 && <Text style={styles.empty}>No matching cities. Try “Use my current location”.</Text>}
      </ScrollView>
    </CosmicBackground>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.lg, paddingBottom: spacing.md },
  title: { ...type.h2, color: colors.text },
  close: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.06)', alignItems: 'center', justifyContent: 'center' },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginHorizontal: spacing.lg,
    paddingHorizontal: spacing.md,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
  },
  search: { flex: 1, color: colors.text, ...type.body },
  deviceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginHorizontal: spacing.lg,
    marginVertical: spacing.md,
    paddingVertical: 13,
    borderRadius: radius.md,
    backgroundColor: 'rgba(245,196,81,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(245,196,81,0.25)',
  },
  deviceText: { ...type.label, color: colors.accent },
  city: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    marginBottom: 4,
  },
  cityActive: { backgroundColor: 'rgba(245,196,81,0.08)' },
  cityName: { ...type.title, color: colors.text },
  cityRegion: { ...type.caption, color: colors.textMuted, marginTop: 2 },
  empty: { ...type.body, color: colors.textMuted, textAlign: 'center', marginTop: spacing.xl },
});
