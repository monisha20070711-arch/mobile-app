import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Badge, PrimaryButton, ScreenContainer } from '../components';
import { DANCE_IMAGES, ONBOARDING_HERO } from '../constants/imageRegistry';
import { RADII, SHADOWS, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useAppState } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding'>;

const SLIDES = [
  {
    id: 'discover',
    badge: '01 · DISCOVER',
    title: 'Discover Folk Dances',
    description:
      'Journey through vibrant regional traditions across India—from Punjabi Bhangra and Gujarati Garba to global rhythms like Spanish Sevillanas and Hawaiian Hula.',
    image: ONBOARDING_HERO,
    highlight: '10+ Regional & Global Traditions',
  },
  {
    id: 'heritage',
    badge: '02 · EXPLORE HERITAGE',
    title: 'Explore Cultural Heritage',
    description:
      'Uncover the stories behind every costume, handcrafted instrument, harvest ritual, and festival stage with rich cultural context and galleries.',
    image: DANCE_IMAGES.garba,
    highlight: 'Costumes, Instruments & Stories',
  },
  {
    id: 'learn',
    badge: '03 · LEARN & SAVE',
    title: 'Learn and Save Dances',
    description:
      'Follow beginner-to-advanced step breakdowns, watch movement demos, test yourself with cultural quizzes, and save favourites offline.',
    image: DANCE_IMAGES.bhangra,
    highlight: 'Guided Steps & Offline Favourites',
  },
];

export function OnboardingScreen({ navigation }: Props) {
  const { colors, completeOnboarding } = useAppState();
  const [stepIndex, setStepIndex] = useState(0);

  const slide = SLIDES[stepIndex];
  const isLast = stepIndex === SLIDES.length - 1;

  const finishOnboarding = () => {
    completeOnboarding();
    navigation.replace('Auth');
  };

  const handleNext = () => {
    if (isLast) {
      finishOnboarding();
    } else {
      setStepIndex((prev) => prev + 1);
    }
  };

  return (
    <ScreenContainer scrollable>
      <View style={styles.topBar}>
        <Text style={[styles.brandMini, { color: colors.primary }]}>MOVIRA</Text>
        <Pressable onPress={finishOnboarding} hitSlop={10}>
          <Text style={[styles.skipText, { color: colors.textSecondary }]}>Skip</Text>
        </Pressable>
      </View>

      <View style={[styles.artFrame, { borderColor: colors.border, backgroundColor: colors.surface }]}>
        <Image source={slide.image} style={styles.artImage} resizeMode="cover" />
        <View style={[styles.highlightPill, { backgroundColor: colors.surface }]}>
          <Ionicons name="sparkles" size={14} color={colors.accent} />
          <Text style={[styles.highlightText, { color: colors.textPrimary }]}>
            {slide.highlight}
          </Text>
        </View>
      </View>

      <View style={styles.copyBox}>
        <Badge label={slide.badge} />
        <Text style={[styles.title, { color: colors.textPrimary }]}>{slide.title}</Text>
        <Text style={[styles.description, { color: colors.textSecondary }]}>
          {slide.description}
        </Text>
      </View>

      <View style={styles.footer}>
        <View style={styles.dots}>
          {SLIDES.map((s, idx) => (
            <Pressable
              key={s.id}
              onPress={() => setStepIndex(idx)}
              style={[
                styles.dot,
                {
                  backgroundColor: idx === stepIndex ? colors.primary : colors.border,
                  width: idx === stepIndex ? 26 : 8,
                },
              ]}
            />
          ))}
        </View>

        <View style={styles.buttonRow}>
          {stepIndex > 0 ? (
            <PrimaryButton
              label="Back"
              variant="outline"
              onPress={() => setStepIndex((prev) => prev - 1)}
              style={styles.halfBtn}
            />
          ) : null}
          <PrimaryButton
            label={isLast ? 'Get Started' : 'Next'}
            onPress={handleNext}
            style={stepIndex > 0 ? styles.halfBtn : styles.fullBtn}
          />
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.md,
  },
  brandMini: {
    ...TYPOGRAPHY.h2,
    letterSpacing: 2,
  },
  skipText: {
    ...TYPOGRAPHY.h3,
  },
  artFrame: {
    height: 310,
    borderRadius: RADII.xl,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
    ...SHADOWS.card,
  },
  artImage: {
    width: '100%',
    height: '100%',
  },
  highlightPill: {
    position: 'absolute',
    bottom: SPACING.md,
    left: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 3,
    borderRadius: RADII.full,
    ...SHADOWS.card,
  },
  highlightText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
  },
  copyBox: {
    marginTop: SPACING.lg,
    gap: SPACING.sm,
  },
  title: {
    ...TYPOGRAPHY.hero,
    marginTop: SPACING.xs,
  },
  description: {
    ...TYPOGRAPHY.body,
  },
  footer: {
    marginTop: SPACING.xl,
    gap: SPACING.lg,
  },
  dots: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  dot: {
    height: 8,
    borderRadius: RADII.full,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  halfBtn: {
    flex: 1,
  },
  fullBtn: {
    width: '100%',
  },
});
