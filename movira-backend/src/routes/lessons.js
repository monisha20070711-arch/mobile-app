const express = require('express');
const { getDbMode } = require('../config/db');
const { LearningMaterial, LearningProgress } = require('../models');
const { memoryStore } = require('../store/memoryStore');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { level, danceId } = req.query;
    let lessons =
      getDbMode() === 'mongodb'
        ? await LearningMaterial.find().lean()
        : [...memoryStore.lessons];

    if (level) {
      lessons = lessons.filter((l) => l.level.toLowerCase() === String(level).toLowerCase());
    }
    if (danceId) {
      lessons = lessons.filter((l) => l.danceId === String(danceId));
    }

    return res.json({ data: lessons, source: getDbMode() });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load lessons.', details: err.message });
  }
});

router.get('/progress', optionalAuth, async (req, res) => {
  try {
    const userId = req.user.sub;
    const progress =
      getDbMode() === 'mongodb'
        ? await LearningProgress.find({ userId }).lean()
        : memoryStore.progress.filter((p) => p.userId === userId);
    return res.json({ data: progress, source: getDbMode() });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load progress.', details: err.message });
  }
});

router.post('/progress', optionalAuth, async (req, res) => {
  try {
    const userId = req.user.sub;
    const { lessonId, danceId, completedStepIds, completed } = req.body || {};
    if (!lessonId || !danceId) {
      return res.status(400).json({ error: 'lessonId and danceId are required.' });
    }

    if (getDbMode() === 'mongodb') {
      const updated = await LearningProgress.findOneAndUpdate(
        { userId, lessonId },
        {
          userId,
          lessonId,
          danceId,
          completedStepIds: Array.isArray(completedStepIds) ? completedStepIds : [],
          completed: Boolean(completed),
        },
        { upsert: true, new: true }
      );
      return res.json({ data: updated, source: 'mongodb' });
    }

    const existing = memoryStore.progress.find(
      (p) => p.userId === userId && p.lessonId === lessonId
    );
    if (existing) {
      existing.completedStepIds = Array.isArray(completedStepIds) ? completedStepIds : [];
      existing.completed = Boolean(completed);
      existing.updatedAt = new Date().toISOString();
      return res.json({ data: existing, source: 'memory' });
    }

    const entry = {
      userId,
      lessonId,
      danceId,
      completedStepIds: Array.isArray(completedStepIds) ? completedStepIds : [],
      completed: Boolean(completed),
      updatedAt: new Date().toISOString(),
    };
    memoryStore.progress.push(entry);
    return res.status(201).json({ data: entry, source: 'memory' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to save progress.', details: err.message });
  }
});

module.exports = router;
