import { Ionicons } from '@expo/vector-icons';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Badge, ScreenContainer } from '../components';
import { getDanceImage } from '../constants/imageRegistry';
import { RADII, SHADOWS, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useAppState } from '../context/AppContext';
import { MainTabParamList, RootStackParamList } from '../navigation/types';
import { FavouriteItemType } from '../types/dance';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Saved'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function SavedScreen({ navigation }: Props) {
  const {
    colors,
    t,
    dances,
    lessons,
    galleryItems,
    savedDanceIds,
    savedLessonIds,
    savedGalleryIds,
    toggleSavedItem,
  } = useAppState();

  const [activeTab, setActiveTab] = useState<FavouriteItemType>('dance');
  const [search, setSearch] = useState('');

  const query = search.trim().toLowerCase();

  const savedDances = useMemo(
    () =>
      dances.filter(
        (d) =>
          savedDanceIds.includes(d.id) &&
          (!query ||
            d.name.toLowerCase().includes(query) ||
            d.origin.toLowerCase().includes(query))
      ),
    [dances, savedDanceIds, query]
  );

  const savedLessons = useMemo(
    () =>
      lessons.filter(
        (l) =>
          savedLessonIds.includes(l.id) &&
          (!query ||
            l.title.toLowerCase().includes(query) ||
            l.danceName.toLowerCase().includes(query))
      ),
    [lessons, savedLessonIds, query]
  );

  const savedGallery = useMemo(
    () =>
      galleryItems.filter(
        (g) =>
          savedGalleryIds.includes(g.id) &&
          (!query ||
            g.title.toLowerCase().includes(query) ||
            g.caption.toLowerCase().includes(query))
      ),
    [galleryItems, savedGalleryIds, query]
  );

  const currentCount =
    activeTab === 'dance'
      ? savedDances.length
      : activeTab === 'lesson'
      ? savedLessons.length
      : savedGallery.length;

  return (
    <ScreenContainer scrollable>
      <View style={styles.headerRow}>
        <View style={styles.headerText}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>{t.saved.title}</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            {t.saved.subtitle}
          </Text>
        </View>
        <Badge
          label={t.saved.offlineBadge}
          backgroundColor={colors.successLight}
          textColor={colors.success}
        />
      </View>

      <View
        style={[
          styles.searchBar,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Ionicons name="search-outline" size={18} color={colors.textMuted} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder={t.saved.searchPlaceholder}
          placeholderTextColor={colors.textMuted}
          style={[styles.searchInput, { color: colors.textPrimary }]}
        />
        {search ? (
          <Pressable onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={18} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>

      <View style={[styles.tabs, { backgroundColor: colors.surfaceAlt }]}>
        {(
          [
            { key: 'dance', label: `${t.saved.dancesTab} (${savedDanceIds.length})` },
            { key: 'lesson', label: `${t.saved.lessonsTab} (${savedLessonIds.length})` },
            { key: 'gallery', label: `${t.saved.galleryTab} (${savedGalleryIds.length})` },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.key;
          return (
            <Pressable
              key={tab.key}
              onPress={() => setActiveTab(tab.key)}
              style={[styles.tabBtn, active && { backgroundColor: colors.primary }]}
            >
              <Text
                style={[
                  styles.tabText,
                  { color: active ? colors.white : colors.textSecondary },
                ]}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {currentCount === 0 ? (
        <View
          style={[
            styles.emptyCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Ionicons name="bookmark-outline" size={38} color={colors.textMuted} />
          <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
            {t.saved.emptyTitle}
          </Text>
          <Text style={[styles.emptyHint, { color: colors.textSecondary }]}>
            {t.saved.emptyHint}
          </Text>
        </View>
      ) : null}

      {activeTab === 'dance'
        ? savedDances.map((dance) => (
            <Pressable
              key={dance.id}
              onPress={() => navigation.navigate('DanceDetail', { danceId: dance.id })}
              style={[
                styles.rowCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Image source={getDanceImage(dance.imageKey)} style={styles.thumb} />
              <View style={styles.rowBody}>
                <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>
                  {dance.name}
                </Text>
                <Text style={[styles.rowSub, { color: colors.textSecondary }]}>
                  {dance.origin} · {dance.difficulty}
                </Text>
              </View>
              <Pressable
                onPress={(e) => {
                  e.stopPropagation();
                  toggleSavedItem(dance.id, 'dance');
                }}
                hitSlop={10}
                style={[styles.removeBtn, { backgroundColor: colors.primaryLight }]}
              >
                <Ionicons name="trash-outline" size={18} color={colors.primary} />
              </Pressable>
            </Pressable>
          ))
        : null}

      {activeTab === 'lesson'
        ? savedLessons.map((lesson) => (
            <Pressable
              key={lesson.id}
              onPress={() => navigation.navigate('Learn', { danceId: lesson.danceId })}
              style={[
                styles.rowCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <View style={[styles.iconBox, { backgroundColor: colors.primaryLight }]}>
                <Ionicons name="musical-notes" size={22} color={colors.primary} />
              </View>
              <View style={styles.rowBody}>
                <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>
                  {lesson.title}
                </Text>
                <Text style={[styles.rowSub, { color: colors.textSecondary }]}>
                  {lesson.danceName} · {lesson.level} · {lesson.steps.length} steps
                </Text>
              </View>
              <Pressable
                onPress={(e) => {
                  e.stopPropagation();
                  toggleSavedItem(lesson.id, 'lesson');
                }}
                hitSlop={10}
                style={[styles.removeBtn, { backgroundColor: colors.primaryLight }]}
              >
                <Ionicons name="trash-outline" size={18} color={colors.primary} />
              </Pressable>
            </Pressable>
          ))
        : null}

      {activeTab === 'gallery'
        ? savedGallery.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => navigation.navigate('Gallery', { initialCategory: item.category })}
              style={[
                styles.rowCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Image source={getDanceImage(item.imageKey)} style={styles.thumb} />
              <View style={styles.rowBody}>
                <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>
                  {item.title}
                </Text>
                <Text style={[styles.rowSub, { color: colors.textSecondary }]} numberOfLines={1}>
                  {item.category} · {item.caption}
                </Text>
              </View>
              <Pressable
                onPress={(e) => {
                  e.stopPropagation();
                  toggleSavedItem(item.id, 'gallery');
                }}
                hitSlop={10}
                style={[styles.removeBtn, { backgroundColor: colors.primaryLight }]}
              >
                <Ionicons name="trash-outline" size={18} color={colors.primary} />
              </Pressable>
            </Pressable>
          ))
        : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: SPACING.md,
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },
  headerText: {
    flex: 1,
  },
  title: {
    ...TYPOGRAPHY.h1,
  },
  subtitle: {
    ...TYPOGRAPHY.caption,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  searchInput: {
    flex: 1,
    ...TYPOGRAPHY.body,
    paddingVertical: 6,
  },
  tabs: {
    flexDirection: 'row',
    borderRadius: RADII.md,
    padding: 4,
    marginBottom: SPACING.md,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: SPACING.sm,
    borderRadius: RADII.sm + 2,
    alignItems: 'center',
  },
  tabText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
  },
  emptyCard: {
    borderRadius: RADII.xl,
    borderWidth: 1,
    padding: SPACING.xl,
    alignItems: 'center',
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },
  emptyTitle: {
    ...TYPOGRAPHY.h2,
  },
  emptyHint: {
    ...TYPOGRAPHY.body,
    textAlign: 'center',
  },
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: SPACING.sm + 2,
    marginBottom: SPACING.sm + 2,
    gap: SPACING.md,
    ...SHADOWS.card,
  },
  thumb: {
    width: 60,
    height: 60,
    borderRadius: RADII.md,
  },
  iconBox: {
    width: 60,
    height: 60,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBody: {
    flex: 1,
    gap: 3,
  },
  rowTitle: {
    ...TYPOGRAPHY.h3,
  },
  rowSub: {
    ...TYPOGRAPHY.caption,
  },
  removeBtn: {
    width: 36,
    height: 36,
    borderRadius: RADII.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
