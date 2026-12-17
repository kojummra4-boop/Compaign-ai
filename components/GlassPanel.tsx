/**
 * GlassPanel — the one surface primitive used across the app.
 *
 * A very light white gradient + hairline border reads as frosted glass
 * without the cost of a real-time blur (important on low-end Android).
 */
import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Colors, { Radii } from '../constants/Colors';

interface GlassPanelProps {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  /** 0.045 for quiet panels, 0.07 for cards, 0.12 for raised elements. */
  intensity?: 'soft' | 'medium' | 'strong';
  radius?: number;
  borderColor?: string;
}

const FILLS = {
  soft: Colors.gradientGlassSoft,
  medium: Colors.gradientGlass,
  strong: ['rgba(255,255,255,0.16)', 'rgba(255,255,255,0.05)'] as const,
};

export default function GlassPanel({
  children,
  style,
  intensity = 'medium',
  radius = Radii.lg,
  borderColor = Colors.border,
}: GlassPanelProps) {
  return (
    <View style={[styles.shell, { borderRadius: radius, borderColor }, style]}>
      <LinearGradient
        colors={FILLS[intensity]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[StyleSheet.absoluteFill, { borderRadius: radius }]}
        pointerEvents="none"
      />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    borderWidth: 1,
    overflow: 'hidden',
    backgroundColor: 'rgba(16,20,29,0.72)',
  },
});
