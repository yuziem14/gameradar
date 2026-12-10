import { loadHeaderFooter, qs, getParam } from "./utils.mjs";
import GameData from "./GameData.mjs";
import GameList from "./GameList.mjs";

const gameData = new GameData();

const GENRE_LABELS = {
  "role-playing-games-rpg": "RPG",
  "shooter": "FPS",
  "indie": "Indie",
  "strategy": "Strategy",
  "action": "Action",
  "adventure": "Adventure",
  "simulation": "Simulation",
  "puzzle": "Puzzle",
  "racing": "Racing",
  "sports": "Sports",
  "platformer": "Platformer",
};

const PAGE_SIZE = 20;

function labelFor(slug) {
  return (
    GENRE_LABELS[slug] ??
    slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
  );
}

function titleFor({ q, genres }) {
  if (q && genres) return `Results for "${q}" in ${labelFor(genres)}`;
  if (q) return `Results for "${q}"`;
  if (genres) return `Browse: ${labelFor(genres)}`;
  return "Browse all games";
}

function metaFor(count) {
  if (count === 0) return "No results found.";
  const word = count === 1 ? "game" : "games";
  return `${count.toLocaleString("en-US")} ${word} found`;
}

async function fetchPage({ q, genres, page }) {
  const filters = {
    genres: genres || undefined,
    page,
    pageSize: PAGE_SIZE,
  };
  if (!q) filters.ordering = "-added";
  return gameData.searchGames(q || "", filters);
}

async function init() {
  await loadHeaderFooter();

  const q = getParam("q") || "";
  const genres = getParam("genres") || "";

  const headerInput = document.querySelector("#site-header input[name=q]");
  if (headerInput && q) headerInput.value = q;

  const titleEl = qs("#listing-title");
  if (titleEl) titleEl.textContent = titleFor({ q, genres });

  const mount = qs("#games-list");
  const state = { q, genres, page: 1 };

  const list = new GameList(mount, {
    onLoadMore: async () => {
      state.page += 1;
      list.setLoading(true);
      try {
        const res = await fetchPage(state);
        list.appendItems(res.results, { hasMore: Boolean(res.next) });
      } catch (err) {
        console.error("[listing] load-more failed", err);
        list.setError(err);
      }
    },
  });

  list.setLoading(true);
  try {
    const res = await fetchPage(state);
    const meta = qs("#listing-meta");
    if (meta) meta.textContent = metaFor(res.count);
    list.setItems(res.results, { hasMore: Boolean(res.next) });
  } catch (err) {
    console.error("[listing] initial search failed", err);
    list.setError(err);
  }
}

init();
