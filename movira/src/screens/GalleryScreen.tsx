import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  Badge,
  DanceVideoSection,
  PrimaryButton,
  ScreenContainer,
  YouTubePlayerCard,
} from '../components';
import { getDanceImage } from '../constants/imageRegistry';
import { RADII, SHADOWS, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useAppState } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { GalleryCategory, GalleryItem } from '../types/dance';

type Props = NativeStackScreenProps<RootStackParamList, 'Gallery'>;

const CATEGORIES: (GalleryCategory | 'All')[] = [
  'All',
  'Performances',
  'Costumes',
  'Instruments',
  'Videos',
];

export function GalleryScreen({ route, navigation }: Props) {
  const { colors, galleryItems, dances, youtubeCache, isItemSaved, toggleSavedItem } =
    useAppState();
  const [selectedCategory, setSelectedCategory] = useState<GalleryCategory | 'All'>(
    route.params?.initialCategory || 'All'
  );
  const [activeItem, setActiveItem] = useState<GalleryItem | null>(null);

  const filtered = useMemo(
    () =>
      selectedCategory === 'All'
        ? galleryItems
        : galleryItems.filter((g) => g.category === selectedCategory),
    [galleryItems, selectedCategory]
  );

  return (
    <ScreenContainer scrollable>
      <View style={styles.topHeader}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={[styles.backBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
        >
          <Ionicons name="arrow-back" size={20} color={colors.textPrimary} />
        </Pressable>
        <View style={styles.headerText}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>Cultural Gallery</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Costumes, performances, instruments & video clips
          </Text>
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
      >
        {CATEGORIES.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <Pressable
              key={cat}
              onPress={() => setSelectedCategory(cat)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? colors.primary : colors.surface,
                  borderColor: active ? colors.primary : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: active ? colors.white : colors.textSecondary },
                ]}
              >
                {cat}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.grid}>
        {filtered.map((item) => {
          const saved = isItemSaved(item.id, 'gallery');
          return (
            <Pressable
              key={item.id}
              onPress={() => setActiveItem(item)}
              style={[
                styles.card,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <View style={styles.thumbWrap}>
                <Image
                  source={getDanceImage(item.imageKey)}
                  style={styles.thumb}
                  resizeMode="cover"
                />
                {item.mediaType === 'video' ? (
                  <View style={[styles.videoTag, { backgroundColor: colors.overlay }]}>
                    <Ionicons name="videocam" size={14} color={colors.white} />
                    <Text style={[styles.videoTagText, { color: colors.white }]}>Video</Text>
                  </View>
                ) : null}
                <Pressable
                  onPress={(e) => {
                    e.stopPropagation();
                    toggleSavedItem(item.id, 'gallery');
                  }}
                  hitSlop={10}
                  style={[styles.bookmarkBtn, { backgroundColor: colors.surface }]}
                >
                  <Ionicons
                    name={saved ? 'bookmark' : 'bookmark-outline'}
                    size={16}
                    color={saved ? colors.primary : colors.textSecondary}
                  />
                </Pressable>
              </View>

              <View style={styles.cardBody}>
                <Badge label={item.category} />
                <Text style={[styles.itemTitle, { color: colors.textPrimary }]} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={[styles.itemCaption, { color: colors.textSecondary }]} numberOfLines={2}>
                  {item.caption}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      {/* Full-Screen Preview Modal */}
      <Modal
        visible={Boolean(activeItem)}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveItem(null)}
      >
        <View style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]}>
          {activeItem ? (
            <View
              style={[
                styles.modalCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.modalScrollContent}>
                <View style={styles.modalHeader}>
                  <Badge label={activeItem.category} />
                  <Pressable onPress={() => setActiveItem(null)} hitSlop={10}>
                    <Ionicons name="close" size={24} color={colors.textPrimary} />
                  </Pressable>
                </View>

                {activeItem.mediaType === 'video' ? (
                  (() => {
                    const matchedDance = dances.find((d) => d.id === activeItem.danceId);
                    const cachedVideos = youtubeCache[activeItem.danceId]?.videos || [];
                    if (cachedVideos.length > 0) {
                      return (
                        <YouTubePlayerCard
                          video={cachedVideos[0]}
                          fallbackImageKey={activeItem.imageKey}
                        />
                      );
                    }
                    if (matchedDance) {
                      return (
                        <DanceVideoSection
                          dance={matchedDance}
                          initialCategory="Performance"
                          heading={activeItem.title}
                        />
                      );
                    }
                    return (
                      <Image
                        source={getDanceImage(activeItem.imageKey)}
                        style={styles.fullImage}
                        resizeMode="cover"
                      />
                    );
                  })()
                ) : (
                  <Image
                    source={getDanceImage(activeItem.imageKey)}
                    style={styles.fullImage}
                    resizeMode="cover"
                  />
                )}

                <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                  {activeItem.title}
                </Text>
                <Text style={[styles.modalCaption, { color: colors.primary }]}>
                  {activeItem.caption}
                </Text>
                <Text style={[styles.modalDesc, { color: colors.textSecondary }]}>
                  {activeItem.description}
                </Text>

                <View style={styles.modalActions}>
                  <PrimaryButton
                    label={
                      isItemSaved(activeItem.id, 'gallery')
                        ? 'Saved Offline'
                        : 'Save to Favourites'
                    }
                    variant="outline"
                    onPress={() => toggleSavedItem(activeItem.id, 'gallery')}
                    style={styles.modalBtn}
                  />
                  <PrimaryButton
                    label="View Dance"
                    onPress={() => {
                      const targetDanceId = activeItem.danceId;
                      setActiveItem(null);
                      navigation.navigate('DanceDetail', { danceId: targetDanceId });
                    }}
                    style={styles.modalBtn}
                  />
                </View>
              </ScrollView>
            </View>
          ) : null}
        </View>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingTop: SPACING.md,
    marginBottom: SPACING.md,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: RADII.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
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
  chipRow: {
    gap: SPACING.sm,
    paddingBottom: SPACING.md,
  },
  chip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 3,
    borderRadius: RADII.full,
    borderWidth: 1,
  },
  chipText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
  },
  grid: {
    gap: SPACING.md,
  },
  card: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    overflow: 'hidden',
    ...SHADOWS.card,
  },
  thumbWrap: {
    height: 185,
    position: 'relative',
  },
  thumb: {
    width: '100%',
    height: '100%',
  },
  videoTag: {
    position: 'absolute',
    bottom: SPACING.sm,
    left: SPACING.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 4,
    borderRadius: RADII.full,
  },
  videoTagText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
  },
  bookmarkBtn: {
    position: 'absolute',
    top: SPACING.sm,
    right: SPACING.sm,
    width: 32,
    height: 32,
    borderRadius: RADII.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: {
    padding: SPACING.md,
    gap: 6,
  },
  itemTitle: {
    ...TYPOGRAPHY.h3,
  },
  itemCaption: {
    ...TYPOGRAPHY.body,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: SPACING.md,
  },
  modalCard: {
    borderRadius: RADII.xl,
    borderWidth: 1,
    padding: SPACING.lg,
    maxHeight: '88%',
  },
  modalScrollContent: {
    gap: SPACING.sm + 2,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fullImage: {
    width: '100%',
    height: 240,
    borderRadius: RADII.lg,
  },
  modalTitle: {
    ...TYPOGRAPHY.h1,
  },
  modalCaption: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
  },
  modalDesc: {
    ...TYPOGRAPHY.body,
  },
  modalActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
  modalBtn: {
    flex: 1,
  },
});
