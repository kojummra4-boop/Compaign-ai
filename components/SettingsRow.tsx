/**
 * SettingsRow — one line inside a glass settings group.
 */
import React from 'react';
import { StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Colors from '../constants/Colors';

interface SettingsRowProps {
  icon: string;
  title: string;
  subtitle?: string;
  value?: string;
  onPress?: () => void;
  switchValue?: boolean;
  onSwitchChange?: (value: boolean) => void;
  danger?: boolean;
  showChevron?: boolean;
}

export default function SettingsRow({
  icon,
  title,
  subtitle,
  value,
  onPress,
  switchValue,
  onSwitchChange,
  danger = false,
  showChevron = true,
}: SettingsRowProps) {
  const content = (
    <>
      <View style={[styles.iconWrap, danger && styles.iconWrapDanger]}>
        <MaterialCommunityIcons name={icon as any} size={17} color={danger ? Colors.danger : Colors.accent} />
      </View>

      <View style={styles.textWrap}>
        <Text style={[styles.title, danger && styles.titleDanger]}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>

      {value ? <Text style={styles.value}>{value}</Text> : null}

      {onSwitchChange ? (
        <Switch
          value={!!switchValue}
          onValueChange={onSwitchChange}
          trackColor={{ false: 'rgba(255,255,255,0.14)', true: Colors.blue }}
          thumbColor="#FFFFFF"
          ios_backgroundColor="rgba(255,255,255,0.14)"
        />
      ) : showChevron && onPress ? (
        <MaterialCommunityIcons name="chevron-right" size={20} color={Colors.textDim} />
      ) : null}
    </>
  );

  if (onPress && !onSwitchChange) {
    return (
      <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.75}>
        {content}
      </TouchableOpacity>
    );
  }

  return <View style={styles.row}>{content}</View>;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 13,
    minHeight: 58,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.accentSoft,
    borderWidth: 1,
    borderColor: Colors.borderSoft,
  },
  iconWrapDanger: {
    backgroundColor: 'rgba(255,107,129,0.12)',
  },
  textWrap: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  title: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: '600',
  },
  titleDanger: {
    color: Colors.danger,
  },
  subtitle: {
    color: Colors.textMuted,
    fontSize: 11.5,
    marginTop: 2,
  },
  value: {
    color: Colors.textMuted,
    fontSize: 12.5,
    marginRight: 4,
  },
});
