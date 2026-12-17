/**
 * Chip — pill used for genres, filters and quick actions.
 *
 * `tone="solid"` is the selected state (filled blue, dark text) which matches
 * the accent treatment used across the app.
 */
import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Colors, { Radii } from '../constants/Colors';

interface ChipProps {
  label: string;
  icon?: string;
  selected?: boolean;
  onPress?: () => void;
  tone?: 'glass' | 'solid' | 'ghost';
  compact?: boolean;
}

export default function Chip({ label, icon, selected = false, onPress, tone = 'glass', compact = false }: ChipProps) {
  const solid = selected || tone === 'solid';

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      disabled={!onPress}
      style={[
        styles.chip,
        compact && styles.chipCompact,
        tone === 'ghost' && styles.chipGhost,
        solid && styles.chipSolid,
      ]}
    >
      {icon && (
        <MaterialCommunityIcons
          name={icon as any}
          size={compact ? 12 : 14}
          color={solid ? Colors.bg : Colors.accent}
          style={styles.icon}
        />
      )}
      <Text style={[styles.label, compact && styles.labelCompact, solid && styles.labelSolid]} numberOfLines={1}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    height: 36,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.glass,
  },
  chipCompact: {
    height: 28,
    paddingHorizontal: 10,
  },
  chipGhost: {
    backgroundColor: 'transparent',
    borderColor: Colors.borderSoft,
  },
  chipSolid: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  icon: {
    marginRight: 6,
  },
  label: {
    color: Colors.textMuted,
    fontSize: 13,
    fontWeight: '600',
  },
  labelCompact: {
    fontSize: 11,
  },
  labelSolid: {
    color: Colors.bg,
    fontWeight: '700',
  },
});
