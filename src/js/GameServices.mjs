const RAWG_BASE = "https://api.rawg.io/api";
const YOUTUBE_BASE = "https://www.googleapis.com/youtube/v3";
const TRAILER_CACHE_KEY = "gameradar:trailer-cache";

const RAWG_KEY = import.meta.env.VITE_RAWG_KEY;
const YOUTUBE_KEY = import.meta.env.VITE_YOUTUBE_KEY;

export class ApiError extends Error {
  constructor(message, { source, status, url, body } = {}, options) {
    super(message, options);
    this.name = "ApiError";
    this.source = source;
    this.status = status;
    this.url = url;
    this.body = body;
  }
}

async function fetchJson(url, source) {
  let res;
  try {
    res = await fetch(url);
  } catch (networkErr) {
    throw new ApiError(`${source} network error: ${networkErr.message}`, { source, url }, { cause: networkErr });
  }
  if (!res.ok) {
    let body = null;
    try { body = await res.text(); } catch {}
    throw new ApiError(`${source} ${res.status} ${res.statusText}`, { source, status: res.status, url, body });
  }
  try {
    return await res.json();
  } catch (jsonErr) {
    throw new ApiError(`${source} JSON parse failed`, { source, status: res.status, url }, { cause: jsonErr });
  }
}

function rawgUrl(path, params = {}) {
  const u = new URL(`${RAWG_BASE}${path}`);
  u.searchParams.set("key", RAWG_KEY);
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== "") {
      u.searchParams.set(k, String(v));
    }
  }
  return u.toString();
}

export function listGames(params = {}) {
  return fetchJson(rawgUrl("/games", params), "rawg");
}

export function getGameById(id) {
  return fetchJson(rawgUrl(`/games/${encodeURIComponent(id)}`), "rawg");
}

export function getScreenshots(id) {
  return fetchJson(rawgUrl(`/games/${encodeURIComponent(id)}/screenshots`), "rawg");
}

function readTrailerCache() {
  try {
    const raw = localStorage.getItem(TRAILER_CACHE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeTrailerCache(cache) {
  localStorage.setItem(TRAILER_CACHE_KEY, JSON.stringify(cache));
}

export function getCachedTrailer(gameId) {
  if (gameId == null) return null;
  return readTrailerCache()[gameId] ?? null;
}

export function setCachedTrailer(gameId, videoId) {
  if (gameId == null || !videoId) return;
  const cache = readTrailerCache();
  cache[gameId] = videoId;
  writeTrailerCache(cache);
}

export async function searchTrailer(title, gameId) {
  const cached = getCachedTrailer(gameId);
  if (cached) return cached;

  const u = new URL(`${YOUTUBE_BASE}/search`);
  u.searchParams.set("key", YOUTUBE_KEY);
  u.searchParams.set("part", "snippet");
  u.searchParams.set("type", "video");
  u.searchParams.set("maxResults", "1");
  u.searchParams.set("videoEmbeddable", "true");
  u.searchParams.set("q", `${title} official trailer`);

  const data = await fetchJson(u.toString(), "youtube");
  const videoId = data?.items?.[0]?.id?.videoId ?? null;

  if (videoId) setCachedTrailer(gameId, videoId);
  return videoId;
}
