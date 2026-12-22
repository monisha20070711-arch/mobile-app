const express = require('express');
const { getDbMode } = require('../config/db');
const { Favourite } = require('../models');
const { memoryStore } = require('../store/memoryStore');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', optionalAuth, async (req, res) => {
  try {
    const userId = req.user.sub;
    const items =
      getDbMode() === 'mongodb'
        ? await Favourite.find({ userId }).lean()
        : memoryStore.favourites.filter((f) => f.userId === userId);
    return res.json({ data: items, source: getDbMode() });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load favourites.', details: err.message });
  }
});

router.post('/toggle', optionalAuth, async (req, res) => {
  try {
    const userId = req.user.sub;
    const { itemId, itemType } = req.body || {};
    if (!itemId || !['dance', 'lesson', 'gallery'].includes(itemType)) {
      return res.status(400).json({ error: 'Valid itemId and itemType (dance|lesson|gallery) are required.' });
    }

    if (getDbMode() === 'mongodb') {
      const existing = await Favourite.findOne({ userId, itemId, itemType });
      if (existing) {
        await Favourite.deleteOne({ _id: existing._id });
        return res.json({ saved: false, itemId, itemType });
      }
      await Favourite.create({ userId, itemId, itemType });
      return res.json({ saved: true, itemId, itemType });
    }

    const idx = memoryStore.favourites.findIndex(
      (f) => f.userId === userId && f.itemId === itemId && f.itemType === itemType
    );
    if (idx >= 0) {
      memoryStore.favourites.splice(idx, 1);
      return res.json({ saved: false, itemId, itemType });
    }
    memoryStore.favourites.push({
      userId,
      itemId,
      itemType,
      createdAt: new Date().toISOString(),
    });
    return res.json({ saved: true, itemId, itemType });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update favourites.', details: err.message });
  }
});

module.exports = router;
