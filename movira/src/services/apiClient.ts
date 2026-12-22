import { Platform } from 'react-native';
import {
  SAMPLE_CATEGORIES,
  SAMPLE_DANCES,
  SAMPLE_GALLERY,
  SAMPLE_LESSONS,
  SAMPLE_QUIZ_QUESTIONS,
} from '../data/sampleDances';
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

// Android emulator reaches host localhost via 10.0.2.2; web/iOS use localhost.
export const DEFAULT_API_BASE_URL =
  Platform.OS === 'android' ? 'http://10.0.2.2:5000/api' : 'http://localhost:5000/api';

async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeoutMs = 2500
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export const apiClient = {
  async checkHealth(baseUrl = DEFAULT_API_BASE_URL): Promise<boolean> {
    try {
      const res = await fetchWithTimeout(`${baseUrl}/health`);
      return res.ok;
    } catch {
      return false;
    }
  },

  async login(
    email: string,
    password: string,
    baseUrl = DEFAULT_API_BASE_URL
  ): Promise<{ user: UserProfile; token: string } | { error: string }> {
    try {
      const res = await fetchWithTimeout(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok) return { error: json.error || 'Login failed' };
      return {
        user: { ...json.user, isGuest: false },
        token: json.token,
      };
    } catch {
      // Offline / backend not running fallback for seamless local testing
      const cleanName = email.split('@')[0] || 'Dancer';
      return {
        user: {
          id: `offline-${Date.now()}`,
          name: cleanName.charAt(0).toUpperCase() + cleanName.slice(1),
          email: email.trim().toLowerCase(),
          bio: 'Exploring living folk dance heritage.',
          isGuest: false,
          achievements: ['first-step'],
        },
        token: 'offline-session-token',
      };
    }
  },

  async register(
    name: string,
    email: string,
    password: string,
    baseUrl = DEFAULT_API_BASE_URL
  ): Promise<{ user: UserProfile; token: string } | { error: string }> {
    try {
      const res = await fetchWithTimeout(`${baseUrl}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const json = await res.json();
      if (!res.ok) return { error: json.error || 'Registration failed' };
      return {
        user: { ...json.user, isGuest: false },
        token: json.token,
      };
    } catch {
      return {
        user: {
          id: `offline-${Date.now()}`,
          name: name.trim(),
          email: email.trim().toLowerCase(),
          bio: 'Exploring living folk dance heritage.',
          isGuest: false,
          achievements: ['first-step'],
        },
        token: 'offline-session-token',
      };
    }
  },

  async getDances(baseUrl = DEFAULT_API_BASE_URL): Promise<FolkDance[]> {
    try {
      const res = await fetchWithTimeout(`${baseUrl}/dances`);
      if (!res.ok) return SAMPLE_DANCES;
      const json = await res.json();
      return Array.isArray(json.data) && json.data.length > 0 ? json.data : SAMPLE_DANCES;
    } catch {
      return SAMPLE_DANCES;
    }
  },

  async getCategories(baseUrl = DEFAULT_API_BASE_URL): Promise<DanceCategory[]> {
    try {
      const res = await fetchWithTimeout(`${baseUrl}/dances/categories`);
      if (!res.ok) return SAMPLE_CATEGORIES;
      const json = await res.json();
      return Array.isArray(json.data) && json.data.length > 0 ? json.data : SAMPLE_CATEGORIES;
    } catch {
      return SAMPLE_CATEGORIES;
    }
  },

  async getLessons(baseUrl = DEFAULT_API_BASE_URL): Promise<LearningLesson[]> {
    try {
      const res = await fetchWithTimeout(`${baseUrl}/lessons`);
      if (!res.ok) return SAMPLE_LESSONS;
      const json = await res.json();
      return Array.isArray(json.data) && json.data.length > 0 ? json.data : SAMPLE_LESSONS;
    } catch {
      return SAMPLE_LESSONS;
    }
  },

  async getGallery(baseUrl = DEFAULT_API_BASE_URL): Promise<GalleryItem[]> {
    try {
      const res = await fetchWithTimeout(`${baseUrl}/gallery`);
      if (!res.ok) return SAMPLE_GALLERY;
      const json = await res.json();
      return Array.isArray(json.data) && json.data.length > 0 ? json.data : SAMPLE_GALLERY;
    } catch {
      return SAMPLE_GALLERY;
    }
  },

  async getQuizQuestions(baseUrl = DEFAULT_API_BASE_URL): Promise<QuizQuestion[]> {
    try {
      const res = await fetchWithTimeout(`${baseUrl}/quiz/questions`);
      if (!res.ok) return SAMPLE_QUIZ_QUESTIONS;
      const json = await res.json();
      return Array.isArray(json.data) && json.data.length > 0 ? json.data : SAMPLE_QUIZ_QUESTIONS;
    } catch {
      return SAMPLE_QUIZ_QUESTIONS;
    }
  },

  async syncFavourite(
    itemId: string,
    itemType: FavouriteItemType,
    token: string | null,
    baseUrl = DEFAULT_API_BASE_URL
  ): Promise<void> {
    try {
      await fetchWithTimeout(`${baseUrl}/favourites/toggle`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ itemId, itemType }),
      });
    } catch {
      // Offline AsyncStorage remains source of truth until backend reconnects
    }
  },

  async syncProgress(
    lessonId: string,
    danceId: string,
    completedStepIds: string[],
    completed: boolean,
    token: string | null,
    baseUrl = DEFAULT_API_BASE_URL
  ): Promise<void> {
    try {
      await fetchWithTimeout(`${baseUrl}/lessons/progress`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ lessonId, danceId, completedStepIds, completed }),
      });
    } catch {
      // Offline AsyncStorage persists progress safely
    }
  },

  async syncQuizResult(
    result: QuizResultEntry,
    token: string | null,
    baseUrl = DEFAULT_API_BASE_URL
  ): Promise<void> {
    try {
      await fetchWithTimeout(`${baseUrl}/quiz/results`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          score: result.score,
          total: result.total,
          categoryLabel: result.categoryLabel,
        }),
      });
    } catch {
      // Stored offline via AsyncStorage
    }
  },
};
