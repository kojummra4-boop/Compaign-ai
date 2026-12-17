/**
 * GlassIconButton — round frosted button for header actions.
 */
import React from 'react';
import { StyleSheet, TouchableOpacity, ViewStyle } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Colors from '../constants/Colors';

interface GlassIconButtonProps {
  icon: string;
  onPress?: () => void;
  size?: number;
  iconSize?: number;
  badge?: boolean;
  style?: ViewStyle;
  color?: string;
}

export default function GlassIconButton({
  icon,
  onPress,
  size = 40,
  iconSize = 19,
  badge = false,
  style,
  color = Colors.text,
}: GlassIconButtonProps) {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      disabled={!onPress}
      style={[
        styles.button,
        { width: size, height: size, borderRadius: size / 2 },
        style,
      ]}
    >
      <MaterialCommunityIcons name={icon as any} size={iconSize} color={color} />
      {badge && <TouchableOpacity style={styles.badge} />}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.glass,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  badge: {
    position: 'absolute',
    top: 9,
    right: 10,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.accent2,
  },
});
