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

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[c]));
}

function formatDate(iso) {
  if (!iso) return "Unknown";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

function scoreBand(score) {
  if (score == null) return "unknown";
  if (score >= 85) return "high";
  if (score >= 70) return "mid";
  return "low";
}

function shortPlatform(name) {
  return PLATFORM_SHORT[name] ?? name;
}

function renderCover(game) {
  if (!game.cover) {
    return `<div class="game-details-cover-placeholder">No cover available</div>`;
  }
  return `<img src="${escapeHtml(game.cover)}" alt="${escapeHtml(game.name)} cover" />`;
}

function renderScoreBlock(score) {
  if (score == null) {
    return `
      <div class="score-block score-block-empty">
        <span class="score-label">Metacritic</span>
        <span class="score-value">&mdash;</span>
      </div>
    `;
  }
  return `
    <div class="score-block" data-score="${scoreBand(score)}">
      <span class="score-label">Metacritic</span>
      <span class="score-value">${score}</span>
    </div>
  `;
}

function renderMeta(game) {
  const platforms = (game.platforms || []).map(shortPlatform).join(" · ");
  const rows = [
    ["Release", formatDate(game.released)],
    ["Developer", (game.developers || []).join(", ") || "Unknown"],
    ["Publisher", (game.publishers || []).join(", ") || "Unknown"],
    ["Genres", (game.genres || []).join(", ") || "Unknown"],
    ["Platforms", platforms || "Unknown"],
    ["ESRB", game.esrb || "Not rated"],
  ];
  return rows
    .map(
      ([label, value]) => `
        <div class="meta-row">
          <dt>${label}</dt>
          <dd>${escapeHtml(value)}</dd>
        </div>
      `
    )
    .join("");
}

function template(game) {
  const descriptionHtml =
    game.descriptionHtml ||
    (game.description ? `<p>${escapeHtml(game.description)}</p>` : "<p>No description available.</p>");

  return `
    <article class="game-details">
      <div class="game-details-grid">
        <div class="game-details-media">
          <div class="game-details-cover">${renderCover(game)}</div>
        </div>
        <div class="game-details-info">
          <h1 class="game-details-title">${escapeHtml(game.name)}</h1>
          <div class="game-details-scores">
            ${renderScoreBlock(game.score)}
            <div class="my-review-slot"></div>
          </div>
          <div class="game-details-actions">
            <button
              type="button"
              class="btn btn-primary"
              data-wishlist-toggle
              data-action="add-to-wishlist"
              data-game-id="${escapeHtml(String(game.id))}"
            >
              + Add to wishlist
            </button>
            <button
              type="button"
              class="btn btn-ghost"
              data-action="open-review"
            >
              + My Review
            </button>
          </div>
          <dl class="game-details-meta">${renderMeta(game)}</dl>
        </div>
      </div>
      <div class="game-details-screenshots-slot"></div>
      <section class="game-details-description">
        <h2>About</h2>
        <div class="game-details-description-body">${descriptionHtml}</div>
      </section>
      <div class="game-details-trailer-slot"></div>
    </article>
  `;
}

export default class GameDetails {
  constructor(mountEl) {
    if (!mountEl) throw new Error("GameDetails requires a mount element");
    this.mountEl = mountEl;
    this.game = null;
    this.loading = false;
    this.error = null;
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

  setGame(game) {
    this.game = game;
    this.loading = false;
    this.error = null;
    this.render();
  }

  render() {
    if (this.loading) {
      this.mountEl.innerHTML = `<p class="game-details-status">Loading game...</p>`;
      return;
    }
    if (this.error) {
      this.mountEl.innerHTML = `<p class="game-details-status game-details-error">Couldn't load game: ${escapeHtml(this.error.message || "unknown error")}</p>`;
      return;
    }
    if (!this.game) {
      this.mountEl.innerHTML = "";
      return;
    }
    this.mountEl.innerHTML = template(this.game);
  }
}
