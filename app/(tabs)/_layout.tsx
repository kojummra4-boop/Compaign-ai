/**
 * Floating Liquid Glass tab bar.
 *
 * Five destinations: Home · Explore · Downloads · Library · Settings.
 * The bar is a translucent pill that floats above the content; screens add
 * `TAB_BAR_SPACE` padding at the bottom so nothing hides behind it.
 */
import React, { useEffect, useState } from 'react';
import { Keyboard, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Tabs } from 'expo-router';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import Colors from '../../constants/Colors';

const TAB_META: Record<string, { label: string; icon: string; activeIcon: string }> = {
  home: { label: 'Home', icon: 'home-variant-outline', activeIcon: 'home-variant' },
  explore: { label: 'Explore', icon: 'compass-outline', activeIcon: 'compass' },
  downloads: { label: 'Downloads', icon: 'download-outline', activeIcon: 'download' },
  library: { label: 'Library', icon: 'bookshelf', activeIcon: 'bookshelf' },
  settings: { label: 'Settings', icon: 'cog-outline', activeIcon: 'cog' },
};

function GlassTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  // Detail pages are full-screen — hide the floating bar there.
  const focusedRoute = state.routes[state.index];
  if (!TAB_META[focusedRoute?.name]) {
    return null;
  }

  return (
    <View
      pointerEvents="box-none"
      style={[styles.barWrap, { bottom: Math.max(insets.bottom, 14) + 4 }]}
    >
      <View style={styles.bar}>
        <LinearGradient
          colors={['rgba(255,255,255,0.11)', 'rgba(255,255,255,0.04)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />

        {state.routes.map((route, index) => {
          const meta = TAB_META[route.name];
          if (!meta) return null; // hidden routes (e.g. manga-details)

          const focused = state.index === index;
          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              style={styles.tab}
              android_ripple={{ color: 'rgba(185,216,255,0.10)', borderless: true, radius: 36 }}
            >
              <View style={[styles.tabInner, focused && styles.tabInnerActive]}>
                {focused && (
                  <LinearGradient
                    colors={['rgba(95,150,255,0.34)', 'rgba(63,125,255,0.10)']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={StyleSheet.absoluteFill}
                    pointerEvents="none"
                  />
                )}
                <MaterialCommunityIcons
                  name={(focused ? meta.activeIcon : meta.icon) as any}
                  size={21}
                  color={focused ? Colors.accent : Colors.textMuted}
                />
                <Text style={[styles.tabLabel, focused && styles.tabLabelActive]} numberOfLines={1}>
                  {meta.label}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function TabLayout() {
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const showSub = Keyboard.addListener(showEvent, () => setKeyboardVisible(true));
    const hideSub = Keyboard.addListener(hideEvent, () => setKeyboardVisible(false));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  return (
    <>
      <StatusBar style="light" />
      <Tabs
        tabBar={(props) => (keyboardVisible ? null : <GlassTabBar {...props} />)}
        screenOptions={{
          headerShown: false,
          sceneStyle: { backgroundColor: Colors.bg },
        }}
      >
        <Tabs.Screen name="home" options={{ title: 'Home' }} />
        <Tabs.Screen name="explore" options={{ title: 'Explore' }} />
        <Tabs.Screen name="downloads" options={{ title: 'Downloads' }} />
        <Tabs.Screen name="library" options={{ title: 'Library' }} />
        <Tabs.Screen name="settings" options={{ title: 'Settings' }} />

        {/* Detail screen lives in the tab navigator for navigation state, but has no tab button
            and the floating bar hides itself on that route. */}
        <Tabs.Screen name="manga-details" options={{ href: null }} />
      </Tabs>
    </>
  );
}

const styles = StyleSheet.create({
  barWrap: {
    position: 'absolute',
    left: 14,
    right: 14,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 70,
    paddingHorizontal: 8,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: 'rgba(13,17,25,0.94)',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.45,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 14,
  },
  tab: {
    flex: 1,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabInner: {
    width: '100%',
    height: 54,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  tabInnerActive: {
    borderColor: 'rgba(185,216,255,0.28)',
  },
  tabLabel: {
    color: Colors.textMuted,
    fontSize: 10,
    fontWeight: '600',
    marginTop: 3,
    letterSpacing: 0.2,
  },
  tabLabelActive: {
    color: Colors.accent,
  },
});
