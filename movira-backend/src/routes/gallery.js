const express = require('express');
const { getDbMode } = require('../config/db');
const { GalleryItem } = require('../models');
const { memoryStore } = require('../store/memoryStore');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { category, mediaType } = req.query;
    let items =
      getDbMode() === 'mongodb' ? await GalleryItem.find().lean() : [...memoryStore.gallery];

    if (category && category !== 'All') {
      items = items.filter((g) => g.category.toLowerCase() === String(category).toLowerCase());
    }
    if (mediaType) {
      items = items.filter((g) => g.mediaType === String(mediaType));
    }

    return res.json({ data: items, source: getDbMode() });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load gallery.', details: err.message });
  }
});

module.exports = router;
