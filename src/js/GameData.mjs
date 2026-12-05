import { listGames, getGameById, getScreenshots, searchTrailer } from "./GameServices.mjs";

function normalizeGame(raw) {
  return {
    id: raw.id,
    slug: raw.slug,
    name: raw.name,
    cover: raw.background_image ?? null,
    score: raw.metacritic ?? null,
    rating: raw.rating ?? null,
    released: raw.released ?? null,
    platforms: (raw.platforms ?? []).map((p) => p.platform?.name).filter(Boolean),
    genres: (raw.genres ?? []).map((g) => g.name),
    esrb: raw.esrb_rating?.name ?? null,
  };
}

function normalizeGameDetail(raw) {
  return {
    ...normalizeGame(raw),
    description: raw.description_raw ?? "",
    descriptionHtml: raw.description ?? "",
    developers: (raw.developers ?? []).map((d) => d.name),
    publishers: (raw.publishers ?? []).map((p) => p.name),
    website: raw.website || null,
    playtime: raw.playtime ?? null,
  };
}

function buildSearchParams(filters) {
  const params = {
    page_size: filters.pageSize ?? 20,
    page: filters.page ?? 1,
  };
  if (filters.genres) params.genres = filters.genres;
  if (filters.platforms) params.platforms = filters.platforms;
  if (filters.minMetacritic != null) params.metacritic = `${filters.minMetacritic},100`;
  if (filters.yearFrom || filters.yearTo) {
    const from = filters.yearFrom ?? 1980;
    const to = filters.yearTo ?? new Date().getFullYear();
    params.dates = `${from}-01-01,${to}-12-31`;
  }
  if (filters.ordering) params.ordering = filters.ordering;
  return params;
}

export async function searchGames(term, filters = {}) {
  const params = buildSearchParams(filters);
  if (term) params.search = term;
  const data = await listGames(params);
  return {
    count: data.count ?? 0,
    next: data.next ?? null,
    previous: data.previous ?? null,
    results: (data.results ?? []).map(normalizeGame),
  };
}

export async function getGame(id) {
  const raw = await getGameById(id);
  return normalizeGameDetail(raw);
}

export async function getFeaturedGames({ pageSize = 12 } = {}) {
  const now = new Date();
  const fromYear = now.getFullYear() - 1;
  const data = await listGames({
    dates: `${fromYear}-01-01,${now.toISOString().slice(0, 10)}`,
    ordering: "-added",
    page_size: pageSize,
  });
  return (data.results ?? []).map(normalizeGame);
}

export async function getGameScreenshots(id) {
  const data = await getScreenshots(id);
  return (data.results ?? []).map((s) => ({ id: s.id, url: s.image, width: s.width, height: s.height }));
}

export async function getTrailerVideoId(game) {
  if (!game?.id || !game?.name) return null;
  return searchTrailer(game.name, game.id);
}
