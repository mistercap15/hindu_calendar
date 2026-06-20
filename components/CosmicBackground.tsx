/** Full-screen cosmic gradient with a subtle starfield. Wraps every screen. */
import { LinearGradient } from 'expo-linear-gradient';
import React, { useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { gradients } from '../constants/theme';

// Deterministic pseudo-random so stars don't jump between renders.
function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Star = { x: number; y: number; r: number; o: number };

export function CosmicBackground({ children }: { children: React.ReactNode }) {
  const { width, height } = useWindowDimensions();

  const stars = useMemo<Star[]>(() => {
    const rand = mulberry32(7);
    const count = 70;
    return Array.from({ length: count }, () => ({
      x: rand() * width,
      y: rand() * height,
      r: rand() * 1.4 + 0.3,
      o: rand() * 0.6 + 0.15,
    }));
  }, [width, height]);

  return (
    <View style={styles.root}>
      <LinearGradient colors={gradients.cosmos} style={StyleSheet.absoluteFill} />
      {/* Warm horizon glow at the bottom */}
      <LinearGradient
        colors={['transparent', 'rgba(255,122,26,0.10)', 'rgba(201,24,74,0.10)']}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0.45 }}
        end={{ x: 0.5, y: 1 }}
      />
      <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
        {stars.map((s, i) => (
          <Circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#FBF3E4" opacity={s.o} />
        ))}
      </Svg>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0B0712' },
});
