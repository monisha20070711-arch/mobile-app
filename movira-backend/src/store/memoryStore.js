const bcrypt = require('bcryptjs');
const {
  SEED_CATEGORIES,
  SEED_DANCES,
  SEED_LESSONS,
  SEED_GALLERY,
  SEED_QUIZ_QUESTIONS,
} = require('../data/seedData');

/**
 * In-memory fallback store initialized with Movira's realistic seed collections.
 * Used automatically when MongoDB is not running locally.
 */
function createMemoryStore() {
  const demoPasswordHash = bcrypt.hashSync('movira123', 8);
  return {
    users: [
      {
        id: 'user-demo-1',
        name: 'Aarav Sharma',
        email: 'aarav@movira.app',
        passwordHash: demoPasswordHash,
        bio: 'Learning regional folk rhythms across India and the world.',
        language: 'en',
        preferredTheme: 'light',
        notificationsEnabled: true,
        achievements: ['first-step', 'cultural-explorer'],
        createdAt: new Date().toISOString(),
      },
    ],
    categories: [...SEED_CATEGORIES],
    dances: [...SEED_DANCES],
    lessons: [...SEED_LESSONS],
    gallery: [...SEED_GALLERY],
    favourites: [
      { userId: 'user-demo-1', itemId: 'bhangra-punjab', itemType: 'dance', createdAt: new Date().toISOString() },
      { userId: 'guest-user', itemId: 'bhangra-punjab', itemType: 'dance', createdAt: new Date().toISOString() },
    ],
    progress: [
      {
        userId: 'user-demo-1',
        lessonId: 'lesson-bhangra-basics',
        danceId: 'bhangra-punjab',
        completedStepIds: ['bhangra-step-1'],
        completed: false,
        updatedAt: new Date().toISOString(),
      },
    ],
    quizQuestions: [...SEED_QUIZ_QUESTIONS],
    quizResults: [
      {
        id: 'res-demo-1',
        userId: 'user-demo-1',
        score: 7,
        total: 8,
        percentage: 88,
        categoryLabel: 'Folk Dance Mastery',
        createdAt: new Date().toISOString(),
      },
    ],
    youtubeCache: new Map(),
  };
}

const memoryStore = createMemoryStore();

module.exports = { memoryStore, createMemoryStore };
