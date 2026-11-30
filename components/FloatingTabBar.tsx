import { Ionicons } from '@expo/vector-icons';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { CommonActions } from '@react-navigation/native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const TAB_BAR_HEIGHT = 64;
export const TAB_BAR_FLOAT_GAP = 10;

/** Space a tab scroll view needs so its last row clears the floating capsule. */
export function useTabBarClearance() {
  const insets = useSafeAreaInsets();
  return Math.max(110, insets.bottom + TAB_BAR_HEIGHT + TAB_BAR_FLOAT_GAP + 20);
}

export type TabGlyph = {
  label: string;
  activeIcon: keyof typeof Ionicons.glyphMap;
  inactiveIcon: keyof typeof Ionicons.glyphMap;
};

type Props = BottomTabBarProps & {
  tabs: Record<string, TabGlyph>;
};

const INK = '#1A1008';
const MUTED = '#8A80A8';
const SPRING = { damping: 18, stiffness: 230, mass: 0.62, overshootClamping: true };
// Six icons share the capsule. The gold tile is the slot minus 4pt each side,
// so it stays on its own icon. A fixed width wider than the slot is what made
// it sit on the next icon. Height stays under the width so it is not a circle.
const TRACK_INSET = 6;
const SLOT_PAD = 4;
const PILL_H = 36;
const PILL_MAX_W = 64;
const ICON_SIZE = 24;

const WASH = Platform.OS === 'android' ? 'rgba(6,8,12,0.32)' : 'rgba(6,8,12,0.10)';

type Entry = {
  key: string;
  name: string;
  routeIndex: number;
  params: object | undefined;
  spec: TabGlyph;
};

function TabSlot({
  index,
  label,
  activeIcon,
  inactiveIcon,
  highlighted,
  dropIndex,
  onActivate,
}: {
  index: number;
  label: string;
  activeIcon: TabGlyph['activeIcon'];
  inactiveIcon: TabGlyph['inactiveIcon'];
  highlighted: boolean;
  dropIndex: SharedValue<number>;
  onActivate: () => void;
}) {
  const iconStyle = useAnimatedStyle(() => {
    const proximity = Math.max(0, 1 - Math.abs(dropIndex.value - index));
    return { transform: [{ scale: 1 + 0.05 * proximity }] };
  });
  const onStyle = useAnimatedStyle(() => ({
    opacity: Math.abs(dropIndex.value - index) < 0.5 ? 1 : 0,
  }));
  const offStyle = useAnimatedStyle(() => ({
    opacity: Math.abs(dropIndex.value - index) < 0.5 ? 0 : 1,
  }));

  return (
    <View
      accessible
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected: highlighted }}
      onAccessibilityTap={onActivate}
      style={styles.slot}
    >
      <Animated.View style={[styles.iconBox, iconStyle]}>
        <Animated.View style={[styles.iconLayer, offStyle]}>
          <Ionicons name={inactiveIcon} size={ICON_SIZE} color={MUTED} />
        </Animated.View>
        <Animated.View style={[styles.iconLayer, onStyle]}>
          <Ionicons name={activeIcon} size={ICON_SIZE} color={INK} />
        </Animated.View>
      </Animated.View>
    </View>
  );
}

