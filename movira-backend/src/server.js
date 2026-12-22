require('dotenv').config();
const { connectDatabase } = require('./config/db');
const { seedMongoIfNeeded } = require('./seedMongo');
const { createApp } = require('./app');

const PORT = Number(process.env.PORT || 5000);

async function start() {
  const connected = await connectDatabase(process.env.MONGODB_URI);
  if (connected) {
    await seedMongoIfNeeded();
  }

  const app = createApp();
  app.listen(PORT, () => {
    console.log(`[Movira API] Listening on http://localhost:${PORT}`);
  });
}

start();
