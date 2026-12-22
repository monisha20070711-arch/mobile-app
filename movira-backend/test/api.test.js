const test = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../src/app');

let server;
let baseUrl;
let authToken = '';

test.before(async () => {
  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('GET /api/health returns ok status', async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.status, 'ok');
  assert.equal(body.app, 'MOVIRA API');
});

test('POST /api/auth/register & login & profile update flow', async () => {
  const regRes = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Meera Nair',
      email: 'meera@movira.app',
      password: 'password123',
    }),
  });
  assert.equal(regRes.status, 201);
  const regBody = await regRes.json();
  assert.ok(regBody.token);
  assert.equal(regBody.user.name, 'Meera Nair');
  authToken = regBody.token;

  const profileRes = await fetch(`${baseUrl}/api/auth/profile`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${authToken}`,
    },
    body: JSON.stringify({ preferredTheme: 'dark', language: 'hi' }),
  });
  assert.equal(profileRes.status, 200);
  const profileBody = await profileRes.json();
  assert.equal(profileBody.user.preferredTheme, 'dark');
  assert.equal(profileBody.user.language, 'hi');
});

test('GET /api/dances filters by regionType, state, and search query', async () => {
  const allRes = await fetch(`${baseUrl}/api/dances`);
  const allBody = await allRes.json();
  assert.equal(allRes.status, 200);
  assert.ok(allBody.data.length >= 10);

  const indiaRes = await fetch(`${baseUrl}/api/dances?regionType=India&state=Gujarat`);
  const indiaBody = await indiaRes.json();
  assert.equal(indiaBody.data.length, 1);
  assert.equal(indiaBody.data[0].id, 'garba-gujarat');

  const searchRes = await fetch(`${baseUrl}/api/dances?q=bamboo`);
  const searchBody = await searchRes.json();
  assert.ok(searchBody.data.some((d) => d.id === 'tinikling-philippines'));
});

test('GET /api/lessons & POST /api/lessons/progress', async () => {
  const lessonsRes = await fetch(`${baseUrl}/api/lessons?level=Beginner`);
  const lessonsBody = await lessonsRes.json();
  assert.equal(lessonsRes.status, 200);
  assert.ok(lessonsBody.data.length >= 3);

  const progRes = await fetch(`${baseUrl}/api/lessons/progress`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${authToken}`,
    },
    body: JSON.stringify({
      lessonId: 'lesson-bhangra-basics',
      danceId: 'bhangra-punjab',
      completedStepIds: ['bhangra-step-1', 'bhangra-step-2', 'bhangra-step-3'],
      completed: true,
    }),
  });
  assert.ok(progRes.status === 200 || progRes.status === 201);
  const progBody = await progRes.json();
  assert.equal(progBody.data.completed, true);
});

test('GET /api/gallery, POST /api/favourites/toggle, and quiz endpoints', async () => {
  const galRes = await fetch(`${baseUrl}/api/gallery?category=Costumes`);
  const galBody = await galRes.json();
  assert.equal(galRes.status, 200);
  assert.ok(galBody.data.length >= 2);

  const favRes = await fetch(`${baseUrl}/api/favourites/toggle`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${authToken}`,
    },
    body: JSON.stringify({ itemId: 'garba-gujarat', itemType: 'dance' }),
  });
  const favBody = await favRes.json();
  assert.equal(favRes.status, 200);
  assert.equal(favBody.saved, true);

  const qRes = await fetch(`${baseUrl}/api/quiz/questions`);
  const qBody = await qRes.json();
  assert.equal(qRes.status, 200);
  assert.equal(qBody.data.length, 8);

  const scoreRes = await fetch(`${baseUrl}/api/quiz/results`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${authToken}`,
    },
    body: JSON.stringify({ score: 7, total: 8 }),
  });
  const scoreBody = await scoreRes.json();
  assert.equal(scoreRes.status, 201);
  assert.equal(scoreBody.data.percentage, 88);
});

test('POST /api/youtube/sync-all and GET /api/youtube/dance/:danceId fetch real YouTube videos for every dance', async () => {
  const syncRes = await fetch(`${baseUrl}/api/youtube/sync-all`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ forceRefresh: false }),
  });
  assert.equal(syncRes.status, 200);
  const syncBody = await syncRes.json();
  assert.ok(syncBody.syncedDances >= 10);
  for (const item of syncBody.summary) {
    assert.ok(item.count >= 2, `Expected >=2 videos for ${item.danceName}, got ${item.count}`);
  }

  // Subsequent request must return cached=true with valid YouTube structure
  const detailRes = await fetch(`${baseUrl}/api/youtube/dance/bhangra-punjab`);
  assert.equal(detailRes.status, 200);
  const detailBody = await detailRes.json();
  assert.equal(detailBody.cached, true);
  assert.ok(detailBody.data.length >= 2);
  const first = detailBody.data[0];
  assert.ok(first.videoId && first.title && first.channelName && first.thumbnailUrl);
  assert.ok(first.watchUrl.startsWith('https://www.youtube.com/watch?v='));

  // Specifically verify Lavani videos have valid IDs, origin-enabled embedUrl, and thumbnails
  const lavaniRes = await fetch(`${baseUrl}/api/youtube/dance/lavani-maharashtra`);
  assert.equal(lavaniRes.status, 200);
  const lavaniBody = await lavaniRes.json();
  assert.ok(lavaniBody.data.length >= 3);
  for (const v of lavaniBody.data) {
    assert.match(v.videoId, /^[a-zA-Z0-9_-]{11}$/);
    assert.ok(v.embedUrl.includes('origin=https%3A%2F%2Fcom.movira.folkdance'));
    assert.ok(v.title && v.channelName && v.thumbnailUrl);
  }
});
