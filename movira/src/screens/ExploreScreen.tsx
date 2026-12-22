import { Ionicons } from '@expo/vector-icons';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { DanceCard, ScreenContainer } from '../components';
import { RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useAppState } from '../context/AppContext';
import { MainTabParamList, RootStackParamList } from '../navigation/types';
import { DifficultyLevel, RegionType } from '../types/dance';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Explore'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function ExploreScreen({ route, navigation }: Props) {
  const { colors, t, dances } = useAppState();
  const [search, setSearch] = useState(route.params?.initialSearch || '');
  const [regionType, setRegionType] = useState<RegionType | 'All'>(
    route.params?.initialRegionType || 'All'
  );
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(
    route.params?.initialCategoryId || 'All'
  );
  const [selectedState, setSelectedState] = useState<string>('All');
  const [selectedCountry, setSelectedCountry] = useState<string>('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyLevel | 'All'>('All');

  useEffect(() => {
    if (route.params?.initialSearch !== undefined) {
      setSearch(route.params.initialSearch);
    }
    if (route.params?.initialRegionType) {
      setRegionType(route.params.initialRegionType);
    }
    if (route.params?.initialCategoryId) {
      setSelectedCategoryId(route.params.initialCategoryId);
    }
  }, [
    route.params?.initialSearch,
    route.params?.initialRegionType,
    route.params?.initialCategoryId,
  ]);

  const indianStates = useMemo(
    () =>
      Array.from(
        new Set(
          dances
            .filter((d) => d.regionType === 'India' && d.state)
            .map((d) => d.state)
        )
      ),
    [dances]
  );

  const internationalCountries = useMemo(
    () =>
      Array.from(
        new Set(
          dances
            .filter((d) => d.regionType === 'International')
            .map((d) => d.country)
        )
      ),
    [dances]
  );

  const filteredDances = useMemo(() => {
    const query = search.trim().toLowerCase();
    return dances.filter((d) => {
      if (regionType !== 'All' && d.regionType !== regionType) return false;
      if (selectedCategoryId !== 'All' && d.categoryId !== selectedCategoryId) return false;
      if (regionType === 'India' && selectedState !== 'All' && d.state !== selectedState) {
        return false;
      }
      if (
        regionType === 'International' &&
        selectedCountry !== 'All' &&
        d.country !== selectedCountry
      ) {
        return false;
      }
      if (selectedDifficulty !== 'All' && d.difficulty !== selectedDifficulty) return false;
      if (!query) return true;
      return (
        d.name.toLowerCase().includes(query) ||
        d.origin.toLowerCase().includes(query) ||
        d.state.toLowerCase().includes(query) ||
        d.country.toLowerCase().includes(query) ||
        d.categoryName.toLowerCase().includes(query) ||
        d.instruments.some((inst) => inst.toLowerCase().includes(query))
      );
    });
  }, [
    dances,
    search,
    regionType,
    selectedCategoryId,
    selectedState,
    selectedCountry,
    selectedDifficulty,
  ]);

  const clearFilters = () => {
    setSearch('');
    setRegionType('All');
    setSelectedCategoryId('All');
    setSelectedState('All');
    setSelectedCountry('All');
    setSelectedDifficulty('All');
  };

  return (
    <ScreenContainer scrollable>
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>{t.explore.title}</Text>
        <Pressable onPress={clearFilters}>
          <Text style={[styles.resetText, { color: colors.primary }]}>Reset</Text>
        </Pressable>
      </View>

      {/* Search */}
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
          placeholder={t.explore.searchPlaceholder}
          placeholderTextColor={colors.textMuted}
          style={[styles.searchInput, { color: colors.textPrimary }]}
        />
        {search ? (
          <Pressable onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={18} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>

      {/* Region Type Switch */}
      <View style={[styles.segmentWrap, { backgroundColor: colors.surfaceAlt }]}>
        {(['All', 'India', 'International'] as const).map((tab) => {
          const active = regionType === tab;
          const label =
            tab === 'All'
              ? t.explore.all
              : tab === 'India'
              ? t.explore.india
              : t.explore.international;
          return (
            <Pressable
              key={tab}
              onPress={() => {
                setRegionType(tab);
                setSelectedCategoryId('All');
                setSelectedState('All');
                setSelectedCountry('All');
              }}
              style={[
                styles.segmentBtn,
                active && { backgroundColor: colors.primary },
              ]}
            >
              <Text
                style={[
                  styles.segmentText,
                  { color: active ? colors.white : colors.textSecondary },
                ]}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* State Filter for India */}
      {regionType === 'India' ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {['All', ...indianStates].map((st) => {
            const active = selectedState === st;
            return (
              <Pressable
                key={st}
                onPress={() => setSelectedState(st)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? colors.secondary : colors.surface,
                    borderColor: active ? colors.secondary : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    { color: active ? colors.white : colors.textSecondary },
                  ]}
                >
                  {st === 'All' ? t.explore.allStates : st}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}

      {/* Country Filter for International */}
      {regionType === 'International' ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {['All', ...internationalCountries].map((ct) => {
            const active = selectedCountry === ct;
            return (
              <Pressable
                key={ct}
                onPress={() => setSelectedCountry(ct)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? colors.secondary : colors.surface,
                    borderColor: active ? colors.secondary : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    { color: active ? colors.white : colors.textSecondary },
                  ]}
                >
                  {ct === 'All' ? t.explore.allCountries : ct}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}

      {/* Difficulty Filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
      >
        {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => {
          const active = selectedDifficulty === lvl;
          return (
            <Pressable
              key={lvl}
              onPress={() => setSelectedDifficulty(lvl)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? colors.primaryLight : colors.surface,
                  borderColor: active ? colors.primary : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: active ? colors.primary : colors.textSecondary },
                ]}
              >
                {lvl === 'All' ? 'All Levels' : lvl}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Text style={[styles.countText, { color: colors.textMuted }]}>
        Showing {filteredDances.length} folk {filteredDances.length === 1 ? 'dance' : 'dances'}
      </Text>

      {filteredDances.length === 0 ? (
        <View
          style={[
            styles.emptyCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Ionicons name="compass-outline" size={36} color={colors.textMuted} />
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            {t.explore.noResults}
          </Text>
        </View>
      ) : (
        filteredDances.map((dance) => (
          <DanceCard
            key={dance.id}
            dance={dance}
            onPress={() => navigation.navigate('DanceDetail', { danceId: dance.id })}
          />
        ))
      )}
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
  },
  title: {
    ...TYPOGRAPHY.h1,
  },
  resetText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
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
  segmentWrap: {
    flexDirection: 'row',
    borderRadius: RADII.md,
    padding: 4,
    marginBottom: SPACING.sm,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: SPACING.sm,
    borderRadius: RADII.sm + 2,
    alignItems: 'center',
  },
  segmentText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
  },
  chipRow: {
    paddingVertical: SPACING.xs,
    gap: SPACING.sm,
  },
  chip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 3,
    borderRadius: RADII.full,
    borderWidth: 1,
  },
  chipText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '600',
  },
  countText: {
    ...TYPOGRAPHY.caption,
    marginTop: SPACING.sm,
    marginBottom: SPACING.md,
  },
  emptyCard: {
    borderWidth: 1,
    borderRadius: RADII.lg,
    padding: SPACING.xl,
    alignItems: 'center',
    gap: SPACING.sm,
  },
  emptyText: {
    ...TYPOGRAPHY.body,
    textAlign: 'center',
  },
});
