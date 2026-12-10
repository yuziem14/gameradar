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

export default class GameServices {
  async _fetchJson(url, source) {
    let res;
    try {
      res = await fetch(url);
    } catch (networkErr) {
      throw new ApiError(
        `${source} network error: ${networkErr.message}`,
        { source, url },
        { cause: networkErr }
      );
    }
    if (!res.ok) {
      let body = null;
      try { body = await res.text(); } catch { /* ignore */ }
      throw new ApiError(`${source} ${res.status} ${res.statusText}`, {
        source, status: res.status, url, body
      });
    }
    try {
      return await res.json();
    } catch (jsonErr) {
      throw new ApiError(
        `${source} JSON parse failed`,
        { source, status: res.status, url },
        { cause: jsonErr }
      );
    }
  }

  _rawgUrl(path, params = {}) {
    const u = new URL(`${RAWG_BASE}${path}`);
    u.searchParams.set("key", RAWG_KEY);
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && v !== "") {
        u.searchParams.set(k, String(v));
      }
    }
    return u.toString();
  }

  _readTrailerCache() {
    try {
      const raw = localStorage.getItem(TRAILER_CACHE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  _writeTrailerCache(cache) {
    localStorage.setItem(TRAILER_CACHE_KEY, JSON.stringify(cache));
  }

  listGames(params = {}) {
    return this._fetchJson(this._rawgUrl("/games", params), "rawg");
  }

  getGameById(id) {
    return this._fetchJson(this._rawgUrl(`/games/${encodeURIComponent(id)}`), "rawg");
  }

  getScreenshots(id) {
    return this._fetchJson(this._rawgUrl(`/games/${encodeURIComponent(id)}/screenshots`), "rawg");
  }

  getCachedTrailer(gameId) {
    if (gameId == null) return undefined;
    return this._readTrailerCache()[gameId];
  }

  setCachedTrailer(gameId, videoId) {
    if (gameId == null) return;
    const cache = this._readTrailerCache();
    cache[gameId] = videoId;
    this._writeTrailerCache(cache);
  }

  async searchTrailer(title, gameId) {
    const cached = this.getCachedTrailer(gameId);
    if (cached !== undefined) return cached;

    const u = new URL(`${YOUTUBE_BASE}/search`);
    u.searchParams.set("key", YOUTUBE_KEY);
    u.searchParams.set("part", "snippet");
    u.searchParams.set("type", "video");
    u.searchParams.set("maxResults", "1");
    u.searchParams.set("videoEmbeddable", "true");
    u.searchParams.set("q", `${title} official trailer`);

    const data = await this._fetchJson(u.toString(), "youtube");
    const videoId = data?.items?.[0]?.id?.videoId ?? null;

    this.setCachedTrailer(gameId, videoId);
    return videoId;
  }
}
