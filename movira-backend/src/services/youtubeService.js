const { getDbMode } = require('../config/db');
const { FolkDance, YouTubeVideoCache } = require('../models');
const { memoryStore } = require('../store/memoryStore');

const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const VALID_VIDEO_ID_RE = /^[a-zA-Z0-9_-]{11}$/;
const APP_EMBED_ORIGIN = 'https://com.movira.folkdance';

const CATEGORY_PLANS = [
  { category: 'Beginner Tutorial', suffix: 'folk dance beginner tutorial' },
  { category: 'Step-by-Step', suffix: 'folk dance step by step lesson' },
  { category: 'Performance', suffix: 'traditional folk dance performance' },
  { category: 'Advanced', suffix: 'folk dance choreography advanced' },
];

function parseIsoDuration(iso) {
  if (!iso) return '';
  const match = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(iso);
  if (!match) return '';
  const h = Number(match[1] || 0);
  const m = Number(match[2] || 0);
  const s = Number(match[3] || 0);
  const secStr = String(s).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${secStr}` : `${m}:${secStr}`;
}

function durationToSeconds(text) {
  if (!text) return 0;
  const parts = String(text)
    .split(':')
    .map((n) => Number(n));
  if (parts.some(Number.isNaN)) return 0;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parts[0] || 0;
}

function buildDanceQuery(dance, suffix) {
  const location = [dance.state, dance.country].filter(Boolean).join(' ');
  return `${dance.name} ${location} ${suffix}`.replace(/\s+/g, ' ').trim();
}

function classifyVideoCategory(title, defaultCategory) {
  const lower = String(title || '').toLowerCase();
  if (/(advanced|choreography|pro |expert|masterclass)/.test(lower)) return 'Advanced';
  if (/(step by step|steps|lesson|how to|learn|breakdown)/.test(lower)) return 'Step-by-Step';
  if (/(beginner|easy|basic|for kids|simple)/.test(lower)) return 'Beginner Tutorial';
  if (/(performance|stage|festival|live|cultural|traditional)/.test(lower)) return 'Performance';
  return defaultCategory;
}

function scoreCandidateRelevance(candidate, dance) {
  const lower = `${candidate.title} ${candidate.channelName}`.toLowerCase();
  const danceName = String(dance.name || '').toLowerCase();
  let score = 0;
  if (lower.includes(danceName)) score += 4;
  if (/(tutorial|step|learn|lesson|beginner|basic|choreography|how to)/.test(lower)) score += 3;
  if (/(folk|traditional|cultural|dance|performance)/.test(lower)) score += 2;
  if (candidate.seconds >= 45) score += 2;
  if (candidate.seconds > 0 && candidate.seconds < 35) score -= 4;
  if (/(#shorts|lyrical|full audio|status video|whatsapp status)/.test(lower)) score -= 5;
  return score;
}

function toVideoRecord({
  videoId,
  title,
  channelName,
  thumbnailUrl,
  durationText,
  category,
  dance,
  source,
}) {
  return {
    videoId,
    title: String(title || `${dance.name} ${category}`).trim(),
    channelName: String(channelName || 'YouTube').trim(),
    thumbnailUrl:
      thumbnailUrl || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
    watchUrl: `https://www.youtube.com/watch?v=${videoId}`,
    embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&playsinline=1&rel=0&modestbranding=1&enablejsapi=1&origin=${encodeURIComponent(APP_EMBED_ORIGIN)}`,
    durationText: durationText || '',
    category,
    danceId: dance.id,
    danceName: dance.name,
    source,
  };
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Primary method: Official YouTube Data API v3 search + video embeddability check.
 */
async function searchViaYouTubeDataApi(dance, apiKey) {
  const categoryResults = await Promise.all(
    CATEGORY_PLANS.map(async (plan) => {
      try {
        const q = encodeURIComponent(buildDanceQuery(dance, plan.suffix));
        const searchUrl =
          `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video` +
          `&videoEmbeddable=true&safeSearch=strict&maxResults=5&q=${q}&key=${encodeURIComponent(apiKey)}`;

        const searchRes = await fetchWithTimeout(searchUrl, {}, 10000);
        if (!searchRes.ok) {
          throw new Error(`YouTube Data API error (${searchRes.status})`);
        }
        const searchJson = await searchRes.json();
        const candidates = (searchJson.items || []).filter(
          (item) => item?.id?.videoId && VALID_VIDEO_ID_RE.test(item.id.videoId)
        );
        if (candidates.length === 0) return [];

        const ids = candidates.map((c) => c.id.videoId).join(',');
        const detailMap = new Map();
        try {
          const detailUrl =
            `https://www.googleapis.com/youtube/v3/videos?part=contentDetails,status` +
            `&id=${encodeURIComponent(ids)}&key=${encodeURIComponent(apiKey)}`;
          const detailRes = await fetchWithTimeout(detailUrl, {}, 8000);
          if (detailRes.ok) {
            const detailJson = await detailRes.json();
            for (const v of detailJson.items || []) {
              detailMap.set(v.id, v);
            }
          }
        } catch {
          // Proceed with search snippets
        }

        const list = [];
        for (const item of candidates) {
          const videoId = item.id.videoId;
          const meta = detailMap.get(videoId);
          if (meta?.status?.embeddable === false) continue;
          if (meta?.status?.privacyStatus && meta.status.privacyStatus !== 'public') continue;

          const thumbs = item.snippet?.thumbnails || {};
          const thumbUrl =
            thumbs.high?.url || thumbs.medium?.url || thumbs.default?.url || '';

          list.push(
            toVideoRecord({
              videoId,
              title: item.snippet?.title,
              channelName: item.snippet?.channelTitle,
              thumbnailUrl: thumbUrl,
              durationText: parseIsoDuration(meta?.contentDetails?.duration),
              category: plan.category,
              dance,
              source: 'youtube-data-api',
            })
          );
          if (list.length >= 2) break;
        }
        return list;
      } catch {
        return [];
      }
    })
  );

  const seenIds = new Set();
  const deduped = [];
  for (const list of categoryResults) {
    for (const v of list) {
      if (!seenIds.has(v.videoId)) {
        seenIds.add(v.videoId);
        deduped.push(v);
      }
    }
  }
  return deduped;
}

