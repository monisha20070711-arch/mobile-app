const express = require('express');
const { getDbMode } = require('../config/db');
const { DanceCategory, FolkDance } = require('../models');
const { memoryStore } = require('../store/memoryStore');

const router = express.Router();

router.get('/categories', async (_req, res) => {
  try {
    const categories =
      getDbMode() === 'mongodb'
        ? await DanceCategory.find().lean()
        : memoryStore.categories;
    return res.json({ data: categories, source: getDbMode() });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load categories.', details: err.message });
  }
});

router.get('/daily', async (_req, res) => {
  try {
    const dances =
      getDbMode() === 'mongodb' ? await FolkDance.find().lean() : memoryStore.dances;
    const dayIndex = new Date().getDate() % Math.max(dances.length, 1);
    return res.json({ data: dances[dayIndex] || null, source: getDbMode() });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load daily recommendation.', details: err.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const { regionType, categoryId, state, country, difficulty, q } = req.query;
    let dances =
      getDbMode() === 'mongodb' ? await FolkDance.find().lean() : [...memoryStore.dances];

    if (regionType) {
      dances = dances.filter((d) => d.regionType.toLowerCase() === String(regionType).toLowerCase());
    }
    if (categoryId) {
      dances = dances.filter((d) => d.categoryId === String(categoryId));
    }
    if (state) {
      dances = dances.filter((d) => d.state.toLowerCase() === String(state).toLowerCase());
    }
    if (country) {
      dances = dances.filter((d) => d.country.toLowerCase().includes(String(country).toLowerCase()));
    }
    if (difficulty) {
      dances = dances.filter((d) => d.difficulty.toLowerCase() === String(difficulty).toLowerCase());
    }
    if (q) {
      const term = String(q).trim().toLowerCase();
      dances = dances.filter(
        (d) =>
          d.name.toLowerCase().includes(term) ||
          d.origin.toLowerCase().includes(term) ||
          d.country.toLowerCase().includes(term) ||
          d.state.toLowerCase().includes(term) ||
          d.summary.toLowerCase().includes(term) ||
          d.instruments.some((i) => i.toLowerCase().includes(term))
      );
    }

    return res.json({ data: dances, count: dances.length, source: getDbMode() });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load dances.', details: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const dance =
      getDbMode() === 'mongodb'
        ? await FolkDance.findOne({ id: req.params.id }).lean()
        : memoryStore.dances.find((d) => d.id === req.params.id);

    if (!dance) {
      return res.status(404).json({ error: 'Folk dance not found.' });
    }
    return res.json({ data: dance, source: getDbMode() });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load dance details.', details: err.message });
  }
});

module.exports = router;
