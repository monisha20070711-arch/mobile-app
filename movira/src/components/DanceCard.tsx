import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { getDanceImage } from '../constants/imageRegistry';
import { RADII, SHADOWS, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useAppState } from '../context/AppContext';
import { FolkDance } from '../types/dance';
import { Badge } from './Badge';

interface DanceCardProps {
  dance: FolkDance;
  onPress: () => void;
  compact?: boolean;
}

export function DanceCard({ dance, onPress, compact = false }: DanceCardProps) {
  const { colors, isItemSaved, toggleSavedItem } = useAppState();
  const saved = isItemSaved(dance.id, 'dance');

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        compact && styles.compactCard,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
        pressed && styles.pressed,
      ]}
    >
      <View style={compact ? styles.compactImageWrap : styles.imageWrap}>
        <Image
          source={getDanceImage(dance.imageKey)}
          style={styles.image}
          resizeMode="cover"
        />
        <Pressable
          onPress={(e) => {
            e.stopPropagation();
            toggleSavedItem(dance.id, 'dance');
          }}
          hitSlop={10}
          style={[styles.bookmarkBtn, { backgroundColor: colors.surface }]}
          accessibilityLabel={saved ? 'Remove bookmark' : 'Save dance'}
        >
          <Ionicons
            name={saved ? 'bookmark' : 'bookmark-outline'}
            size={18}
            color={saved ? colors.primary : colors.textSecondary}
          />
        </Pressable>
        <View style={styles.regionPillWrap}>
          <Badge
            label={dance.regionType}
            backgroundColor={colors.secondary}
            textColor={colors.white}
          />
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={1}>
            {dance.name}
          </Text>
          <Badge label={dance.difficulty} />
        </View>

        <View style={styles.metaRow}>
          <Ionicons name="location-outline" size={14} color={colors.primary} />
          <Text style={[styles.origin, { color: colors.textSecondary }]} numberOfLines={1}>
            {dance.origin}
          </Text>
        </View>

        {!compact ? (
          <Text style={[styles.summary, { color: colors.textSecondary }]} numberOfLines={2}>
            {dance.summary}
          </Text>
        ) : null}

        <View style={styles.footerRow}>
          <View style={styles.metaPill}>
            <Ionicons name="musical-notes-outline" size={13} color={colors.textMuted} />
            <Text style={[styles.metaText, { color: colors.textMuted }]}>{dance.bpm} BPM</Text>
          </View>
          <View style={styles.metaPill}>
            <Ionicons name="time-outline" size={13} color={colors.textMuted} />
            <Text style={[styles.metaText, { color: colors.textMuted }]}>
              {dance.durationMinutes} min
            </Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    overflow: 'hidden',
    ...SHADOWS.card,
    marginBottom: SPACING.md,
  },
  compactCard: {
    width: 230,
    marginRight: SPACING.md,
    marginBottom: 0,
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },
  imageWrap: {
    height: 170,
    position: 'relative',
  },
  compactImageWrap: {
    height: 135,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  bookmarkBtn: {
    position: 'absolute',
    top: SPACING.sm,
    right: SPACING.sm,
    width: 34,
    height: 34,
    borderRadius: RADII.full,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.card,
  },
  regionPillWrap: {
    position: 'absolute',
    bottom: SPACING.sm,
    left: SPACING.sm,
  },
  body: {
    padding: SPACING.md,
    gap: SPACING.xs + 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  title: {
    ...TYPOGRAPHY.h2,
    flex: 1,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  origin: {
    ...TYPOGRAPHY.caption,
    flex: 1,
  },
  summary: {
    ...TYPOGRAPHY.body,
    marginTop: 2,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginTop: 4,
  },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    ...TYPOGRAPHY.caption,
  },
});
