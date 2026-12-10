import { loadHeaderFooter, qs } from "./utils.mjs";
import Wishlist from "./Wishlist.mjs";

const wishlist = new Wishlist();

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[c]));
}

function scoreBand(score) {
  if (score == null) return "unknown";
  if (score >= 85) return "high";
  if (score >= 70) return "mid";
  return "low";
}

function cardTemplate(game) {
  const coverHtml = game.cover
    ? `<img src="${escapeHtml(game.cover)}" alt="${escapeHtml(game.name)} cover" loading="lazy">`
    : `<div class="wishlist-card-cover-placeholder">No cover</div>`;

  const scoreHtml = game.score != null
    ? `<span class="wishlist-card-score" data-score="${scoreBand(game.score)}">${game.score}</span>`
    : "";

  return `
    <article class="wishlist-card">
      <a href="/games/detail.html?id=${encodeURIComponent(game.id)}" class="wishlist-card-link">
        <div class="wishlist-card-cover">
          ${coverHtml}
          ${scoreHtml}
        </div>
        <h3 class="wishlist-card-title">${escapeHtml(game.name)}</h3>
      </a>
      <button
        type="button"
        class="wishlist-card-remove"
        data-action="remove"
        data-game-id="${escapeHtml(String(game.id))}"
        aria-label="Remove ${escapeHtml(game.name)} from wishlist"
      >
        <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <line x1="6" y1="6" x2="18" y2="18"></line>
          <line x1="6" y1="18" x2="18" y2="6"></line>
        </svg>
      </button>
    </article>
  `;
}

function emptyTemplate() {
  return `
    <div class="wishlist-empty">
      <svg class="wishlist-empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
      </svg>
      <h2>Your wishlist is empty</h2>
      <p>Save games from the catalog to keep track of what you want to play.</p>
      <a href="/games/" class="btn btn-primary">Browse games</a>
    </div>
  `;
}

function render() {
  const container = qs("#wishlist-content");
  const meta = qs("#wishlist-meta");
  const items = wishlist.list();

  if (meta) {
    if (items.length === 0) meta.textContent = "";
    else meta.textContent = `${items.length} game${items.length === 1 ? "" : "s"} saved`;
  }

  if (items.length === 0) {
    container.innerHTML = emptyTemplate();
    return;
  }

  container.innerHTML = `<div class="wishlist-grid">${items.map(cardTemplate).join("")}</div>`;
}

function init() {
  loadHeaderFooter();
  render();

  qs("#wishlist-content").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action=remove]");
    if (!btn) return;
    const gameId = btn.dataset.gameId;
    wishlist.remove(gameId);
    render();
  });

  window.addEventListener("wishlist:changed", render);
}

init();
