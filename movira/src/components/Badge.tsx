import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useAppState } from '../context/AppContext';

interface BadgeProps {
  label: string;
  backgroundColor?: string;
  textColor?: string;
  style?: ViewStyle;
}

export function Badge({
  label,
  backgroundColor,
  textColor,
  style,
}: BadgeProps) {
  const { colors } = useAppState();
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: backgroundColor || colors.primaryLight },
        style,
      ]}
    >
      <Text
        style={[
          styles.text,
          { color: textColor || colors.primary },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: SPACING.sm + 4,
    paddingVertical: SPACING.xs + 1,
    borderRadius: RADII.full,
  },
  text: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
  },
});