/**
 * Verifies BOTH public availability (via oEmbed) and whether embedding is allowed
 * (checking playableInEmbed on the watch page when available).
 */
async function verifyVideoPlayableAndEmbeddable(videoId) {
  if (!VALID_VIDEO_ID_RE.test(videoId)) return false;

  try {
    const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(
      `https://www.youtube.com/watch?v=${videoId}`
    )}&format=json`;
    const oembedRes = await fetchWithTimeout(oembedUrl, {}, 5000);
    if (!oembedRes.ok) return false;
  } catch {
    return false;
  }

  try {
    const watchRes = await fetchWithTimeout(
      `https://www.youtube.com/watch?v=${videoId}`,
      {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
          'Accept-Language': 'en-US,en;q=0.9',
        },
      },
      6000
    );
    if (watchRes.ok) {
      const html = await watchRes.text();
      if (html.includes('"playableInEmbed":false')) return false;
      if (
        html.includes('"playabilityStatus":{"status":"ERROR"') ||
        html.includes('"playabilityStatus":{"status":"UNPLAYABLE"') ||
        html.includes('"playabilityStatus":{"status":"LOGIN_REQUIRED"')
      ) {
        return false;
      }
    }
  } catch {
    // oEmbed already confirmed video exists publicly
  }

  return true;
}

async function scrapeYouTubeQuery(dance, suffix, defaultCategory) {
  try {
    const query = buildDanceQuery(dance, suffix);
    const res = await fetchWithTimeout(
      'https://www.youtube.com/youtubei/v1/search?prettyPrint=false',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
          'Accept-Language': 'en-US,en;q=0.9',
        },
        body: JSON.stringify({
          context: {
            client: {
              clientName: 'WEB',
              clientVersion: '2.20240415.01.00',
              hl: 'en',
              gl: 'US',
            },
          },
          query,
        }),
      },
      12000
    );
    if (!res.ok) return [];

    const data = await res.json();
    const sections =
      data?.contents?.twoColumnSearchResultsRenderer?.primaryContents
        ?.sectionListRenderer?.contents || [];

    const rawVideos = [];
    for (const sec of sections) {
      for (const entry of sec?.itemSectionRenderer?.contents || []) {
        const vr = entry?.videoRenderer;
        if (!vr?.videoId || !VALID_VIDEO_ID_RE.test(vr.videoId)) continue;
        const durationText = vr.lengthText?.simpleText || '';
        const title = vr.title?.runs?.map((r) => r.text).join('') || '';
        const channelName = vr.ownerText?.runs?.[0]?.text || 'YouTube';
        const candidate = {
          videoId: vr.videoId,
          title,
          channelName,
          thumbnailUrl: `https://i.ytimg.com/vi/${vr.videoId}/hqdefault.jpg`,
          durationText,
          seconds: durationToSeconds(durationText),
          category: classifyVideoCategory(title, defaultCategory),
        };
        candidate.relevance = scoreCandidateRelevance(candidate, dance);
        rawVideos.push(candidate);
      }
    }

    rawVideos.sort((a, b) => b.relevance - a.relevance);
    return rawVideos;
  } catch {
    return [];
  }
}

/**
 * Dynamic YouTube search fallback when YOUTUBE_API_KEY is not configured.
 * Queries live YouTube tutorials + performances per dance and verifies embeddability.
 */
