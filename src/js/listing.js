import { loadHeaderFooter, qs } from "./utils.mjs";
import GameData from "./GameData.mjs";
import GameList from "./GameList.mjs";
import Filters, { filtersFromUrl, filtersToUrl, isActive } from "./Filters.mjs";
import AlertMessage from "./AlertMessage.mjs";
import { userMessage } from "./errorMessages.mjs";

const gameData = new GameData();
const alerts = new AlertMessage();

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

function titleFor({ q, filters }) {
  const genreLabels = filters.genres.map(labelFor);
  if (q && genreLabels.length) return `Results for "${q}" in ${genreLabels.join(", ")}`;
  if (q) return `Results for "${q}"`;
  if (genreLabels.length) return `Browse: ${genreLabels.join(", ")}`;
  if (isActive(filters)) return "Browse games (filtered)";
  return "Browse all games";
}

function metaFor(count) {
  if (count === 0) return "No results found.";
  const word = count === 1 ? "game" : "games";
  return `${count.toLocaleString("en-US")} ${word} found`;
}

function activeFilterCount(filters) {
  let n = 0;
  if (filters.minScore > 0) n += 1;
  if (filters.yearFrom) n += 1;
  if (filters.yearTo) n += 1;
  n += filters.genres.length;
  return n;
}

function updateFiltersToggleBadge(filters) {
  const badge = qs("#filters-active-count");
  if (!badge) return;
  const n = activeFilterCount(filters);
  if (n === 0) {
    badge.textContent = "";
    badge.hidden = true;
  } else {
    badge.textContent = String(n);
    badge.hidden = false;
  }
}

function updateUrl({ q, filters }) {
  const params = filtersToUrl(filters);
  if (q) params.set("q", q);
  const queryString = params.toString();
  const url = queryString ? `?${queryString}` : window.location.pathname;
  window.history.replaceState({}, "", url);
}

async function fetchPage({ q, filters, page }) {
  const searchFilters = {
    page,
    pageSize: PAGE_SIZE,
    genres: filters.genres.length ? filters.genres.join(",") : undefined,
    minMetacritic: filters.minScore > 0 ? filters.minScore : undefined,
    yearFrom: filters.yearFrom ? Number(filters.yearFrom) : undefined,
    yearTo: filters.yearTo ? Number(filters.yearTo) : undefined,
  };
  if (!q && !isActive(filters)) searchFilters.ordering = "-added";
  return gameData.searchGames(q || "", searchFilters);
}

async function init() {
  await loadHeaderFooter();

  const urlParams = new URLSearchParams(window.location.search);
  const q = urlParams.get("q") || "";
  const initialFilters = filtersFromUrl(urlParams);

  const headerInput = document.querySelector("#site-header input[name=q]");
  if (headerInput && q) headerInput.value = q;

  const mount = qs("#games-list");
  const filtersMount = qs("#filters-mount");
  const toggleBtn = qs("#filters-toggle");

  const state = { q, filters: initialFilters, page: 1 };

  const updateTitles = () => {
    const titleEl = qs("#listing-title");
    if (titleEl) titleEl.textContent = titleFor(state);
  };
  updateTitles();
  updateFiltersToggleBadge(state.filters);

  const list = new GameList(mount, {
    onLoadMore: async () => {
      state.page += 1;
      list.setLoading(true);
      try {
        const res = await fetchPage(state);
        list.appendItems(res.results, { hasMore: Boolean(res.next) });
      } catch (err) {
        console.error("[listing] load-more failed", err);
        alerts.error(userMessage(err));
      }
    },
  });

  const runSearch = async () => {
    state.page = 1;
    list.setLoading(true);
    updateTitles();
    updateFiltersToggleBadge(state.filters);
    updateUrl(state);
    try {
      const res = await fetchPage(state);
      const meta = qs("#listing-meta");
      if (meta) meta.textContent = metaFor(res.count);
      list.setItems(res.results, { hasMore: Boolean(res.next) });
    } catch (err) {
      console.error("[listing] search failed", err);
      list.setError(err);
      alerts.error(userMessage(err));
    }
  };

  const filters = new Filters(filtersMount, {
    initialState: initialFilters,
    onChange: (nextState) => {
      state.filters = nextState;
      runSearch();
    },
  });

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      if (filters.isOpen()) filters.close();
      else filters.open();
      toggleBtn.setAttribute("aria-expanded", filters.isOpen() ? "true" : "false");
    });
  }

  runSearch();
}

init();
