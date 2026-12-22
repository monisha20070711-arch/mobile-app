import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useRef } from 'react';
import { Animated, Image, StyleSheet, Text, View } from 'react-native';
import { APP_ICON, ONBOARDING_HERO } from '../constants/imageRegistry';
import { APP_INFO, RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useAppState } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

export function SplashScreen({ navigation }: Props) {
  const { colors, isHydrated, hasCompletedOnboarding, user } = useAppState();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.92)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 750,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.timing(progressAnim, {
        toValue: 1,
        duration: 1800,
        useNativeDriver: false,
      }),
    ]).start();
  }, [fadeAnim, scaleAnim, progressAnim]);

  useEffect(() => {
    if (!isHydrated) return;
    const timer = setTimeout(() => {
      if (user) {
        navigation.replace('MainTabs');
      } else if (hasCompletedOnboarding) {
        navigation.replace('Auth');
      } else {
        navigation.replace('Onboarding');
      }
    }, 1900);
    return () => clearTimeout(timer);
  }, [isHydrated, hasCompletedOnboarding, user, navigation]);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['10%', '100%'],
  });

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Animated.View
        style={[
          styles.heroBox,
          { opacity: fadeAnim, transform: [{ scale: scaleAnim }] },
        ]}
      >
        <View style={[styles.logoRing, { borderColor: colors.accent }]}>
          <Image source={APP_ICON} style={styles.logo} resizeMode="cover" />
        </View>

        <Text style={[styles.brand, { color: colors.primary }]}>{APP_INFO.name}</Text>
        <Text style={[styles.tagline, { color: colors.textSecondary }]}>
          {APP_INFO.tagline}
        </Text>

        <View style={[styles.artCard, { borderColor: colors.border }]}>
          <Image
            source={ONBOARDING_HERO}
            style={styles.illustration}
            resizeMode="cover"
          />
        </View>
      </Animated.View>

      <View style={styles.loaderWrap}>
        <View style={[styles.track, { backgroundColor: colors.surfaceAlt }]}>
          <Animated.View
            style={[
              styles.fill,
              { width: progressWidth, backgroundColor: colors.primary },
            ]}
          />
        </View>
        <Text style={[styles.loadingLabel, { color: colors.textMuted }]}>
          Tuning rhythms & cultural heritage...
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.xxl,
    paddingHorizontal: SPACING.lg,
  },
  heroBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  logoRing: {
    width: 96,
    height: 96,
    borderRadius: RADII.xl,
    borderWidth: 3,
    overflow: 'hidden',
    marginBottom: SPACING.md,
  },
  logo: {
    width: '100%',
    height: '100%',
  },
  brand: {
    fontSize: 36,
    fontWeight: '900',
    letterSpacing: 4,
  },
  tagline: {
    ...TYPOGRAPHY.body,
    marginTop: SPACING.xs,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  artCard: {
    width: '82%',
    maxWidth: 310,
    height: 240,
    borderRadius: RADII.xl,
    overflow: 'hidden',
    borderWidth: 1,
  },
  illustration: {
    width: '100%',
    height: '100%',
  },
  loaderWrap: {
    width: '100%',
    maxWidth: 280,
    alignItems: 'center',
    gap: SPACING.sm,
  },
  track: {
    width: '100%',
    height: 7,
    borderRadius: RADII.full,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: RADII.full,
  },
  loadingLabel: {
    ...TYPOGRAPHY.caption,
  },
});
