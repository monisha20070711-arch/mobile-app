const express = require('express');
const { getDbMode } = require('../config/db');
const { QuizQuestion, QuizResult } = require('../models');
const { memoryStore } = require('../store/memoryStore');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/questions', async (_req, res) => {
  try {
    const questions =
      getDbMode() === 'mongodb'
        ? await QuizQuestion.find().lean()
        : memoryStore.quizQuestions;
    return res.json({ data: questions, source: getDbMode() });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load quiz questions.', details: err.message });
  }
});

router.get('/results', optionalAuth, async (req, res) => {
  try {
    const userId = req.user.sub;
    const results =
      getDbMode() === 'mongodb'
        ? await QuizResult.find({ userId }).sort({ createdAt: -1 }).lean()
        : memoryStore.quizResults.filter((r) => r.userId === userId).reverse();
    return res.json({ data: results, source: getDbMode() });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load quiz results.', details: err.message });
  }
});

router.post('/results', optionalAuth, async (req, res) => {
  try {
    const userId = req.user.sub;
    const { score, total, categoryLabel } = req.body || {};
    if (typeof score !== 'number' || typeof total !== 'number' || total <= 0 || score < 0) {
      return res.status(400).json({ error: 'Valid numeric score and positive total are required.' });
    }
    const percentage = Math.round((score / total) * 100);

    if (getDbMode() === 'mongodb') {
      const created = await QuizResult.create({
        userId,
        score,
        total,
        percentage,
        categoryLabel: categoryLabel || 'Folk Dance Mastery',
      });
      return res.status(201).json({ data: created, source: 'mongodb' });
    }

    const result = {
      id: `quiz-${Date.now()}`,
      userId,
      score,
      total,
      percentage,
      categoryLabel: categoryLabel || 'Folk Dance Mastery',
      createdAt: new Date().toISOString(),
    };
    memoryStore.quizResults.push(result);
    return res.status(201).json({ data: result, source: 'memory' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to save quiz result.', details: err.message });
  }
});

module.exports = router;
