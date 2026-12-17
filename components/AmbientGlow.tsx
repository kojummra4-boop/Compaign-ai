/**
 * AmbientGlow — the soft cold light behind the glass.
 *
 * Two low-opacity gradient orbs drawn once per screen. This replaces a
 * blurred background image: it costs almost nothing to render and keeps the
 * glass panels looking frosted on top of it.
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface AmbientGlowProps {
  /** 'top' (default) for list screens, 'center' for detail/hero screens. */
  variant?: 'top' | 'center';
}

export default function AmbientGlow({ variant = 'top' }: AmbientGlowProps) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <LinearGradient
        colors={['rgba(63,125,255,0.20)', 'rgba(63,125,255,0.05)', 'rgba(63,125,255,0)']}
        style={[styles.orb, variant === 'center' ? styles.orbCenter : styles.orbTop]}
      />
      <LinearGradient
        colors={['rgba(150,190,255,0.10)', 'rgba(150,190,255,0)']}
        style={[styles.orbSmall, variant === 'center' ? styles.orbSmallCenter : styles.orbSmallTop]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  orb: {
    position: 'absolute',
    width: 420,
    height: 420,
    borderRadius: 210,
  },
  orbTop: {
    top: -190,
    right: -150,
  },
  orbCenter: {
    top: 60,
    right: -160,
  },
  orbSmall: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
  },
  orbSmallTop: {
    top: 320,
    left: -160,
  },
  orbSmallCenter: {
    bottom: 60,
    left: -150,
  },
});
