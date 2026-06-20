/**
 * Lightweight bottom sheet built on React Native's Modal + Reanimated +
 * gesture-handler. No heavy sheet library — slides up with a spring, fades a
 * backdrop, and supports swipe-down-to-close (plus tap-outside / back button).
 *
 * Note: gesture-handler only works inside an RN Modal when its content is
 * wrapped in its own GestureHandlerRootView (the modal is a separate native
 * view tree), so we add one here.
 */
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, spacing, type } from '../constants/theme';

const OPEN_SPRING = { damping: 22, stiffness: 200, mass: 0.85 } as const;
const CLOSE_THRESHOLD = 120; // px dragged before it snaps closed
const VELOCITY_THRESHOLD = 800;

export function BottomSheet({
  visible,
  onClose,
  title,
  children,
}: {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [rendered, setRendered] = useState(visible);
  const translateY = useSharedValue(height);
  const backdrop = useSharedValue(0);

  const open = () => {
    translateY.value = withSpring(0, OPEN_SPRING);
    backdrop.value = withTiming(1, { duration: 280 });
  };

  const close = () => {
    'worklet';
    backdrop.value = withTiming(0, { duration: 200 });
    translateY.value = withTiming(height, { duration: 230, easing: Easing.in(Easing.cubic) }, (finished) => {
      if (finished) runOnJS(onClose)();
    });
  };

  useEffect(() => {
    if (visible) {
      setRendered(true);
      requestAnimationFrame(open);
    } else if (rendered) {
      backdrop.value = withTiming(0, { duration: 200 });
      translateY.value = withTiming(height, { duration: 230, easing: Easing.in(Easing.cubic) }, (finished) => {
        if (finished) runOnJS(setRendered)(false);
      });
    }
  }, [visible]); // eslint-disable-line react-hooks/exhaustive-deps

  const pan = Gesture.Pan()
    .activeOffsetY(12)
    .failOffsetY(-12)
    .onUpdate((e) => {
      translateY.value = Math.max(0, e.translationY);
    })
    .onEnd((e) => {
      if (e.translationY > CLOSE_THRESHOLD || e.velocityY > VELOCITY_THRESHOLD) {
        close();
      } else {
        translateY.value = withSpring(0, OPEN_SPRING);
      }
    });

  const sheetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: translateY.value }] }));
  const backdropStyle = useAnimatedStyle(() => ({ opacity: backdrop.value }));

  if (!rendered) return null;

  return (
    <Modal transparent visible={rendered} onRequestClose={onClose} animationType="none" statusBarTranslucent>
      <GestureHandlerRootView style={styles.root}>
        <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, backdropStyle]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        </Animated.View>

        <GestureDetector gesture={pan}>
          <Animated.View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.xl }, sheetStyle]}>
            <View style={styles.handle} />
            {title ? (
              <View style={styles.header}>
                <Text style={styles.title}>{title}</Text>
                <Pressable onPress={onClose} hitSlop={10} style={styles.close}>
                  <Ionicons name="close" size={20} color={colors.textDim} />
                </Pressable>
              </View>
            ) : null}
            {children}
          </Animated.View>
        </GestureDetector>
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  backdrop: { backgroundColor: 'rgba(0,0,0,0.6)' },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#160B30',
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderWidth: 1,
    borderColor: 'rgba(245,196,81,0.18)',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
  },
  handle: {
    alignSelf: 'center',
    width: 42,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.22)',
    marginBottom: spacing.lg,
  },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.lg },
  title: { ...type.h3, color: colors.text },
  close: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
});
