import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { getDanceImage } from '../constants/imageRegistry';
import { RADII, SHADOWS, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useAppState } from '../context/AppContext';
import { FolkDance, YouTubeVideo, YouTubeVideoCategory } from '../types/dance';
import { Badge } from './Badge';
import { YouTubePlayerCard } from './YouTubePlayerCard';

interface DanceVideoSectionProps {
  dance: FolkDance;
  initialCategory?: YouTubeVideoCategory;
  heading?: string;
}

const FILTER_TABS: YouTubeVideoCategory[] = [
  'All',
  'Beginner Tutorial',
  'Step-by-Step',
  'Performance',
  'Advanced',
];

export function DanceVideoSection({
  dance,
  initialCategory = 'All',
  heading,
}: DanceVideoSectionProps) {
  const { colors, youtubeCache, getDanceVideos } = useAppState();
  const [selectedCategory, setSelectedCategory] =
    useState<YouTubeVideoCategory>(initialCategory);
  const [activeVideo, setActiveVideo] = useState<YouTubeVideo | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const cachedEntry = youtubeCache[dance.id];
  const videos = cachedEntry?.videos || [];

  const loadVideos = async (forceRefresh = false) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const result = await getDanceVideos(dance, forceRefresh);
      if (result.videos.length > 0) {
        setActiveVideo((prev) =>
          prev && result.videos.some((v) => v.videoId === prev.videoId)
            ? prev
            : result.videos[0]
        );
      }
    } catch (err: any) {
      setErrorMsg(
        err?.message || `Could not fetch YouTube tutorials for ${dance.name}.`
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (videos.length === 0) {
      loadVideos(false);
    } else if (!activeVideo || activeVideo.danceId !== dance.id) {
      setActiveVideo(videos[0]);
    }
  }, [dance.id]);

  const filteredVideos = useMemo(() => {
    if (selectedCategory === 'All') return videos;
    const exact = videos.filter((v) => v.category === selectedCategory);
    return exact.length > 0 ? exact : videos;
  }, [videos, selectedCategory]);

  const handleTryNextVideo = () => {
    if (filteredVideos.length <= 1 || !activeVideo) return;
    const idx = filteredVideos.findIndex((v) => v.videoId === activeVideo.videoId);
    const nextIdx = idx >= 0 ? (idx + 1) % filteredVideos.length : 0;
    setActiveVideo(filteredVideos[nextIdx]);
  };

  useEffect(() => {
    if (
      filteredVideos.length > 0 &&
      (!activeVideo ||
        !filteredVideos.some((v) => v.videoId === activeVideo.videoId))
    ) {
      setActiveVideo(filteredVideos[0]);
    }
  }, [selectedCategory, filteredVideos]);

  return (
    <View style={styles.wrapper}>
      <View style={styles.headerRow}>
        <View style={styles.titleCol}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            {heading || `${dance.name} YouTube Tutorials`}
          </Text>
          <Text style={[styles.subCaption, { color: colors.textSecondary }]}>
            {cachedEntry
              ? `${videos.length} verified videos · ${
                  cachedEntry.source === 'youtube-data-api'
                    ? 'YouTube Data API'
                    : 'Live YouTube Search'
                }`
              : `Fetching ${dance.name} tutorials & performances...`}
          </Text>
        </View>
        <Pressable
          onPress={() => loadVideos(true)}
          disabled={loading}
          style={[
            styles.refreshBtn,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
          accessibilityLabel="Refresh YouTube videos"
        >
          {loading ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : (
            <Ionicons name="refresh" size={16} color={colors.primary} />
          )}
        </Pressable>
      </View>

      {/* Category Filter Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
      >
        {FILTER_TABS.map((tab) => {
          const active = selectedCategory === tab;
          return (
            <Pressable
              key={tab}
              onPress={() => setSelectedCategory(tab)}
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
                {tab}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Loading / Error / Player */}
      {errorMsg && videos.length > 0 ? (
        <View
          style={[
            styles.inlineNotice,
            { backgroundColor: colors.errorLight, borderColor: colors.error },
          ]}
        >
          <Ionicons name="alert-circle-outline" size={16} color={colors.error} />
          <Text style={[styles.inlineNoticeText, { color: colors.error }]} numberOfLines={2}>
            {errorMsg}
          </Text>
        </View>
      ) : null}

      {loading && videos.length === 0 ? (
        <View
          style={[
            styles.stateBox,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.stateText, { color: colors.textSecondary }]}>
            Searching YouTube for {dance.name} tutorials, lessons & performances...
          </Text>
        </View>
      ) : errorMsg && videos.length === 0 ? (
        <View
          style={[
            styles.stateBox,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Ionicons name="cloud-offline-outline" size={32} color={colors.error} />
          <Text style={[styles.stateText, { color: colors.textSecondary }]}>
            {errorMsg}
          </Text>
          <Pressable
            onPress={() => loadVideos(true)}
            style={[styles.retryBtn, { backgroundColor: colors.primary }]}
          >
            <Text style={[styles.retryText, { color: colors.white }]}>
              Retry YouTube Search
            </Text>
          </Pressable>
        </View>
      ) : activeVideo ? (
        <YouTubePlayerCard
          video={activeVideo}
          fallbackImageKey={dance.imageKey}
          hasNextVideo={filteredVideos.length > 1}
          onTryNextVideo={handleTryNextVideo}
        />
      ) : null}

      {/* Recommended Video Switcher */}
      {filteredVideos.length > 1 ? (
        <View style={styles.recBlock}>
          <Text style={[styles.recHeading, { color: colors.textPrimary }]}>
            Recommended {dance.name} Videos ({filteredVideos.length})
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.recList}
          >
            {filteredVideos.map((vid) => {
              const selected = activeVideo?.videoId === vid.videoId;
              return (
                <Pressable
                  key={vid.videoId}
                  onPress={() => setActiveVideo(vid)}
                  style={[
                    styles.recCard,
                    {
                      backgroundColor: colors.surface,
                      borderColor: selected ? colors.primary : colors.border,
                      borderWidth: selected ? 2 : 1,
                    },
                  ]}
                >
                  <View style={styles.recThumbWrap}>
                    <Image
                      source={
                        vid.thumbnailUrl
                          ? { uri: vid.thumbnailUrl }
                          : getDanceImage(dance.imageKey)
                      }
                      style={styles.recThumb}
                      resizeMode="cover"
                    />
                    {vid.durationText ? (
                      <View
                        style={[
                          styles.recDuration,
                          { backgroundColor: colors.overlay },
                        ]}
                      >
                        <Text style={[styles.recDurationText, { color: colors.white }]}>
                          {vid.durationText}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                  <View style={styles.recBody}>
                    <Badge
                      label={vid.category}
                      backgroundColor={
                        selected ? colors.primaryLight : colors.surfaceAlt
                      }
                      textColor={selected ? colors.primary : colors.textSecondary}
                    />
                    <Text
                      style={[styles.recTitle, { color: colors.textPrimary }]}
                      numberOfLines={2}
                    >
                      {vid.title}
                    </Text>
                    <Text
                      style={[styles.recChannel, { color: colors.textMuted }]}
                      numberOfLines={1}
                    >
                      {vid.channelName}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginTop: SPACING.md,
    gap: SPACING.sm + 2,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  titleCol: {
    flex: 1,
    gap: 2,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h2,
  },
  subCaption: {
    ...TYPOGRAPHY.caption,
  },
  refreshBtn: {
    width: 36,
    height: 36,
    borderRadius: RADII.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipRow: {
    gap: SPACING.sm,
    paddingVertical: 2,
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
  stateBox: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: SPACING.xl,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  stateText: {
    ...TYPOGRAPHY.body,
    textAlign: 'center',
  },
  retryBtn: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm + 2,
    borderRadius: RADII.md,
    marginTop: 4,
  },
  retryText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
  },
  recBlock: {
    marginTop: SPACING.xs,
    gap: SPACING.sm,
  },
  recHeading: {
    ...TYPOGRAPHY.h3,
  },
  recList: {
    paddingRight: SPACING.md,
    gap: SPACING.sm,
  },
  recCard: {
    width: 205,
    borderRadius: RADII.lg,
    overflow: 'hidden',
    ...SHADOWS.card,
  },
  recThumbWrap: {
    height: 112,
    position: 'relative',
  },
  recThumb: {
    width: '100%',
    height: '100%',
  },
  recDuration: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  recDurationText: {
    fontSize: 11,
    fontWeight: '700',
  },
  recBody: {
    padding: SPACING.sm + 2,
    gap: 5,
  },
  recTitle: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
  },
  recChannel: {
    fontSize: 11,
  },
  inlineNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs + 2,
    borderWidth: 1,
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.sm + 4,
    paddingVertical: SPACING.xs + 4,
  },
  inlineNoticeText: {
    ...TYPOGRAPHY.caption,
    flex: 1,
  },
});
