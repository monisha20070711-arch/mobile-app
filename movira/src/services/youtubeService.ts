import AsyncStorage from '@react-native-async-storage/async-storage';
import { FolkDance, YouTubeVideo } from '../types/dance';

const YOUTUBE_CACHE_STORAGE_KEY = '@movira/youtube_video_cache_v2';
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const VALID_VIDEO_ID_RE = /^[a-zA-Z0-9_-]{11}$/;
const APP_EMBED_ORIGIN = 'https://com.movira.folkdance';

export interface CachedDanceVideos {
  danceId: string;
  danceName: string;
  videos: YouTubeVideo[];
  source: 'youtube-data-api' | 'youtube-live-search';
  fetchedAt: number;
}

export type YouTubeCacheMap = Record<string, CachedDanceVideos>;

const CATEGORY_PLANS: {
  category: YouTubeVideo['category'];
  suffix: string;
}[] = [
  { category: 'Beginner Tutorial', suffix: 'folk dance beginner tutorial' },
  { category: 'Step-by-Step', suffix: 'folk dance step by step lesson' },
  { category: 'Performance', suffix: 'traditional folk dance performance' },
  { category: 'Advanced', suffix: 'folk dance choreography advanced' },
];

function parseIsoDuration(iso?: string): string {
  if (!iso) return '';
  const match = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(iso);
  if (!match) return '';
  const h = Number(match[1] || 0);
  const m = Number(match[2] || 0);
  const s = Number(match[3] || 0);
  const secStr = String(s).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${secStr}` : `${m}:${secStr}`;
}

function durationToSeconds(text?: string): number {
  if (!text) return 0;
  const parts = text.split(':').map(Number);
  if (parts.some(Number.isNaN)) return 0;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parts[0] || 0;
}

function buildDanceQuery(dance: FolkDance, suffix: string): string {
  const location = [dance.state, dance.country].filter(Boolean).join(' ');
  return `${dance.name} ${location} ${suffix}`.replace(/\s+/g, ' ').trim();
}

function classifyVideoCategory(
  title: string,
  defaultCategory: YouTubeVideo['category']
): YouTubeVideo['category'] {
  const lower = String(title || '').toLowerCase();
  if (/(advanced|choreography|pro |expert|masterclass)/.test(lower)) return 'Advanced';
  if (/(step by step|steps|lesson|how to|learn|breakdown)/.test(lower)) {
    return 'Step-by-Step';
  }
  if (/(beginner|easy|basic|for kids|simple)/.test(lower)) {
    return 'Beginner Tutorial';
  }
  if (/(performance|stage|festival|live|cultural|traditional)/.test(lower)) {
    return 'Performance';
  }
  return defaultCategory;
}

function scoreCandidateRelevance(
  candidate: { title: string; channelName: string; seconds: number },
  dance: FolkDance
): number {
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

function buildVideoRecord(params: {
  videoId: string;
  title: string;
  channelName: string;
  thumbnailUrl?: string;
  durationText?: string;
  category: YouTubeVideo['category'];
  dance: FolkDance;
  source: YouTubeVideo['source'];
}): YouTubeVideo {
  return {
    videoId: params.videoId,
    title: params.title.trim() || `${params.dance.name} ${params.category}`,
    channelName: params.channelName.trim() || 'YouTube',
    thumbnailUrl:
      params.thumbnailUrl ||
      `https://i.ytimg.com/vi/${params.videoId}/hqdefault.jpg`,
    watchUrl: `https://www.youtube.com/watch?v=${params.videoId}`,
    embedUrl: `https://www.youtube-nocookie.com/embed/${params.videoId}?autoplay=1&playsinline=1&rel=0&modestbranding=1&enablejsapi=1&origin=${encodeURIComponent(APP_EMBED_ORIGIN)}`,
    durationText: params.durationText || '',
    category: params.category,
    danceId: params.dance.id,
    danceName: params.dance.name,
    source: params.source,
  };
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeoutMs = 15000
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function searchViaYouTubeDataApi(
  dance: FolkDance,
  apiKey: string
): Promise<YouTubeVideo[]> {
  const categoryResults = await Promise.all(
    CATEGORY_PLANS.map(async (plan) => {
      try {
        const q = encodeURIComponent(buildDanceQuery(dance, plan.suffix));
        const searchUrl =
          `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video` +
          `&videoEmbeddable=true&safeSearch=strict&maxResults=5&q=${q}&key=${encodeURIComponent(apiKey)}`;

        const searchRes = await fetchWithTimeout(searchUrl, {}, 10000);
        if (!searchRes.ok) return [];
        const searchJson = await searchRes.json();
        const candidates = (searchJson.items || []).filter(
          (item: any) => item?.id?.videoId && VALID_VIDEO_ID_RE.test(item.id.videoId)
        );
        if (candidates.length === 0) return [];

        const ids = candidates.map((c: any) => c.id.videoId).join(',');
        const detailMap = new Map<string, any>();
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
          // Proceed with snippets
        }

        const list: YouTubeVideo[] = [];
        for (const item of candidates) {
          const videoId = item.id.videoId as string;
          const meta = detailMap.get(videoId);
          if (meta?.status?.embeddable === false) continue;
          if (meta?.status?.privacyStatus && meta.status.privacyStatus !== 'public') continue;

          const thumbs = item.snippet?.thumbnails || {};
          const thumbnailUrl =
            thumbs.high?.url || thumbs.medium?.url || thumbs.default?.url || '';

          list.push(
            buildVideoRecord({
              videoId,
              title: item.snippet?.title || '',
              channelName: item.snippet?.channelTitle || 'YouTube',
              thumbnailUrl,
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

  const seenIds = new Set<string>();
  const deduped: YouTubeVideo[] = [];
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

async function verifyVideoPlayableAndEmbeddable(videoId: string): Promise<boolean> {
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
      { headers: { 'Accept-Language': 'en-US,en;q=0.9' } },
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

async function scrapeYouTubeQuery(
  dance: FolkDance,
  suffix: string,
  defaultCategory: YouTubeVideo['category']
) {
  try {
    const query = buildDanceQuery(dance, suffix);
    const res = await fetchWithTimeout(
      'https://www.youtube.com/youtubei/v1/search?prettyPrint=false',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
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

    const rawVideos: {
      videoId: string;
      title: string;
      channelName: string;
      durationText: string;
      seconds: number;
      category: YouTubeVideo['category'];
      relevance: number;
    }[] = [];

    for (const sec of sections) {
      for (const entry of sec?.itemSectionRenderer?.contents || []) {
        const vr = entry?.videoRenderer;
        if (!vr?.videoId || !VALID_VIDEO_ID_RE.test(vr.videoId)) continue;
        const durationText = vr.lengthText?.simpleText || '';
        const title =
          vr.title?.runs?.map((r: { text: string }) => r.text).join('') || '';
        const channelName = vr.ownerText?.runs?.[0]?.text || 'YouTube';
        const seconds = durationToSeconds(durationText);
        rawVideos.push({
          videoId: vr.videoId,
          title,
          channelName,
          durationText,
          seconds,
          category: classifyVideoCategory(title, defaultCategory),
          relevance: scoreCandidateRelevance({ title, channelName, seconds }, dance),
        });
      }
    }

    rawVideos.sort((a, b) => b.relevance - a.relevance);
    return rawVideos;
  } catch {
    return [];
  }
}

async function searchViaLiveYouTube(dance: FolkDance): Promise<YouTubeVideo[]> {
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
  const seenIds = new Set<string>();
  const unique = [];
  for (const c of combined) {
    if (!seenIds.has(c.videoId)) {
      seenIds.add(c.videoId);
      unique.push(c);
    }
  }

  const buckets: Record<YouTubeVideo['category'], typeof unique> = {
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

  const checks = await Promise.all(
    prioritized.slice(0, 12).map(async (c) => ({
      candidate: c,
      ok: await verifyVideoPlayableAndEmbeddable(c.videoId),
    }))
  );

  const result: YouTubeVideo[] = [];
  for (const { candidate, ok } of checks) {
    if (!ok) continue;
    result.push(
      buildVideoRecord({
        videoId: candidate.videoId,
        title: candidate.title,
        channelName: candidate.channelName,
        durationText: candidate.durationText,
        category: candidate.category,
        dance,
        source: 'youtube-live-search',
      })
    );
    if (result.length >= 8) break;
  }

  return result;
}

export async function loadYouTubeCache(): Promise<YouTubeCacheMap> {
  try {
    const raw = await AsyncStorage.getItem(YOUTUBE_CACHE_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as YouTubeCacheMap;
  } catch {
    return {};
  }
}

export async function saveYouTubeCache(cache: YouTubeCacheMap): Promise<void> {
  try {
    await AsyncStorage.setItem(YOUTUBE_CACHE_STORAGE_KEY, JSON.stringify(cache));
  } catch {
    // Ignore storage write failures
  }
}

export function isCacheEntryFresh(entry?: CachedDanceVideos): boolean {
  if (!entry || !entry.videos || entry.videos.length === 0) return false;
  return Date.now() - entry.fetchedAt < CACHE_TTL_MS;
}

export const youtubeService = {
  async fetchVideosForDance(
    dance: FolkDance,
    options: {
      apiBaseUrl: string;
      youtubeApiKey?: string;
      forceRefresh?: boolean;
      currentCache?: YouTubeCacheMap;
    }
  ): Promise<CachedDanceVideos> {
    const existing = options.currentCache?.[dance.id];
    if (!options.forceRefresh && isCacheEntryFresh(existing)) {
      return existing!;
    }

    const effectiveKey = (
      options.youtubeApiKey ||
      process.env.EXPO_PUBLIC_YOUTUBE_API_KEY ||
      ''
    ).trim();

    // 1. Try MOVIRA Express Backend
    try {
      const params = new URLSearchParams({
        name: dance.name,
        state: dance.state || '',
        country: dance.country || '',
        origin: dance.origin || '',
      });
      if (options.forceRefresh) params.set('refresh', '1');

      const res = await fetchWithTimeout(
        `${options.apiBaseUrl}/youtube/dance/${encodeURIComponent(dance.id)}?${params.toString()}`,
        {
          headers: effectiveKey ? { 'x-youtube-api-key': effectiveKey } : undefined,
        },
        6000
      );

      if (res.ok) {
        const json = await res.json();
        if (Array.isArray(json.data) && json.data.length > 0) {
          return {
            danceId: dance.id,
            danceName: dance.name,
            videos: json.data,
            source:
              json.source === 'youtube-data-api'
                ? 'youtube-data-api'
                : 'youtube-live-search',
            fetchedAt: Date.now(),
          };
        }
      }
    } catch {
      // Fall back seamlessly to direct YouTube fetching
    }

    // 2. Direct YouTube Data API v3 when key is configured
    let videos: YouTubeVideo[] = [];
    let source: YouTubeVideo['source'] = 'youtube-live-search';

    if (effectiveKey) {
      try {
        videos = await searchViaYouTubeDataApi(dance, effectiveKey);
        source = 'youtube-data-api';
      } catch {
        videos = [];
      }
    }

    // 3. Direct live YouTube search + playability verification
    if (videos.length === 0) {
      videos = await searchViaLiveYouTube(dance);
      source = 'youtube-live-search';
    }

    if (videos.length === 0 && existing?.videos?.length) {
      return existing;
    }

    if (videos.length === 0) {
      throw new Error(
        `Unable to load YouTube videos for ${dance.name}. Check your internet connection and tap Retry.`
      );
    }

    return {
      danceId: dance.id,
      danceName: dance.name,
      videos,
      source,
      fetchedAt: Date.now(),
    };
  },
};