export default function FloatingTabBar({ state, navigation, insets, tabs }: Props) {
  const entries: Entry[] = state.routes.flatMap((route, routeIndex) => {
    const spec = tabs[route.name];
    return spec ? [{ key: route.key, name: route.name, routeIndex, params: route.params, spec }] : [];
  });
  const entriesRef = useRef(entries);
  entriesRef.current = entries;
  const navigationRef = useRef(navigation);
  navigationRef.current = navigation;
  const navKeyRef = useRef(state.key);
  navKeyRef.current = state.key;
  const routeIndexRef = useRef(state.index);
  routeIndexRef.current = state.index;
  // Slot the finger asked for, until the navigator actually lands there.
  const pendingSlot = useRef<number | null>(null);
  const pendingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const initialSlot = Math.max(0, entries.findIndex((entry) => entry.routeIndex === state.index));
  const [highlighted, setHighlighted] = useState(initialSlot);
  const [reduceMotion, setReduceMotion] = useState(false);
  const reduce = useSharedValue(false);
  const dropIndex = useSharedValue(initialSlot);
  const committed = useSharedValue(initialSlot);
  const slotW = useSharedValue(0);
  const rowW = useSharedValue(0);
  const countSV = useSharedValue(entries.length);
  const pressScale = useSharedValue(1);
  const dragging = useSharedValue(false);
  const phase = useSharedValue(0);
  const startX = useSharedValue(0);
  const startY = useSharedValue(0);

  useEffect(() => {
    reduce.value = reduceMotion;
  }, [reduce, reduceMotion]);

  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (alive) setReduceMotion(enabled);
    });
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => {
      alive = false;
      sub.remove();
    };
  }, []);

  useEffect(() => {
    countSV.value = entries.length;
  }, [countSV, entries.length]);

  useEffect(() => {
    return () => {
      if (pendingTimer.current) clearTimeout(pendingTimer.current);
    };
  }, []);

  const followRoute = (slot: number) => {
    committed.value = slot;
    setHighlighted(slot);
    dropIndex.value = reduce.value ? slot : withSpring(slot, SPRING);
  };

  useEffect(() => {
    const slot = Math.max(0, entriesRef.current.findIndex((entry) => entry.routeIndex === state.index));
    // A fast drag used to navigate through every tab. Ignore those stale
    // indexes until the one jump we asked for lands, or the timer gives up.
    if (pendingSlot.current !== null && slot !== pendingSlot.current) return;
    pendingSlot.current = null;
    if (dragging.value) return;
    if (committed.value === slot && Math.abs(dropIndex.value - slot) < 0.01) {
      setHighlighted(slot);
      return;
    }
    committed.value = slot;
    setHighlighted(slot);
    dropIndex.value = reduceMotion ? slot : withSpring(slot, SPRING);
  }, [committed, dragging, dropIndex, reduceMotion, state.index]);

  const selectSlot = (slot: number) => {
    const list = entriesRef.current;
    const entry = list[slot];
    if (!entry) return;
    const nav = navigationRef.current;
    const event = nav.emit({ type: 'tabPress', target: entry.key, canPreventDefault: true });
    if (event.defaultPrevented) {
      pendingSlot.current = null;
      const back = Math.max(0, list.findIndex((item) => item.routeIndex === routeIndexRef.current));
      followRoute(back);
      return;
    }
    setHighlighted(slot);
    if (routeIndexRef.current === entry.routeIndex) {
      pendingSlot.current = null;
      return;
    }
    // One jump, aimed at this tab navigator. navigate() with no target can
    // miss the tabs while they are busy and show an unmatched-route screen.
    pendingSlot.current = slot;
    if (pendingTimer.current) clearTimeout(pendingTimer.current);
    pendingTimer.current = setTimeout(() => {
      pendingTimer.current = null;
      if (pendingSlot.current !== slot) return;
      pendingSlot.current = null;
      const actual = Math.max(0, entriesRef.current.findIndex((item) => item.routeIndex === routeIndexRef.current));
      if (actual !== slot) followRoute(actual);
    }, 900);
    nav.dispatch({
      ...CommonActions.navigate(entry.name, entry.params),
      target: navKeyRef.current,
    });
  };

  const snapDrop = (dest: number) => {
    'worklet';
    if (reduce.value) dropIndex.value = dest;
    else dropIndex.value = withSpring(dest, SPRING);
  };

  const settlePress = () => {
    'worklet';
    dragging.value = false;
    pressScale.value = reduce.value ? 1 : withSpring(1, SPRING);
  };

  const slotAt = (x: number) => {
    'worklet';
    const width = slotW.value;
    const max = Math.max(0, countSV.value - 1);
    if (width <= 0) return 0;
    return Math.min(max, Math.max(0, Math.floor((x - TRACK_INSET) / width)));
  };

  const pan = Gesture.Pan()
    .manualActivation(true)
    .onTouchesDown((event) => {
      const touch = event.allTouches[0];
      if (!touch) return;
      startX.value = touch.x;
      startY.value = touch.y;
      phase.value = 0;
      dragging.value = true;
      if (reduce.value) pressScale.value = 1;
      else pressScale.value = withSpring(1.04, SPRING);
    })
    .onTouchesMove((event, manager) => {
      const touch = event.allTouches[0];
      if (!touch || phase.value === 2) return;
      const dx = touch.x - startX.value;
      const dy = touch.y - startY.value;
      if (phase.value === 0 && Math.abs(dy) > 28 && Math.abs(dy) > Math.abs(dx)) {
        phase.value = 2;
        snapDrop(committed.value);
        settlePress();
        manager.fail();
        return;
      }
      if (phase.value === 0 && Math.abs(dx) > 6) {
        phase.value = 1;
        manager.activate();
      }
    })
    .onTouchesUp((event, manager) => {
      if (phase.value !== 0) return;
      phase.value = 3;
      const touch = event.changedTouches[0];
      const slot = slotAt(touch ? touch.x : startX.value);
      committed.value = slot;
      snapDrop(slot);
      runOnJS(selectSlot)(slot);
      manager.activate();
    })
    .onUpdate((event) => {
      if (phase.value !== 1) return;
      const width = slotW.value;
      const max = Math.max(0, countSV.value - 1);
      if (width <= 0) return;
      let next = (event.x - TRACK_INSET - width / 2) / width;
      if (next < 0) next = 0;
      if (next > max) next = max;
      dropIndex.value = next;
      const slot = slotAt(event.x);
      if (slot !== committed.value) committed.value = slot;
    })
    .onEnd((event) => {
      if (phase.value === 1) {
        const slot = slotAt(event.x);
        committed.value = slot;
        snapDrop(slot);
        runOnJS(selectSlot)(slot);
      } else if (phase.value === 2) {
        snapDrop(committed.value);
      }
      settlePress();
    })
    .onFinalize(() => {
      settlePress();
    });

  const dropStyle = useAnimatedStyle(() => {
    const slot = slotW.value;
    const row = rowW.value;
    if (slot <= 0 || row <= 0) return { opacity: 0 };
    // Centered in the slot. Width never crosses the slot, so the tile
    // cannot reach the next icon. No edge shift — that pushed the end
    // tiles onto their neighbor.
    const width = Math.min(PILL_MAX_W, Math.max(0, slot - SLOT_PAD * 2));
    const height = Math.min(PILL_H, Math.max(0, width - 4));
    const radius = Math.min(14, width * 0.32, height * 0.38);
    const left = TRACK_INSET + (dropIndex.value + 0.5) * slot - width / 2;
    return {
      width,
      height,
      top: (TAB_BAR_HEIGHT - height) / 2,
      borderRadius: radius,
      opacity: 1,
      transform: [{ translateX: left }, { scale: pressScale.value }],
    };
  });

  return (
    <View pointerEvents="box-none" style={[styles.anchor, { bottom: insets.bottom + TAB_BAR_FLOAT_GAP }]}>
      {/* Shadow and overflow live on different views. iOS drops the shadow if they share one. */}
      <View style={styles.shadow}>
        <View style={styles.clip}>
          <BlurView
            pointerEvents="none"
            style={StyleSheet.absoluteFill}
            intensity={Platform.OS === 'android' ? 24 : 100}
            tint="systemUltraThinMaterialDark"
            {...(Platform.OS === 'android'
              ? { experimentalBlurMethod: 'dimezisBlurView' as const, blurReductionFactor: 1 }
              : null)}
          />
          <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.wash]} />
          <GestureDetector gesture={pan}>
            <View
              collapsable={false}
              accessibilityRole="tablist"
              style={styles.row}
              onLayout={(event) => {
                const width = event.nativeEvent.layout.width;
                rowW.value = width;
                const inner = width - TRACK_INSET * 2;
                if (entries.length > 0 && inner > 0) slotW.value = inner / entries.length;
              }}
            >
              <Animated.View pointerEvents="none" style={[styles.drop, dropStyle]}>
                <LinearGradient
                  colors={['#FFE9B0', '#F5C451', '#E2B04A']}
                  start={{ x: 0.3, y: 0 }}
                  end={{ x: 0.7, y: 1 }}
                  style={StyleSheet.absoluteFill}
                />
              </Animated.View>
              <View pointerEvents="none" style={styles.track}>
                {entries.map((entry, index) => (
                  <TabSlot
                    key={entry.key}
                    index={index}
                    label={entry.spec.label}
                    activeIcon={entry.spec.activeIcon}
                    inactiveIcon={entry.spec.inactiveIcon}
                    highlighted={highlighted === index}
                    dropIndex={dropIndex}
                    onActivate={() => {
                      committed.value = index;
                      dropIndex.value = reduceMotion ? index : withSpring(index, SPRING);
                      selectSlot(index);
                    }}
                  />
                ))}
              </View>
            </View>
          </GestureDetector>
        </View>
        {/* Stroke sits above the bubble so the end caps cannot paint over it. */}
        <View pointerEvents="none" style={styles.rim} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  anchor: {
    position: 'absolute',
    left: 16,
    right: 16,
    height: TAB_BAR_HEIGHT,
    zIndex: 20,
  },
  shadow: {
    height: TAB_BAR_HEIGHT,
    borderRadius: 32,
    backgroundColor: 'rgba(0,0,0,0.01)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 22,
    shadowOpacity: 0.45,
    elevation: 12,
  },
  clip: {
    height: TAB_BAR_HEIGHT,
    borderRadius: 32,
    overflow: 'hidden',
  },
  rim: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 32,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  wash: { backgroundColor: WASH },
  row: { height: TAB_BAR_HEIGHT, alignSelf: 'stretch' },
  track: {
    height: TAB_BAR_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: TRACK_INSET,
  },
  drop: {
    position: 'absolute',
    left: 0,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,244,214,0.7)',
  },
  slot: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBox: { width: ICON_SIZE, height: ICON_SIZE, alignItems: 'center', justifyContent: 'center' },
  iconLayer: { position: 'absolute' },
});