async function searchViaLiveYouTube(dance) {
  const [tutorialCandidates, perfCandidates] = await Promise.all([
    scrapeYouTubeQuery(
      dance,
      'folk dance beginner step by step tutorial',
      'Beginner Tutorial'
    ),
    scrapeYouTubeQuery(
      dance,
      'traditional folk dance performance choreography',
      'Performance'
    ),
  ]);

  const combined = [...tutorialCandidates, ...perfCandidates];
  const seenIds = new Set();
  const unique = [];
  for (const c of combined) {
    if (!seenIds.has(c.videoId)) {
      seenIds.add(c.videoId);
      unique.push(c);
    }
  }

  const buckets = {
    'Beginner Tutorial': [],
    'Step-by-Step': [],
    Performance: [],
    Advanced: [],
  };
  for (const c of unique) {
    if (buckets[c.category].length < 3) {
      buckets[c.category].push(c);
    }
  }

  const prioritized = [
    ...buckets['Beginner Tutorial'],
    ...buckets['Step-by-Step'],
    ...buckets.Performance,
    ...buckets.Advanced,
  ];
  for (const c of unique) {
    if (prioritized.length >= 12) break;
    if (!prioritized.some((p) => p.videoId === c.videoId)) {
      prioritized.push(c);
    }
  }

  const verifiedChecks = await Promise.all(
    prioritized.slice(0, 12).map(async (c) => ({
      candidate: c,
      ok: await verifyVideoPlayableAndEmbeddable(c.videoId),
    }))
  );

  const result = [];
  for (const { candidate, ok } of verifiedChecks) {
    if (!ok) continue;
    result.push(
      toVideoRecord({
        ...candidate,
        dance,
        source: 'youtube-live-search',
      })
    );
    if (result.length >= 8) break;
  }

  return result;
}

async function readCachedVideos(danceId) {
  const now = Date.now();
  if (getDbMode() === 'mongodb') {
    const doc = await YouTubeVideoCache.findOne({ danceId }).lean();
    if (doc && doc.videos?.length && now - new Date(doc.fetchedAt).getTime() < CACHE_TTL_MS) {
      return {
        videos: doc.videos,
        source: doc.source || 'cache',
        cached: true,
        fetchedAt: doc.fetchedAt,
      };
    }
    return null;
  }

  const mem = memoryStore.youtubeCache.get(danceId);
  if (mem && mem.videos?.length && now - mem.fetchedAtMs < CACHE_TTL_MS) {
    return {
      videos: mem.videos,
      source: mem.source,
      cached: true,
      fetchedAt: new Date(mem.fetchedAtMs).toISOString(),
    };
  }
  return null;
}

async function writeCachedVideos(dance, videos, source) {
  const fetchedAt = new Date();
  if (getDbMode() === 'mongodb') {
    await YouTubeVideoCache.findOneAndUpdate(
      { danceId: dance.id },
      {
        danceId: dance.id,
        danceName: dance.name,
        videos,
        source,
        fetchedAt,
      },
      { upsert: true, new: true }
    );
    return;
  }

  memoryStore.youtubeCache.set(dance.id, {
    danceId: dance.id,
    danceName: dance.name,
    videos,
    source,
    fetchedAtMs: fetchedAt.getTime(),
  });
}

async function getVideosForDance(dance, { apiKey, forceRefresh = false } = {}) {
  if (!forceRefresh) {
    const cached = await readCachedVideos(dance.id);
    if (cached) return cached;
  }

  const effectiveKey = (apiKey || process.env.YOUTUBE_API_KEY || '').trim();
  let videos = [];
  let source = 'youtube-live-search';

  if (effectiveKey) {
    try {
      videos = await searchViaYouTubeDataApi(dance, effectiveKey);
      source = 'youtube-data-api';
    } catch (err) {
      console.warn(
        `[Movira YouTube] Data API failed for ${dance.name}, falling back to live YouTube search:`,
        err.message
      );
    }
  }

  if (videos.length === 0) {
    videos = await searchViaLiveYouTube(dance);
    source = 'youtube-live-search';
  }

  if (videos.length > 0) {
    await writeCachedVideos(dance, videos, source);
  }

  return {
    videos,
    source,
    cached: false,
    fetchedAt: new Date().toISOString(),
  };
}

async function syncAllDancesVideos({ apiKey, forceRefresh = false } = {}) {
  const dances =
    getDbMode() === 'mongodb' ? await FolkDance.find().lean() : memoryStore.dances;

  const summary = [];
  for (const dance of dances) {
    const result = await getVideosForDance(dance, { apiKey, forceRefresh });
    summary.push({
      danceId: dance.id,
      danceName: dance.name,
      count: result.videos.length,
      source: result.source,
      cached: result.cached,
    });
  }
  return summary;
}

module.exports = {
  getVideosForDance,
  syncAllDancesVideos,
  searchViaYouTubeDataApi,
  searchViaLiveYouTube,
};
