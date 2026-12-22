import { Ionicons } from '@expo/vector-icons';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Badge, DanceCard, ScreenContainer } from '../components';
import { getDanceImage } from '../constants/imageRegistry';
import { RADII, SHADOWS, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useAppState } from '../context/AppContext';
import { MainTabParamList, RootStackParamList } from '../navigation/types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Home'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function HomeScreen({ navigation }: Props) {
  const {
    colors,
    user,
    t,
    dances,
    categories,
    lessons,
    dailyDance,
    recentlyViewedIds,
  } = useAppState();
  const [searchInput, setSearchInput] = useState('');

  const featuredDances = dances.filter((d) => d.featured);
  const popularDances = dances.filter((d) => d.popular);
  const recentlyViewed = recentlyViewedIds
    .map((id) => dances.find((d) => d.id === id))
    .filter((d): d is NonNullable<typeof d> => Boolean(d));

  const submitSearch = () => {
    navigation.navigate('Explore', { initialSearch: searchInput.trim() });
  };

  return (
    <ScreenContainer scrollable>
      {/* Top Greeting Header */}
      <View style={styles.headerRow}>
        <View style={styles.greetingCol}>
          <Text style={[styles.greeting, { color: colors.textSecondary }]}>
            {t.home.welcomeBack},
          </Text>
          <Text style={[styles.userName, { color: colors.textPrimary }]}>
            {user?.name || 'Folk Explorer'}
          </Text>
        </View>
        <View style={styles.headerActions}>
          <Pressable
            onPress={() => navigation.navigate('Gallery')}
            style={[styles.iconCircle, { backgroundColor: colors.surface, borderColor: colors.border }]}
            accessibilityLabel="Open Gallery"
          >
            <Ionicons name="images-outline" size={20} color={colors.primary} />
          </Pressable>
          <Pressable
            onPress={() => navigation.navigate('Quiz')}
            style={[styles.iconCircle, { backgroundColor: colors.surface, borderColor: colors.border }]}
            accessibilityLabel="Open Quiz"
          >
            <Ionicons name="trophy-outline" size={20} color={colors.accent} />
          </Pressable>
        </View>
      </View>

      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        {t.home.subtitle}
      </Text>

      {/* Smart Search Bar */}
      <View
        style={[
          styles.searchBar,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Ionicons name="search-outline" size={20} color={colors.textMuted} />
        <TextInput
          value={searchInput}
          onChangeText={setSearchInput}
          onSubmitEditing={submitSearch}
          returnKeyType="search"
          placeholder={t.home.searchPlaceholder}
          placeholderTextColor={colors.textMuted}
          style={[styles.searchInput, { color: colors.textPrimary }]}
        />
        <Pressable
          onPress={submitSearch}
          style={[styles.searchGoBtn, { backgroundColor: colors.primary }]}
        >
          <Ionicons name="arrow-forward" size={16} color={colors.white} />
        </Pressable>
      </View>

      {/* Daily Dance Recommendation */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          {t.home.dailyPick}
        </Text>
        <Badge label="Today" backgroundColor={colors.accentLight} textColor={colors.warning} />
      </View>
      <Pressable
        onPress={() => navigation.navigate('DanceDetail', { danceId: dailyDance.id })}
        style={[
          styles.dailyCard,
          { backgroundColor: colors.secondary, borderColor: colors.border },
        ]}
      >
        <Image
          source={getDanceImage(dailyDance.imageKey)}
          style={styles.dailyImage}
          resizeMode="cover"
        />
        <View style={styles.dailyContent}>
          <Badge
            label={dailyDance.origin}
            backgroundColor={colors.accent}
            textColor={colors.textPrimary}
          />
          <Text style={[styles.dailyTitle, { color: colors.white }]}>
            {dailyDance.name}
          </Text>
          <Text style={[styles.dailySummary, { color: colors.white }]} numberOfLines={2}>
            {dailyDance.summary}
          </Text>
          <View style={styles.dailyActionRow}>
            <Text style={[styles.dailyLink, { color: colors.accent }]}>
              Explore & Learn →
            </Text>
          </View>
        </View>
      </Pressable>

      {/* Quick Feature Tiles: Gallery & Cultural Quiz */}
      <View style={styles.quickGrid}>
        <Pressable
          onPress={() => navigation.navigate('Gallery')}
          style={[
            styles.quickTile,
            { backgroundColor: colors.primaryLight, borderColor: colors.border },
          ]}
        >
          <Ionicons name="images" size={24} color={colors.primary} />
          <Text style={[styles.quickTitle, { color: colors.textPrimary }]}>
            {t.home.quickGallery}
          </Text>
          <Text style={[styles.quickSub, { color: colors.textSecondary }]}>
            Costumes & Clips
          </Text>
        </Pressable>

        <Pressable
          onPress={() => navigation.navigate('Quiz')}
          style={[
            styles.quickTile,
            { backgroundColor: colors.accentLight, borderColor: colors.border },
          ]}
        >
          <Ionicons name="help-buoy" size={24} color={colors.warning} />
          <Text style={[styles.quickTitle, { color: colors.textPrimary }]}>
            {t.home.quickQuiz}
          </Text>
          <Text style={[styles.quickSub, { color: colors.textSecondary }]}>
            Test Your Knowledge
          </Text>
        </Pressable>
      </View>

      {/* Explore by Category */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          {t.home.categories}
        </Text>
        <Pressable onPress={() => navigation.navigate('Explore')}>
          <Text style={[styles.seeAll, { color: colors.primary }]}>{t.home.seeAll}</Text>
        </Pressable>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.horizontalList}
      >
        {categories.map((cat) => (
          <Pressable
            key={cat.id}
            onPress={() =>
              navigation.navigate('Explore', {
                initialCategoryId: cat.id,
                initialRegionType: cat.regionType,
              })
            }
            style={[
              styles.categoryCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={[styles.catDot, { backgroundColor: cat.accentColor }]} />
            <Text style={[styles.catName, { color: colors.textPrimary }]}>{cat.name}</Text>
            <Text style={[styles.catRegion, { color: colors.textMuted }]}>
              {cat.regionType}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Featured Folk Dances */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          {t.home.featured}
        </Text>
        <Pressable onPress={() => navigation.navigate('Explore')}>
          <Text style={[styles.seeAll, { color: colors.primary }]}>{t.home.seeAll}</Text>
        </Pressable>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.horizontalList}
      >
        {featuredDances.map((dance) => (
          <DanceCard
            key={dance.id}
            dance={dance}
            compact
            onPress={() => navigation.navigate('DanceDetail', { danceId: dance.id })}
          />
        ))}
      </ScrollView>

      {/* Recently Viewed */}
      {recentlyViewed.length > 0 ? (
        <>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              {t.home.recentlyViewed}
            </Text>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
          >
            {recentlyViewed.map((dance) => (
              <Pressable
                key={dance.id}
                onPress={() => navigation.navigate('DanceDetail', { danceId: dance.id })}
                style={[
                  styles.recentChip,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <Image
                  source={getDanceImage(dance.imageKey)}
                  style={styles.recentThumb}
                />
                <View>
                  <Text style={[styles.recentName, { color: colors.textPrimary }]}>
                    {dance.name}
                  </Text>
                  <Text style={[styles.recentOrigin, { color: colors.textMuted }]}>
                    {dance.country}
                  </Text>
                </View>
              </Pressable>
            ))}
          </ScrollView>
        </>
      ) : null}

      {/* Recommended Learning Materials */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          {t.home.recommendedLessons}
        </Text>
        <Pressable onPress={() => navigation.navigate('Learn')}>
          <Text style={[styles.seeAll, { color: colors.primary }]}>{t.home.seeAll}</Text>
        </Pressable>
      </View>
      {lessons.slice(0, 2).map((lesson) => (
        <Pressable
          key={lesson.id}
          onPress={() => navigation.navigate('Learn', { danceId: lesson.danceId })}
          style={[
            styles.lessonRow,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={[styles.lessonIcon, { backgroundColor: colors.primaryLight }]}>
            <Ionicons name="play-circle" size={24} color={colors.primary} />
          </View>
          <View style={styles.lessonBody}>
            <Text style={[styles.lessonTitle, { color: colors.textPrimary }]}>
              {lesson.title}
            </Text>
            <Text style={[styles.lessonMeta, { color: colors.textSecondary }]}>
              {lesson.level} · {lesson.steps.length} steps · {lesson.durationMinutes} min
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        </Pressable>
      ))}

      {/* Popular Dances */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          {t.home.popular}
        </Text>
      </View>
      {popularDances.slice(0, 3).map((dance) => (
        <DanceCard
          key={dance.id}
          dance={dance}
          onPress={() => navigation.navigate('DanceDetail', { danceId: dance.id })}
        />
      ))}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: SPACING.md,
  },
  greetingCol: {
    flex: 1,
  },
  greeting: {
    ...TYPOGRAPHY.caption,
  },
  userName: {
    ...TYPOGRAPHY.h1,
  },
  headerActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: RADII.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subtitle: {
    ...TYPOGRAPHY.body,
    marginTop: SPACING.xs,
    marginBottom: SPACING.md,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADII.lg,
    paddingLeft: SPACING.md,
    paddingRight: SPACING.xs + 2,
    paddingVertical: SPACING.xs + 2,
    gap: SPACING.sm,
  },
  searchInput: {
    flex: 1,
    ...TYPOGRAPHY.body,
    paddingVertical: 6,
  },
  searchGoBtn: {
    width: 34,
    height: 34,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm + 2,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h2,
  },
  seeAll: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
  },
  dailyCard: {
    borderRadius: RADII.xl,
    borderWidth: 1,
    overflow: 'hidden',
    flexDirection: 'row',
    ...SHADOWS.card,
  },
  dailyImage: {
    width: 122,
    height: '100%',
    minHeight: 146,
  },
  dailyContent: {
    flex: 1,
    padding: SPACING.md,
    gap: SPACING.xs + 2,
  },
  dailyTitle: {
    ...TYPOGRAPHY.h1,
  },
  dailySummary: {
    ...TYPOGRAPHY.caption,
    opacity: 0.9,
  },
  dailyActionRow: {
    marginTop: 4,
  },
  dailyLink: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
  },
  quickGrid: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.md,
  },
  quickTile: {
    flex: 1,
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: SPACING.md,
    gap: 4,
  },
  quickTitle: {
    ...TYPOGRAPHY.h3,
    marginTop: 4,
  },
  quickSub: {
    ...TYPOGRAPHY.caption,
  },
  horizontalList: {
    paddingRight: SPACING.md,
  },
  categoryCard: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: SPACING.md,
    marginRight: SPACING.sm,
    minWidth: 132,
    gap: 4,
  },
  catDot: {
    width: 10,
    height: 10,
    borderRadius: RADII.full,
    marginBottom: 4,
  },
  catName: {
    ...TYPOGRAPHY.h3,
  },
  catRegion: {
    ...TYPOGRAPHY.caption,
  },
  recentChip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADII.md,
    padding: SPACING.xs + 2,
    paddingRight: SPACING.md,
    marginRight: SPACING.sm,
    gap: SPACING.sm,
  },
  recentThumb: {
    width: 44,
    height: 44,
    borderRadius: RADII.sm,
  },
  recentName: {
    ...TYPOGRAPHY.h3,
  },
  recentOrigin: {
    ...TYPOGRAPHY.caption,
  },
  lessonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADII.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    gap: SPACING.md,
  },
  lessonIcon: {
    width: 44,
    height: 44,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lessonBody: {
    flex: 1,
    gap: 2,
  },
  lessonTitle: {
    ...TYPOGRAPHY.h3,
  },
  lessonMeta: {
    ...TYPOGRAPHY.caption,
  },
});
