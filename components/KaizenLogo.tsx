/**
 * KaizenLogo — the wordmark used in headers.
 *
 * The mark is drawn with type + a gradient tile so there is no image to load
 * (fast cold start, crisp on every density).
 */
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Colors from '../constants/Colors';

interface KaizenLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showEdition?: boolean;
}

const SIZES = {
  sm: { tile: 26, letter: 16, word: 15, sub: 7, gap: 8 },
  md: { tile: 34, letter: 21, word: 20, sub: 8, gap: 10 },
  lg: { tile: 46, letter: 28, word: 27, sub: 10, gap: 12 },
};

export default function KaizenLogo({ size = 'md', showEdition = true }: KaizenLogoProps) {
  const s = SIZES[size];

  return (
    <View style={styles.row}>
      <LinearGradient
        colors={['rgba(255,255,255,0.22)', 'rgba(120,160,255,0.10)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.tile,
          { width: s.tile, height: s.tile, borderRadius: s.tile * 0.3 },
        ]}
      >
        <Text style={[styles.tileLetter, { fontSize: s.letter }]}>K</Text>
      </LinearGradient>

      <View style={{ marginLeft: s.gap }}>
        <Text style={[styles.word, { fontSize: s.word }]}>KAIZEN</Text>
        {showEdition && (
          <Text style={[styles.edition, { fontSize: s.sub }]}>MANGA EDITION</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.borderStrong,
  },
  tileLetter: {
    color: Colors.text,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginTop: -1,
  },
  word: {
    color: Colors.text,
    fontWeight: '500',
    letterSpacing: 4.5,
  },
  edition: {
    color: Colors.textMuted,
    letterSpacing: 3.2,
    fontWeight: '600',
    marginTop: 1,
  },
});
