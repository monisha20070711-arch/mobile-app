export type RegionType = 'India' | 'International';
export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';
export type GalleryCategory = 'Performances' | 'Costumes' | 'Instruments' | 'Videos';
export type FavouriteItemType = 'dance' | 'lesson' | 'gallery';
export type YouTubeVideoCategory =
  | 'All'
  | 'Beginner Tutorial'
  | 'Step-by-Step'
  | 'Performance'
  | 'Advanced';

export interface YouTubeVideo {
  videoId: string;
  title: string;
  channelName: string;
  thumbnailUrl: string;
  watchUrl: string;
  embedUrl: string;
  durationText?: string;
  category: Exclude<YouTubeVideoCategory, 'All'>;
  danceId: string;
  danceName: string;
  source: 'youtube-data-api' | 'youtube-live-search';
}

export interface DanceCategory {
  id: string;
  name: string;
  regionType: RegionType;
  subtitle: string;
  accentColor: string;
}

export interface DanceStep {
  id: string;
  stepNumber: number;
  title: string;
  instruction: string;
  rhythmCue: string;
  durationSeconds: number;
  tip: string;
}

export interface FolkDance {
  id: string;
  name: string;
  origin: string;
  state: string;
  country: string;
  regionType: RegionType;
  categoryId: string;
  categoryName: string;
  difficulty: DifficultyLevel;
  durationMinutes: number;
  bpm: number;
  summary: string;
  history: string;
  costumes: string;
  instruments: string[];
  performanceStyle: string;
  culturalImportance: string;
  interestingFacts: string[];
  imageKey: string;
  videoUrl: string;
  featured: boolean;
  popular: boolean;
}

export interface LearningLesson {
  id: string;
  danceId: string;
  danceName: string;
  level: DifficultyLevel;
  title: string;
  description: string;
  durationMinutes: number;
  videoUrl: string;
  steps: DanceStep[];
}

export interface GalleryItem {
  id: string;
  title: string;
  category: GalleryCategory;
  caption: string;
  description: string;
  danceId: string;
  mediaType: 'image' | 'video';
  imageKey: string;
  videoUrl: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  danceId: string;
  difficulty: DifficultyLevel;
}

export interface QuizResultEntry {
  id: string;
  score: number;
  total: number;
  percentage: number;
  categoryLabel: string;
  createdAt: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  bio: string;
  isGuest: boolean;
  achievements: string[];
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  icon: string;
}
