const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    bio: { type: String, default: 'Exploring folk traditions through rhythm.' },
    language: { type: String, default: 'en' },
    preferredTheme: { type: String, enum: ['light', 'dark'], default: 'light' },
    notificationsEnabled: { type: Boolean, default: true },
    achievements: { type: [String], default: ['first-step'] },
  },
  { timestamps: true }
);

const DanceCategorySchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  regionType: { type: String, enum: ['India', 'International'], required: true },
  subtitle: { type: String, required: true },
  accentColor: { type: String, required: true },
});

const FolkDanceSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  origin: { type: String, required: true },
  state: { type: String, default: '' },
  country: { type: String, required: true },
  regionType: { type: String, enum: ['India', 'International'], required: true },
  categoryId: { type: String, required: true },
  categoryName: { type: String, required: true },
  difficulty: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], required: true },
  durationMinutes: { type: Number, required: true },
  bpm: { type: Number, required: true },
  summary: { type: String, required: true },
  history: { type: String, required: true },
  costumes: { type: String, required: true },
  instruments: { type: [String], default: [] },
  performanceStyle: { type: String, required: true },
  culturalImportance: { type: String, required: true },
  interestingFacts: { type: [String], default: [] },
  imageKey: { type: String, required: true },
  videoUrl: { type: String, required: true },
  featured: { type: Boolean, default: false },
  popular: { type: Boolean, default: false },
});

const LearningMaterialSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  danceId: { type: String, required: true },
  danceName: { type: String, required: true },
  level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  durationMinutes: { type: Number, required: true },
  videoUrl: { type: String, required: true },
  steps: [
    {
      id: String,
      stepNumber: Number,
      title: String,
      instruction: String,
      rhythmCue: String,
      durationSeconds: Number,
      tip: String,
    },
  ],
});

const GalleryItemSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  category: { type: String, enum: ['Performances', 'Costumes', 'Instruments', 'Videos'], required: true },
  caption: { type: String, required: true },
  description: { type: String, required: true },
  danceId: { type: String, required: true },
  mediaType: { type: String, enum: ['image', 'video'], default: 'image' },
  imageKey: { type: String, required: true },
  videoUrl: { type: String, default: '' },
});

const FavouriteSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    itemId: { type: String, required: true },
    itemType: { type: String, enum: ['dance', 'lesson', 'gallery'], required: true },
  },
  { timestamps: true }
);

const LearningProgressSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    lessonId: { type: String, required: true },
    danceId: { type: String, required: true },
    completedStepIds: { type: [String], default: [] },
    completed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const QuizQuestionSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  question: { type: String, required: true },
  options: { type: [String], required: true },
  correctIndex: { type: Number, required: true },
  explanation: { type: String, required: true },
  danceId: { type: String, required: true },
  difficulty: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },
});

const QuizResultSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    score: { type: Number, required: true },
    total: { type: Number, required: true },
    percentage: { type: Number, required: true },
    categoryLabel: { type: String, default: 'Folk Dance Mastery' },
  },
  { timestamps: true }
);

const YouTubeVideoCacheSchema = new mongoose.Schema(
  {
    danceId: { type: String, required: true, unique: true, index: true },
    danceName: { type: String, required: true },
    videos: { type: [mongoose.Schema.Types.Mixed], default: [] },
    source: { type: String, default: 'youtube-live-search' },
    fetchedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = {
  User: mongoose.models.User || mongoose.model('User', UserSchema),
  DanceCategory: mongoose.models.DanceCategory || mongoose.model('DanceCategory', DanceCategorySchema),
  FolkDance: mongoose.models.FolkDance || mongoose.model('FolkDance', FolkDanceSchema),
  LearningMaterial:
    mongoose.models.LearningMaterial || mongoose.model('LearningMaterial', LearningMaterialSchema),
  GalleryItem: mongoose.models.GalleryItem || mongoose.model('GalleryItem', GalleryItemSchema),
  Favourite: mongoose.models.Favourite || mongoose.model('Favourite', FavouriteSchema),
  LearningProgress:
    mongoose.models.LearningProgress || mongoose.model('LearningProgress', LearningProgressSchema),
  QuizQuestion: mongoose.models.QuizQuestion || mongoose.model('QuizQuestion', QuizQuestionSchema),
  QuizResult: mongoose.models.QuizResult || mongoose.model('QuizResult', QuizResultSchema),
  YouTubeVideoCache:
    mongoose.models.YouTubeVideoCache || mongoose.model('YouTubeVideoCache', YouTubeVideoCacheSchema),
};
