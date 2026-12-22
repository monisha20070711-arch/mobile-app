const express = require('express');
const cors = require('cors');
const { getDbMode } = require('./config/db');

const authRoutes = require('./routes/auth');
const dancesRoutes = require('./routes/dances');
const lessonsRoutes = require('./routes/lessons');
const galleryRoutes = require('./routes/gallery');
const favouritesRoutes = require('./routes/favourites');
const quizRoutes = require('./routes/quiz');
const youtubeRoutes = require('./routes/youtube');

function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      app: 'MOVIRA API',
      dbMode: getDbMode(),
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/dances', dancesRoutes);
  app.use('/api/lessons', lessonsRoutes);
  app.use('/api/gallery', galleryRoutes);
  app.use('/api/favourites', favouritesRoutes);
  app.use('/api/quiz', quizRoutes);
  app.use('/api/youtube', youtubeRoutes);

  app.use((req, res) => {
    res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
  });

  app.use((err, _req, res, _next) => {
    console.error('[Movira API Error]', err);
    res.status(500).json({ error: 'Internal server error.' });
  });

  return app;
}

module.exports = { createApp };
