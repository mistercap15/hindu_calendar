import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React, { useMemo } from 'react';
import FloatingTabBar, { TabGlyph } from '../../components/FloatingTabBar';
import { useI18n } from '../../lib/i18n';

type IconName = keyof typeof Ionicons.glyphMap;

const GLYPHS: Record<string, { activeIcon: IconName; inactiveIcon: IconName }> = {
  index: { inactiveIcon: 'sunny-outline', activeIcon: 'sunny' },
  calendar: { inactiveIcon: 'calendar-outline', activeIcon: 'calendar' },
  festivals: { inactiveIcon: 'sparkles-outline', activeIcon: 'sparkles' },
  muhurat: { inactiveIcon: 'time-outline', activeIcon: 'time' },
  cosmos: { inactiveIcon: 'planet-outline', activeIcon: 'planet' },
  more: { inactiveIcon: 'apps-outline', activeIcon: 'apps' },
};

export default function TabsLayout() {
  const { t } = useI18n();
  const tabs = useMemo(() => {
    const mapped: Record<string, TabGlyph> = {};
    for (const name of Object.keys(GLYPHS)) {
      mapped[name] = { ...GLYPHS[name], label: t(`tab.${name}`) };
    }
    return mapped;
  }, [t]);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: 'transparent' },
        tabBarStyle: {
          position: 'absolute',
          backgroundColor: 'transparent',
          borderTopWidth: 0,
          elevation: 0,
          shadowOpacity: 0,
        },
      }}
      tabBar={(props) => <FloatingTabBar {...props} tabs={tabs} />}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="calendar" />
      <Tabs.Screen name="festivals" />
      <Tabs.Screen name="muhurat" />
      <Tabs.Screen name="cosmos" />
      <Tabs.Screen name="more" />
    </Tabs>
  );
}
