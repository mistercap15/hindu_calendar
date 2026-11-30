import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSettings } from '../context/SettingsContext';
import { colors, spacing, type } from '../constants/theme';
import { CosmicBackground } from './CosmicBackground';
import { useTabBarClearance } from './FloatingTabBar';

/** Standard scrollable screen wrapped in the cosmic background. */
export function Screen({
  children,
  scroll = true,
}: {
  children: React.ReactNode;
  scroll?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const top = insets.top + spacing.sm;
  const clearance = useTabBarClearance();

  if (!scroll) {
    return (
      <CosmicBackground>
        <View style={[styles.flex, { paddingTop: top }]}>{children}</View>
      </CosmicBackground>
    );
  }

  return (
    <CosmicBackground>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={{ paddingTop: top, paddingBottom: clearance, paddingHorizontal: spacing.lg }}
        showsVerticalScrollIndicator={false}
        directionalLockEnabled
      >
        {children}
      </ScrollView>
    </CosmicBackground>
  );
}

/** Title + location chip header used at the top of most screens. */
export function ScreenHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  const { location } = useSettings();
  const router = useRouter();
  return (
    <View style={styles.header}>
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      <Pressable style={styles.locChip} onPress={() => router.push('/location')} hitSlop={8}>
        <Ionicons name="location" size={13} color={colors.accent} />
        <Text style={styles.locText} numberOfLines={1}>
          {location.name}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  title: { ...type.h1, color: colors.text },
  subtitle: { ...type.label, color: colors.textMuted, marginTop: 2 },
  locChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    maxWidth: 150,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(245,196,81,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(245,196,81,0.22)',
  },
  locText: { ...type.label, color: colors.accent },
});
