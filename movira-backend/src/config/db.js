const mongoose = require('mongoose');

let isMongoConnected = false;

/**
 * Connects to MongoDB when available.
 * If MongoDB is not running locally, falls back cleanly to the in-memory store
 * so development and API tests work out of the box.
 */
async function connectDatabase(uri) {
  const mongoUri = uri || process.env.MONGODB_URI;
  if (!mongoUri) {
    isMongoConnected = false;
    return false;
  }

  try {
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 2500 });
    isMongoConnected = true;
    console.log('[Movira API] Connected to MongoDB');
    return true;
  } catch (err) {
    isMongoConnected = false;
    console.warn('[Movira API] MongoDB unavailable, using in-memory dev store:', err.message);
    return false;
  }
}

function getDbMode() {
  return isMongoConnected ? 'mongodb' : 'memory';
}

module.exports = { connectDatabase, getDbMode };
