/** Shared presentational primitives. */
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { colors, radius, spacing, type } from '../constants/theme';

export function GlassCard({
  children,
  style,
  highlight,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  highlight?: boolean;
}) {
  return (
    <View style={[styles.card, highlight && styles.cardHighlight, style]}>
      {highlight && (
        <LinearGradient
          colors={['rgba(245,196,81,0.10)', 'rgba(157,78,221,0.04)']}
          style={StyleSheet.absoluteFill}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
      )}
      {children}
    </View>
  );
}

export function SectionLabel({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <View style={styles.sectionRow}>
      <Text style={styles.sectionLabel}>{children}</Text>
      {right}
    </View>
  );
}

export function Pill({
  label,
  tone = 'neutral',
  style,
}: {
  label: string;
  tone?: 'good' | 'bad' | 'neutral' | 'gold';
  style?: ViewStyle;
}) {
  const toneStyle = {
    good: { bg: 'rgba(63,185,132,0.16)', fg: '#5FE0A8', bd: 'rgba(63,185,132,0.35)' },
    bad: { bg: 'rgba(201,24,74,0.16)', fg: '#FF6F96', bd: 'rgba(201,24,74,0.35)' },
    gold: { bg: 'rgba(245,196,81,0.16)', fg: '#F5C451', bd: 'rgba(245,196,81,0.35)' },
    neutral: { bg: 'rgba(255,255,255,0.06)', fg: colors.textDim, bd: 'rgba(255,255,255,0.12)' },
  }[tone];
  return (
    <View style={[styles.pill, { backgroundColor: toneStyle.bg, borderColor: toneStyle.bd }, style]}>
      <Text style={[styles.pillText, { color: toneStyle.fg }]}>{label}</Text>
    </View>
  );
}

/** A label/value row used in detail lists. */
export function DetailRow({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string;
  sub?: string;
  accent?: string;
}) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <View style={{ alignItems: 'flex-end', flexShrink: 1 }}>
        <Text style={[styles.detailValue, accent ? { color: accent } : null]} numberOfLines={1}>
          {value}
        </Text>
        {sub ? <Text style={styles.detailSub}>{sub}</Text> : null}
      </View>
    </View>
  );
}

export function Divider() {
  return <View style={styles.divider} />;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
    padding: spacing.lg,
    overflow: 'hidden',
  },
  cardHighlight: {
    borderColor: colors.glassBorder,
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
    marginTop: spacing.lg,
  },
  sectionLabel: {
    ...type.micro,
    color: colors.textMuted,
    textTransform: 'uppercase',
  },
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  pillText: { ...type.caption, fontWeight: '700' },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
  },
  detailLabel: { ...type.body, color: colors.textMuted },
  detailValue: { ...type.title, color: colors.text },
  detailSub: { ...type.caption, color: colors.textFaint, marginTop: 2 },
  divider: { height: 1, backgroundColor: 'rgba(255,255,255,0.07)' },
});
