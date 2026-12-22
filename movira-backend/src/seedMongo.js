const {
  DanceCategory,
  FolkDance,
  LearningMaterial,
  GalleryItem,
  QuizQuestion,
} = require('./models');
const {
  SEED_CATEGORIES,
  SEED_DANCES,
  SEED_LESSONS,
  SEED_GALLERY,
  SEED_QUIZ_QUESTIONS,
} = require('./data/seedData');

async function seedMongoIfNeeded() {
  const count = await FolkDance.countDocuments();
  if (count > 0) return;

  await DanceCategory.insertMany(SEED_CATEGORIES);
  await FolkDance.insertMany(SEED_DANCES);
  await LearningMaterial.insertMany(SEED_LESSONS);
  await GalleryItem.insertMany(SEED_GALLERY);
  await QuizQuestion.insertMany(SEED_QUIZ_QUESTIONS);
  console.log('[Movira API] Seeded MongoDB collections');
}

module.exports = { seedMongoIfNeeded };
