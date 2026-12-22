import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { DARK_COLORS, LIGHT_COLORS, ThemeColors } from '../constants/theme';
import {
  SAMPLE_CATEGORIES,
  SAMPLE_DANCES,
  SAMPLE_GALLERY,
  SAMPLE_LESSONS,
  SAMPLE_QUIZ_QUESTIONS,
} from '../data/sampleDances';
import { LanguageCode, TRANSLATIONS, TranslationDictionary } from '../i18n/translations';
import { apiClient, DEFAULT_API_BASE_URL } from '../services/apiClient';
import {
  CachedDanceVideos,
  isCacheEntryFresh,
  loadYouTubeCache,
  saveYouTubeCache,
  YouTubeCacheMap,
  youtubeService,
} from '../services/youtubeService';
import {
  DanceCategory,
  FavouriteItemType,
  FolkDance,
  GalleryItem,
  LearningLesson,
  QuizQuestion,
  QuizResultEntry,
  UserProfile,
} from '../types/dance';

const STORAGE_KEY = '@movira/app_state_v1';

interface PersistedData {
  hasCompletedOnboarding: boolean;
  user: UserProfile | null;
  authToken: string | null;
  themeMode: 'light' | 'dark';
  language: LanguageCode;
  notificationsEnabled: boolean;
  savedDanceIds: string[];
  savedLessonIds: string[];
  savedGalleryIds: string[];
  completedStepIds: string[];
  completedLessonIds: string[];
  recentlyViewedIds: string[];
  quizResults: QuizResultEntry[];
  apiBaseUrl: string;
  youtubeApiKey: string;
}

const DEFAULT_PERSISTED: PersistedData = {
  hasCompletedOnboarding: false,
  user: null,
  authToken: null,
  themeMode: 'light',
  language: 'en',
  notificationsEnabled: true,
  savedDanceIds: ['bhangra-punjab', 'garba-gujarat'],
  savedLessonIds: ['lesson-bhangra-basics'],
  savedGalleryIds: ['gal-bhangra-1'],
  completedStepIds: [],
  completedLessonIds: [],
  recentlyViewedIds: ['bhangra-punjab', 'sevillanas-spain'],
  quizResults: [],
  apiBaseUrl: DEFAULT_API_BASE_URL,
  youtubeApiKey: '',
};

interface AppContextValue {
  isHydrated: boolean;
  hasCompletedOnboarding: boolean;
  completeOnboarding: () => void;

