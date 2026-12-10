const PLATFORM_SHORT = {
  "PC": "PC",
  "PlayStation 5": "PS5",
  "PlayStation 4": "PS4",
  "PlayStation 3": "PS3",
  "Xbox Series S/X": "XSX",
  "Xbox One": "XB1",
  "Xbox 360": "X360",
  "Nintendo Switch": "NSW",
  "Nintendo 3DS": "3DS",
  "macOS": "Mac",
  "Linux": "Linux",
  "iOS": "iOS",
  "Android": "And",
  "PS Vita": "Vita",
  "Web": "Web",
};

function shortPlatform(name) {
  return PLATFORM_SHORT[name] ?? name;
}

function dedupePlatforms(platforms) {
  const seen = new Set();
  const out = [];
  for (const p of platforms) {
    const s = shortPlatform(p);
    if (!seen.has(s)) {
      seen.add(s);
      out.push(s);
    }
  }
  return out;
}

function scoreClass(score) {
  if (score >= 85) return "high";
  if (score >= 70) return "mid";
  return "low";
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[c]));
}

function cardTemplate(game) {
  const platforms = dedupePlatforms(game.platforms || []).slice(0, 5);
  const platformsHtml = platforms
    .map((p) => `<li>${escapeHtml(p)}</li>`)
    .join("");
  const scoreHtml =
    game.score != null
      ? `<span class="game-card-score" data-score="${scoreClass(game.score)}">${game.score}</span>`
      : "";
  const coverHtml = game.cover
    ? `<img src="${escapeHtml(game.cover)}" alt="${escapeHtml(game.name)} cover" loading="lazy">`
    : `<div class="game-card-cover-placeholder">No cover</div>`;

  return `
    <article class="game-card">
      <a href="/games/detail.html?id=${encodeURIComponent(game.id)}" class="game-card-link">
        <div class="game-card-cover">
          ${coverHtml}
          ${scoreHtml}
        </div>
        <div class="game-card-body">
          <h3 class="game-card-title">${escapeHtml(game.name)}</h3>
          <ul class="game-card-platforms">${platformsHtml}</ul>
        </div>
      </a>
    </article>
  `;
}

export default class GameList {
  constructor(mountEl, { onLoadMore } = {}) {
    if (!mountEl) throw new Error("GameList requires a mount element");
    this.mountEl = mountEl;
    this.items = [];
    this.hasMore = false;
    this.loading = false;
    this.error = null;
    this.onLoadMore = onLoadMore;
    this._bindEvents();
  }

  _bindEvents() {
    this.mountEl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action=load-more]");
      if (!btn || btn.disabled) return;
      this.onLoadMore?.();
    });
  }

  setLoading(loading) {
    this.loading = loading;
    this.render();
  }

  setError(error) {
    this.error = error;
    this.loading = false;
    this.render();
  }

  setItems(items, { hasMore = false } = {}) {
    this.items = items;
    this.hasMore = hasMore;
    this.loading = false;
    this.error = null;
    this.render();
  }

  appendItems(items, { hasMore = false } = {}) {
    this.items = [...this.items, ...items];
    this.hasMore = hasMore;
    this.loading = false;
    this.render();
  }

  render() {
    const mount = this.mountEl;
    mount.classList.add("game-list");

    if (this.loading && this.items.length === 0) {
      mount.innerHTML = `<p class="game-list-status">Loading games...</p>`;
      return;
    }

    if (this.error && this.items.length === 0) {
      mount.innerHTML = `<p class="game-list-status game-list-error">Couldn't load games: ${escapeHtml(this.error.message || "unknown error")}</p>`;
      return;
    }

    if (this.items.length === 0) {
      mount.innerHTML = `
        <div class="game-list-empty">
          <svg class="game-list-empty-icon" viewBox="0 0 24 24" width="48" height="48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="7"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <h3>No games match your search</h3>
          <p>Try a different keyword or remove some filters.</p>
        </div>
      `;
      return;
    }

    const cards = this.items.map(cardTemplate).join("");
    const footer = this.hasMore
      ? `<div class="game-list-footer">
          <button type="button" class="btn-load-more" data-action="load-more" ${this.loading ? "disabled" : ""}>
            ${this.loading ? "Loading..." : "Load more"}
          </button>
        </div>`
      : "";

    mount.innerHTML = `<div class="game-cards-grid">${cards}</div>${footer}`;
  }
}
