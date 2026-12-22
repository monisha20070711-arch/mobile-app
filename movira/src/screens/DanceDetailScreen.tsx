import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect } from 'react';
import {
  Image,
  Pressable,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  Badge,
  DanceVideoSection,
  PrimaryButton,
  ScreenContainer,
} from '../components';
import { getDanceImage } from '../constants/imageRegistry';
import { RADII, SHADOWS, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useAppState } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'DanceDetail'>;

export function DanceDetailScreen({ route, navigation }: Props) {
  const { danceId } = route.params;
  const {
    colors,
    dances,
    isItemSaved,
    toggleSavedItem,
    recordDanceView,
  } = useAppState();

  const dance = dances.find((d) => d.id === danceId);

  useEffect(() => {
    if (dance) {
      recordDanceView(dance.id);
    }
  }, [danceId]);

  if (!dance) {
    return (
      <ScreenContainer>
        <View style={styles.missingWrap}>
          <Text style={[styles.missingText, { color: colors.textPrimary }]}>
            Folk dance details not found.
          </Text>
          <PrimaryButton label="Go Back" onPress={() => navigation.goBack()} />
        </View>
      </ScreenContainer>
    );
  }

  const saved = isItemSaved(dance.id, 'dance');

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Discover ${dance.name} (${dance.origin}) on MOVIRA — ${dance.summary}`,
      });
    } catch {
      // Share dismissed
    }
  };

  return (
    <ScreenContainer scrollable>
      {/* Hero Banner */}
      <View style={[styles.heroWrap, { borderColor: colors.border }]}>
        <Image
          source={getDanceImage(dance.imageKey)}
          style={styles.heroImage}
          resizeMode="cover"
        />
        <View style={styles.heroTopActions}>
          <Pressable
            onPress={() => navigation.goBack()}
            style={[styles.circleBtn, { backgroundColor: colors.surface }]}
          >
            <Ionicons name="arrow-back" size={20} color={colors.textPrimary} />
          </Pressable>
          <View style={styles.rightActions}>
            <Pressable
              onPress={handleShare}
              style={[styles.circleBtn, { backgroundColor: colors.surface }]}
              accessibilityLabel="Share dance"
            >
              <Ionicons name="share-social-outline" size={20} color={colors.textPrimary} />
            </Pressable>
            <Pressable
              onPress={() => toggleSavedItem(dance.id, 'dance')}
              style={[styles.circleBtn, { backgroundColor: colors.surface }]}
              accessibilityLabel="Bookmark dance"
            >
              <Ionicons
                name={saved ? 'bookmark' : 'bookmark-outline'}
                size={20}
                color={saved ? colors.primary : colors.textPrimary}
              />
            </Pressable>
          </View>
        </View>
      </View>

      {/* Title & Metadata */}
      <View style={styles.titleBlock}>
        <View style={styles.badgeRow}>
          <Badge label={dance.regionType} backgroundColor={colors.secondary} textColor={colors.white} />
          <Badge label={dance.categoryName} />
          <Badge label={dance.difficulty} backgroundColor={colors.accentLight} textColor={colors.warning} />
        </View>

        <Text style={[styles.title, { color: colors.textPrimary }]}>{dance.name}</Text>

        <View style={styles.locationRow}>
          <Ionicons name="location" size={16} color={colors.primary} />
          <Text style={[styles.originText, { color: colors.textSecondary }]}>
            {dance.state ? `${dance.state}, ` : ''}
            {dance.country} · {dance.categoryName}
          </Text>
        </View>

        <Text style={[styles.summary, { color: colors.textSecondary }]}>
          {dance.summary}
        </Text>
      </View>

      {/* Quick Stats */}
      <View
        style={[
          styles.statsRow,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.statCell}>
          <Text style={[styles.statVal, { color: colors.primary }]}>{dance.bpm}</Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>Tempo (BPM)</Text>
        </View>
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <View style={styles.statCell}>
          <Text style={[styles.statVal, { color: colors.primary }]}>
            {dance.durationMinutes} min
          </Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>Lesson Time</Text>
        </View>
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <View style={styles.statCell}>
          <Text style={[styles.statVal, { color: colors.primary }]}>
            {dance.instruments.length}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>Instruments</Text>
        </View>
      </View>

      {/* Dynamic YouTube Video Tutorials & Performances */}
      <DanceVideoSection
        dance={dance}
        heading={`${dance.name} Tutorials & Performances`}
      />

      {/* Cultural Sections */}
      <DetailSection
        icon="book-outline"
        title="History & Cultural Background"
        body={dance.history}
      />
      <DetailSection
        icon="shirt-outline"
        title="Traditional Costumes"
        body={dance.costumes}
      />
      <DetailSection
        icon="body-outline"
        title="Performance Style"
        body={dance.performanceStyle}
      />
      <DetailSection
        icon="heart-outline"
        title="Cultural Importance"
        body={dance.culturalImportance}
      />

      {/* Music & Instruments */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.sectionTitleRow}>
          <Ionicons name="musical-notes-outline" size={18} color={colors.primary} />
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
            Music & Instruments
          </Text>
        </View>
        <View style={styles.instrumentWrap}>
          {dance.instruments.map((inst) => (
            <Badge
              key={inst}
              label={inst}
              backgroundColor={colors.surfaceAlt}
              textColor={colors.textPrimary}
            />
          ))}
        </View>
      </View>

      {/* Interesting Facts */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.sectionTitleRow}>
          <Ionicons name="bulb-outline" size={18} color={colors.accent} />
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
            Interesting Facts
          </Text>
        </View>
        {dance.interestingFacts.map((fact, idx) => (
          <View key={idx} style={styles.factRow}>
            <Text style={[styles.bullet, { color: colors.primary }]}>•</Text>
            <Text style={[styles.factText, { color: colors.textSecondary }]}>{fact}</Text>
          </View>
        ))}
      </View>

      <View style={styles.ctaGroup}>
        <PrimaryButton
          label="Start Guided Lesson"
          onPress={() =>
            navigation.navigate('MainTabs', {
              screen: 'Learn',
              params: { danceId: dance.id },
            })
          }
        />
        <PrimaryButton
          label={saved ? 'Saved in My Favourites' : 'Add to Favourites'}
          variant="outline"
          onPress={() => toggleSavedItem(dance.id, 'dance')}
        />
      </View>
    </ScreenContainer>
  );
}

function DetailSection({
  icon,
  title,
  body,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  body: string;
}) {
  const { colors } = useAppState();
  return (
    <View
      style={[
        styles.sectionCard,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      <View style={styles.sectionTitleRow}>
        <Ionicons name={icon} size={18} color={colors.primary} />
        <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>{title}</Text>
      </View>
      <Text style={[styles.cardBody, { color: colors.textSecondary }]}>{body}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  missingWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: SPACING.md,
  },
  missingText: {
    ...TYPOGRAPHY.h2,
  },
  heroWrap: {
    height: 250,
    borderRadius: RADII.xl,
    overflow: 'hidden',
    borderWidth: 1,
    marginTop: SPACING.sm,
    position: 'relative',
    ...SHADOWS.card,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroTopActions: {
    position: 'absolute',
    top: SPACING.md,
    left: SPACING.md,
    right: SPACING.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  rightActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  circleBtn: {
    width: 40,
    height: 40,
    borderRadius: RADII.full,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.card,
  },
  titleBlock: {
    marginTop: SPACING.md,
    gap: SPACING.xs + 2,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs + 2,
  },
  title: {
    ...TYPOGRAPHY.hero,
    marginTop: 4,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  originText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '600',
  },
  summary: {
    ...TYPOGRAPHY.body,
    marginTop: 4,
  },
  statsRow: {
    flexDirection: 'row',
    borderRadius: RADII.lg,
    borderWidth: 1,
    paddingVertical: SPACING.md,
    marginTop: SPACING.md,
  },
  statCell: {
    flex: 1,
    alignItems: 'center',
  },
  statVal: {
    ...TYPOGRAPHY.h2,
  },
  statLabel: {
    ...TYPOGRAPHY.caption,
  },
  divider: {
    width: 1,
  },
  sectionHeading: {
    ...TYPOGRAPHY.h2,
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  sectionCard: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: SPACING.md,
    marginTop: SPACING.md,
    gap: SPACING.xs + 2,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  cardTitle: {
    ...TYPOGRAPHY.h3,
  },
  cardBody: {
    ...TYPOGRAPHY.body,
  },
  instrumentWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginTop: 4,
  },
  factRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    alignItems: 'flex-start',
  },
  bullet: {
    fontSize: 18,
    lineHeight: 22,
  },
  factText: {
    ...TYPOGRAPHY.body,
    flex: 1,
  },
  ctaGroup: {
    marginTop: SPACING.lg,
    gap: SPACING.sm,
  },
});
