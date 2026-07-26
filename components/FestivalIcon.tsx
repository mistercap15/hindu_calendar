/**
 * Renders a festival's custom vector artwork (falling back to its emoji when a
 * festival has no drawing yet). `AnimatedFestivalIcon` adds a gentle float +
 * pulse for hero placements, honouring the reduce-motion setting.
 */
import React, { useEffect, useId, useMemo } from 'react';
import { Text as RNText } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { SvgXml } from 'react-native-svg';
import { artNameForFestival, festivalArtXml } from '../lib/festival-art';

export function FestivalIcon({ id, emoji, size = 40 }: { id: string; emoji?: string; size?: number }) {
  const uid = useId();
  const xml = useMemo(() => {
    const name = artNameForFestival(id);
    return name ? festivalArtXml(name, uid) : null;
  }, [id, uid]);

  if (xml) return <SvgXml xml={xml} width={size} height={size} />;
  return <RNText style={{ fontSize: size * 0.82, lineHeight: size }}>{emoji ?? '🕉️'}</RNText>;
}

export function AnimatedFestivalIcon({ id, emoji, size = 92 }: { id: string; emoji?: string; size?: number }) {
  const reduce = useReducedMotion();
  const t = useSharedValue(0);

  useEffect(() => {
    if (reduce) return;
    t.value = withRepeat(withTiming(1, { duration: 2600, easing: Easing.inOut(Easing.sin) }), -1, true);
  }, [reduce, t]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: -4 * t.value }, { scale: 1 + 0.025 * t.value }],
  }));

  return (
    <Animated.View style={style}>
      <FestivalIcon id={id} emoji={emoji} size={size} />
    </Animated.View>
  );
}
