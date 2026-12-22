const express = require('express');
const { getDbMode } = require('../config/db');
const { FolkDance } = require('../models');
const { memoryStore } = require('../store/memoryStore');
const { getVideosForDance, syncAllDancesVideos } = require('../services/youtubeService');

const router = express.Router();

/**
 * GET /api/youtube/dance/:danceId
 * Fetches (or serves cached) relevant YouTube tutorials & performances for any dance in DB.
 */
router.get('/dance/:danceId', async (req, res) => {
  try {
    const { danceId } = req.params;
    const forceRefresh = req.query.refresh === '1' || req.query.refresh === 'true';
    const apiKey = req.headers['x-youtube-api-key'] || req.query.apiKey || '';

    let dance =
      getDbMode() === 'mongodb'
        ? await FolkDance.findOne({ id: danceId }).lean()
        : memoryStore.dances.find((d) => d.id === danceId);

    if (!dance && req.query.name) {
      dance = {
        id: danceId,
        name: String(req.query.name),
        state: String(req.query.state || ''),
        country: String(req.query.country || ''),
        origin: String(req.query.origin || ''),
      };
    }

    if (!dance) {
      return res.status(404).json({ error: 'Folk dance not found.' });
    }

    const result = await getVideosForDance(dance, { apiKey, forceRefresh });
    return res.json({
      danceId: dance.id,
      danceName: dance.name,
      data: result.videos,
      count: result.videos.length,
      source: result.source,
      cached: result.cached,
      fetchedAt: result.fetchedAt,
    });
  } catch (err) {
    return res.status(500).json({
      error: 'Failed to fetch YouTube videos for this dance.',
      details: err.message,
    });
  }
});

/**
 * GET /api/youtube/search?name=...&country=...&state=...
 * Dynamically searches YouTube for any dance name (existing or newly added).
 */
router.get('/search', async (req, res) => {
  try {
    const name = String(req.query.name || req.query.q || '').trim();
    if (!name) {
      return res.status(400).json({ error: 'Query parameter "name" or "q" is required.' });
    }
    const dance = {
      id: `query-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      name,
      state: String(req.query.state || ''),
      country: String(req.query.country || ''),
      origin: String(req.query.origin || ''),
    };
    const apiKey = req.headers['x-youtube-api-key'] || req.query.apiKey || '';
    const forceRefresh = req.query.refresh === '1';

    const result = await getVideosForDance(dance, { apiKey, forceRefresh });
    return res.json({
      query: name,
      data: result.videos,
      count: result.videos.length,
      source: result.source,
      cached: result.cached,
    });
  } catch (err) {
    return res.status(500).json({
      error: 'YouTube search failed.',
      details: err.message,
    });
  }
});

/**
 * POST /api/youtube/sync-all
 * Scans every dance in the database and populates YouTube video cache for all dances.
 */
router.post('/sync-all', async (req, res) => {
  try {
    const apiKey = req.headers['x-youtube-api-key'] || req.body?.apiKey || '';
    const forceRefresh = Boolean(req.body?.forceRefresh);
    const summary = await syncAllDancesVideos({ apiKey, forceRefresh });
    return res.json({
      syncedDances: summary.length,
      summary,
    });
  } catch (err) {
    return res.status(500).json({
      error: 'Failed to sync YouTube videos across all dances.',
      details: err.message,
    });
  }
});

module.exports = router;
