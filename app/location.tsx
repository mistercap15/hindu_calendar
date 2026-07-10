import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CosmicBackground } from '../components/CosmicBackground';
import { colors, radius, spacing, type } from '../constants/theme';
import { useSettings } from '../context/SettingsContext';
import { CITIES } from '../lib/cities';
import { searchPlaces, type GeoPlace } from '../lib/geo';

export default function LocationModal() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { location, setCity, detectLocation, locating } = useSettings();
  const [query, setQuery] = useState('');
  const [found, setFound] = useState<GeoPlace[]>([]);
  const [searching, setSearching] = useState(false);

  // Offline matches from the bundled list; the full list when the box is empty.
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CITIES;
    return CITIES.filter((c) => c.name.toLowerCase().includes(q) || c.region.toLowerCase().includes(q));
  }, [query]);

  const onDevice = async () => {
    const ok = await detectLocation();
    if (ok) router.back();
  };

  const choose = (c: { name: string; region: string; lat: number; lng: number }) => {
    setCity(c);
    router.back();
  };

  /** Geocode any place name — towns and villages, not just the bundled cities. */
  const searchAnywhere = async () => {
    const q = query.trim();
    if (!q) return;
    setSearching(true);
    setFound([]);
    const res = await searchPlaces(q);
    setSearching(false);
    if (res.ok) {
      setFound(res.places);
      return;
    }
    if (res.reason === 'permission') Alert.alert('Permission needed', 'Allow location access so we can look up any place name.');
    else if (res.reason === 'notfound') Alert.alert('Not found', `Could not find “${q}”. Try a nearby town or city.`);
    else Alert.alert('Search failed', 'Could not search right now. Please check your connection and try again.');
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
          placeholder="Search any city, town or village…"
          placeholderTextColor={colors.textFaint}
          style={styles.search}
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
        {/* Geocoded results — anywhere in the world */}
        {found.length > 0 && (
          <>
            <Text style={styles.sectionLabel}>SEARCH RESULTS</Text>
            {found.map((p) => (
              <Pressable key={`${p.lat},${p.lng}`} style={styles.city} onPress={() => choose(p)}>
                <Ionicons name="navigate-outline" size={17} color={colors.accent} style={{ marginRight: spacing.sm }} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.cityName}>{p.name}</Text>
                  <Text style={styles.cityRegion}>
                    {p.region ? `${p.region} · ` : ''}
                    {p.lat.toFixed(3)}°, {p.lng.toFixed(3)}°
                  </Text>
                </View>
              </Pressable>
            ))}
            <Text style={styles.sectionLabel}>POPULAR CITIES</Text>
          </>
        )}

        {results.map((c) => {
          const active = c.name === location.name;
          return (
            <Pressable key={`${c.name}-${c.lat}`} style={[styles.city, active && styles.cityActive]} onPress={() => choose(c)}>
              <View style={{ flex: 1 }}>
                <Text style={styles.cityName}>{c.name}</Text>
                <Text style={styles.cityRegion}>{c.region}</Text>
              </View>
              {active && <Ionicons name="checkmark-circle" size={20} color={colors.accent} />}
            </Pressable>
          );
        })}

        {results.length === 0 && found.length === 0 && (
          <Text style={styles.empty}>
            No city in the built-in list matches “{query.trim()}”. Tap <Text style={{ color: colors.accent }}>Search</Text> to
            look it up anywhere, or use your current location.
          </Text>
        )}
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
  searchGo: { ...type.label, color: colors.accent, fontWeight: '700' },
  sectionLabel: { ...type.micro, color: colors.textFaint, letterSpacing: 1.2, marginTop: spacing.md, marginBottom: spacing.xs },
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