  // Auth & Profile
  user: UserProfile | null;
  authToken: string | null;
  signIn: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  signUp: (name: string, email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  continueAsGuest: () => void;
  updateProfile: (updates: { name: string; bio: string }) => void;
  logout: () => void;

  // Catalog
  dances: FolkDance[];
  categories: DanceCategory[];
  lessons: LearningLesson[];
  galleryItems: GalleryItem[];
  quizQuestions: QuizQuestion[];
  dailyDance: FolkDance;
  backendOnline: boolean;
  refreshFromBackend: () => Promise<boolean>;

  // Favourites (Offline + Backend Sync)
  savedDanceIds: string[];
  savedLessonIds: string[];
  savedGalleryIds: string[];
  toggleSavedItem: (itemId: string, itemType: FavouriteItemType) => void;
  isItemSaved: (itemId: string, itemType: FavouriteItemType) => boolean;

  // Learning Progress & Recently Viewed
  completedStepIds: string[];
  completedLessonIds: string[];
  toggleStepCompleted: (lessonId: string, danceId: string, stepId: string) => void;
  markLessonCompleted: (lessonId: string, danceId: string) => void;
  recentlyViewedIds: string[];
  recordDanceView: (danceId: string) => void;

  // Quiz & Achievements
  quizResults: QuizResultEntry[];
  saveQuizResult: (score: number, total: number, categoryLabel?: string) => void;
  earnedAchievementIds: string[];

  // Preferences & Theme & i18n
  themeMode: 'light' | 'dark';
  colors: ThemeColors;
  toggleTheme: () => void;
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: TranslationDictionary;
  notificationsEnabled: boolean;
  toggleNotifications: () => void;
  apiBaseUrl: string;
  setApiBaseUrl: (url: string) => void;

  // Dynamic YouTube Tutorials & Cache
  youtubeCache: YouTubeCacheMap;
  youtubeApiKey: string;
  setYoutubeApiKey: (key: string) => void;
  getDanceVideos: (dance: FolkDance, forceRefresh?: boolean) => Promise<CachedDanceVideos>;
  syncAllDanceVideos: (forceRefresh?: boolean) => Promise<number>;
  isSyncingYouTube: boolean;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [state, setState] = useState<PersistedData>(DEFAULT_PERSISTED);

  const [dances, setDances] = useState<FolkDance[]>(SAMPLE_DANCES);
  const [categories, setCategories] = useState<DanceCategory[]>(SAMPLE_CATEGORIES);
  const [lessons, setLessons] = useState<LearningLesson[]>(SAMPLE_LESSONS);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>(SAMPLE_GALLERY);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>(SAMPLE_QUIZ_QUESTIONS);
  const [backendOnline, setBackendOnline] = useState(false);
  const [youtubeCache, setYoutubeCache] = useState<YouTubeCacheMap>({});
  const [isSyncingYouTube, setIsSyncingYouTube] = useState(false);

  // Hydrate AsyncStorage on startup
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [raw, ytCache] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEY),
          loadYouTubeCache(),
        ]);
        if (raw && active) {
          const parsed = JSON.parse(raw) as Partial<PersistedData>;
          setState((prev) => ({ ...prev, ...parsed }));
        }
        if (active && ytCache) {
          setYoutubeCache(ytCache);
        }
      } catch {
        // Ignore storage read errors and proceed with defaults
      } finally {
        if (active) setIsHydrated(true);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Persist changes to AsyncStorage
  useEffect(() => {
    if (!isHydrated) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
  }, [state, isHydrated]);

  const refreshFromBackend = async (): Promise<boolean> => {
    const healthy = await apiClient.checkHealth(state.apiBaseUrl);
    setBackendOnline(healthy);
    if (!healthy) return false;
    const [d, c, l, g, q] = await Promise.all([
      apiClient.getDances(state.apiBaseUrl),
      apiClient.getCategories(state.apiBaseUrl),
      apiClient.getLessons(state.apiBaseUrl),
      apiClient.getGallery(state.apiBaseUrl),
      apiClient.getQuizQuestions(state.apiBaseUrl),
    ]);
    setDances(d);
    setCategories(c);
    setLessons(l);
    setGalleryItems(g);
    setQuizQuestions(q);
    return true;
  };

  useEffect(() => {
    if (isHydrated) {
      refreshFromBackend();
    }
  }, [isHydrated]);

  const dailyDance = useMemo(() => {
    const idx = new Date().getDate() % Math.max(dances.length, 1);
    return dances[idx] || SAMPLE_DANCES[0];
  }, [dances]);

  const completeOnboarding = () => {
    setState((prev) => ({ ...prev, hasCompletedOnboarding: true }));
  };

  const signIn = async (email: string, password: string) => {
    const result = await apiClient.login(email, password, state.apiBaseUrl);
    if ('error' in result) {
      return { ok: false, error: result.error };
    }
    setState((prev) => ({
      ...prev,
      user: result.user,
      authToken: result.token,
      hasCompletedOnboarding: true,
    }));
    return { ok: true };
  };

  const signUp = async (name: string, email: string, password: string) => {
    const result = await apiClient.register(name, email, password, state.apiBaseUrl);
    if ('error' in result) {
      return { ok: false, error: result.error };
    }
    setState((prev) => ({
      ...prev,
      user: result.user,
      authToken: result.token,
      hasCompletedOnboarding: true,
    }));
    return { ok: true };
  };

  const continueAsGuest = () => {
    setState((prev) => ({
      ...prev,
      hasCompletedOnboarding: true,
      user: {
        id: 'guest-user',
        name: 'Guest Explorer',
        email: 'guest@movira.app',
        bio: 'Exploring folk rhythms across cultures.',
        isGuest: true,
        achievements: ['first-step'],
      },
      authToken: null,
    }));
  };

  const updateProfile = (updates: { name: string; bio: string }) => {
    setState((prev) => {
      if (!prev.user) return prev;
      return {
        ...prev,
        user: {
          ...prev.user,
          name: updates.name.trim() || prev.user.name,
          bio: updates.bio.trim(),
        },
      };
    });
  };

  const logout = () => {
    setState((prev) => ({ ...prev, user: null, authToken: null }));
  };

  const toggleSavedItem = (itemId: string, itemType: FavouriteItemType) => {
    setState((prev) => {
      const key =
        itemType === 'dance'
          ? 'savedDanceIds'
          : itemType === 'lesson'
          ? 'savedLessonIds'
          : 'savedGalleryIds';
      const current = prev[key];
      const exists = current.includes(itemId);
      const updated = exists ? current.filter((id) => id !== itemId) : [itemId, ...current];
      return { ...prev, [key]: updated };
    });
    apiClient.syncFavourite(itemId, itemType, state.authToken, state.apiBaseUrl);
  };

  const isItemSaved = (itemId: string, itemType: FavouriteItemType) => {
    if (itemType === 'dance') return state.savedDanceIds.includes(itemId);
    if (itemType === 'lesson') return state.savedLessonIds.includes(itemId);
    return state.savedGalleryIds.includes(itemId);
  };

  const toggleStepCompleted = (lessonId: string, danceId: string, stepId: string) => {
    setState((prev) => {
      const exists = prev.completedStepIds.includes(stepId);
      const nextSteps = exists
        ? prev.completedStepIds.filter((id) => id !== stepId)
        : [...prev.completedStepIds, stepId];

      const lesson = lessons.find((l) => l.id === lessonId);
      const allStepsDone = lesson
        ? lesson.steps.every((s) => nextSteps.includes(s.id))
        : false;
      const nextCompletedLessons = allStepsDone
        ? Array.from(new Set([...prev.completedLessonIds, lessonId]))
        : prev.completedLessonIds.filter((id) => id !== lessonId);

      apiClient.syncProgress(
        lessonId,
        danceId,
        nextSteps,
        allStepsDone,
        prev.authToken,
        prev.apiBaseUrl
      );

      return {
        ...prev,
        completedStepIds: nextSteps,
        completedLessonIds: nextCompletedLessons,
      };
    });
  };

  const markLessonCompleted = (lessonId: string, danceId: string) => {
    const lesson = lessons.find((l) => l.id === lessonId);
    if (!lesson) return;
    setState((prev) => {
      const alreadyDone = prev.completedLessonIds.includes(lessonId);
      const stepIds = lesson.steps.map((s) => s.id);
      const nextSteps = alreadyDone
        ? prev.completedStepIds.filter((id) => !stepIds.includes(id))
        : Array.from(new Set([...prev.completedStepIds, ...stepIds]));
      const nextLessons = alreadyDone
        ? prev.completedLessonIds.filter((id) => id !== lessonId)
        : Array.from(new Set([...prev.completedLessonIds, lessonId]));

      apiClient.syncProgress(
        lessonId,
        danceId,
        nextSteps,
        !alreadyDone,
        prev.authToken,
        prev.apiBaseUrl
      );

      return {
        ...prev,
        completedStepIds: nextSteps,
        completedLessonIds: nextLessons,
      };
    });
  };

  const recordDanceView = (danceId: string) => {
    setState((prev) => ({
      ...prev,
      recentlyViewedIds: [danceId, ...prev.recentlyViewedIds.filter((id) => id !== danceId)].slice(
        0,
        8
      ),
    }));
  };

  const saveQuizResult = (score: number, total: number, categoryLabel = 'Folk Dance Mastery') => {
    const entry: QuizResultEntry = {
      id: `quiz-${Date.now()}`,
      score,
      total,
      percentage: Math.round((score / Math.max(total, 1)) * 100),
      categoryLabel,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      quizResults: [entry, ...prev.quizResults].slice(0, 20),
    }));
    apiClient.syncQuizResult(entry, state.authToken, state.apiBaseUrl);
  };

  const earnedAchievementIds = useMemo(() => {
    const earned = ['first-step'];
    if (state.recentlyViewedIds.length >= 3) earned.push('cultural-explorer');
    const totalSaved =
      state.savedDanceIds.length + state.savedLessonIds.length + state.savedGalleryIds.length;
    if (totalSaved >= 2) earned.push('collector');
    if (state.completedLessonIds.length >= 1) earned.push('rhythm-learner');
    if (state.quizResults.some((q) => q.percentage >= 75)) earned.push('quiz-maestro');
    return earned;
  }, [
    state.recentlyViewedIds.length,
    state.savedDanceIds.length,
    state.savedLessonIds.length,
    state.savedGalleryIds.length,
    state.completedLessonIds.length,
    state.quizResults,
  ]);

  const colors = state.themeMode === 'dark' ? DARK_COLORS : LIGHT_COLORS;
  const t = TRANSLATIONS[state.language] || TRANSLATIONS.en;

  const toggleTheme = () => {
    setState((prev) => ({
      ...prev,
      themeMode: prev.themeMode === 'light' ? 'dark' : 'light',
    }));
  };

  const setLanguage = (language: LanguageCode) => {
    setState((prev) => ({ ...prev, language }));
  };

  const toggleNotifications = () => {
    setState((prev) => ({ ...prev, notificationsEnabled: !prev.notificationsEnabled }));
  };

  const setApiBaseUrl = (apiBaseUrl: string) => {
    setState((prev) => ({ ...prev, apiBaseUrl }));
  };

  const setYoutubeApiKey = (youtubeApiKey: string) => {
    setState((prev) => ({ ...prev, youtubeApiKey: youtubeApiKey.trim() }));
  };

  const getDanceVideos = async (
    dance: FolkDance,
    forceRefresh = false
  ): Promise<CachedDanceVideos> => {
    const result = await youtubeService.fetchVideosForDance(dance, {
      apiBaseUrl: state.apiBaseUrl,
      youtubeApiKey: state.youtubeApiKey,
      forceRefresh,
      currentCache: youtubeCache,
    });
    setYoutubeCache((prev) => {
      const next = { ...prev, [dance.id]: result };
      saveYouTubeCache(next);
      return next;
    });
    return result;
  };

  const syncAllDanceVideos = async (forceRefresh = false): Promise<number> => {
    if (isSyncingYouTube) return Object.keys(youtubeCache).length;
    setIsSyncingYouTube(true);
    let syncedCount = 0;
    try {
      const nextCache: YouTubeCacheMap = { ...youtubeCache };
      for (const dance of dances) {
        if (!forceRefresh && isCacheEntryFresh(nextCache[dance.id])) {
          syncedCount += 1;
          continue;
        }
        try {
          const entry = await youtubeService.fetchVideosForDance(dance, {
            apiBaseUrl: state.apiBaseUrl,
            youtubeApiKey: state.youtubeApiKey,
            forceRefresh,
            currentCache: nextCache,
          });
          nextCache[dance.id] = entry;
          syncedCount += 1;
          setYoutubeCache({ ...nextCache });
        } catch {
          // Continue scanning remaining dances even if one fails temporarily
        }
      }
      await saveYouTubeCache(nextCache);
      return syncedCount;
    } finally {
      setIsSyncingYouTube(false);
    }
  };

  // Background pre-warm of uncached dances after startup hydration
  useEffect(() => {
    if (!isHydrated || dances.length === 0) return;
    const uncached = dances.some((d) => !isCacheEntryFresh(youtubeCache[d.id]));
    if (uncached) {
      syncAllDanceVideos(false);
    }
  }, [isHydrated, dances.length]);

  return (
    <AppContext.Provider
      value={{
        isHydrated,
        hasCompletedOnboarding: state.hasCompletedOnboarding,
        completeOnboarding,
        user: state.user,
        authToken: state.authToken,
        signIn,
        signUp,
        continueAsGuest,
        updateProfile,
        logout,
        dances,
        categories,
        lessons,
        galleryItems,
        quizQuestions,
        dailyDance,
        backendOnline,
        refreshFromBackend,
        savedDanceIds: state.savedDanceIds,
        savedLessonIds: state.savedLessonIds,
        savedGalleryIds: state.savedGalleryIds,
        toggleSavedItem,
        isItemSaved,
        completedStepIds: state.completedStepIds,
        completedLessonIds: state.completedLessonIds,
        toggleStepCompleted,
        markLessonCompleted,
        recentlyViewedIds: state.recentlyViewedIds,
        recordDanceView,
        quizResults: state.quizResults,
        saveQuizResult,
        earnedAchievementIds,
        themeMode: state.themeMode,
        colors,
        toggleTheme,
        language: state.language,
        setLanguage,
        t,
        notificationsEnabled: state.notificationsEnabled,
        toggleNotifications,
        apiBaseUrl: state.apiBaseUrl,
        setApiBaseUrl,
        youtubeCache,
        youtubeApiKey: state.youtubeApiKey,
        setYoutubeApiKey,
        getDanceVideos,
        syncAllDanceVideos,
        isSyncingYouTube,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppState(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppState must be used inside an AppProvider');
  }
  return ctx;
}
