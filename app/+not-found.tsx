import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';

import AmbientGlow from '../components/AmbientGlow';
import GlassPanel from '../components/GlassPanel';
import Colors, { Radii } from '../constants/Colors';

/** Friendly 404 — the app is local-first so there are no auth redirects to handle. */
export default function NotFound() {
  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <Stack.Screen options={{ title: 'Not found', headerShown: false }} />
      <AmbientGlow variant="center" />
      <GlassPanel style={styles.card}>
        <View style={styles.iconWrap}>
          <MaterialCommunityIcons name="compass-off-outline" size={30} color={Colors.accent} />
        </View>
        <Text style={styles.title}>This page doesn't exist</Text>
        <Text style={styles.message}>
          The screen you were looking for isn't part of Kaizen. Let's get you back to the manga.
        </Text>
        <TouchableOpacity style={styles.button} onPress={() => router.replace('/(tabs)/home')} activeOpacity={0.85}>
          <MaterialCommunityIcons name="home-variant" size={17} color={Colors.bg} />
          <Text style={styles.buttonText}>Back to Home</Text>
        </TouchableOpacity>
      </GlassPanel>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.bg,
    paddingHorizontal: 24,
  },
  card: {
    width: '100%',
    alignItems: 'center',
    paddingVertical: 30,
    paddingHorizontal: 22,
  },
  iconWrap: {
    width: 62,
    height: 62,
    borderRadius: 31,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.accentSoft,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  title: {
    color: Colors.text,
    fontSize: 18,
    fontWeight: '800',
    marginTop: 16,
    textAlign: 'center',
  },
  message: {
    color: Colors.textMuted,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 8,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 20,
    height: 44,
    paddingHorizontal: 20,
    borderRadius: Radii.pill,
    backgroundColor: Colors.accent,
  },
  buttonText: {
    color: Colors.bg,
    fontSize: 13,
    fontWeight: '800',
  },
});
