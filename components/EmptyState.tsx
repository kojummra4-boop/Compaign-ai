/**
 * EmptyState — used whenever a list has nothing to show yet.
 */
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Colors, { Radii } from '../constants/Colors';
import GlassPanel from './GlassPanel';

interface EmptyStateProps {
  icon?: string;
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export default function EmptyState({ icon = 'book-open-variant', title, message, actionLabel, onAction }: EmptyStateProps) {
  return (
    <GlassPanel style={styles.panel} intensity="soft">
      <View style={styles.iconWrap}>
        <MaterialCommunityIcons name={icon as any} size={26} color={Colors.accent} />
      </View>
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {actionLabel && onAction ? (
        <TouchableOpacity style={styles.action} onPress={onAction} activeOpacity={0.85}>
          <Text style={styles.actionText}>{actionLabel}</Text>
        </TouchableOpacity>
      ) : null}
    </GlassPanel>
  );
}

const styles = StyleSheet.create({
  panel: {
    alignItems: 'center',
    paddingVertical: 28,
    paddingHorizontal: 22,
  },
  iconWrap: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.accentSoft,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 14,
  },
  title: {
    color: Colors.text,
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
  },
  message: {
    color: Colors.textMuted,
    fontSize: 12.5,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 6,
    maxWidth: 280,
  },
  action: {
    marginTop: 16,
    paddingHorizontal: 18,
    height: 38,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.accent,
  },
  actionText: {
    color: Colors.bg,
    fontSize: 13,
    fontWeight: '700',
  },
});
