import { loadHeaderFooter, qs, getParam } from "./utils.mjs";
import GameServices from "./GameServices.mjs";
import GameData from "./GameData.mjs";
import GameDetails from "./GameDetails.mjs";
import Screenshots from "./Screenshots.mjs";
import Trailer from "./Trailer.mjs";
import Wishlist from "./Wishlist.mjs";
import ReviewForm from "./ReviewForm.mjs";
import Reviews, { statusLabel } from "./Reviews.mjs";
import AlertMessage from "./AlertMessage.mjs";
import { userMessage } from "./errorMessages.mjs";

const services = new GameServices();
const gameData = new GameData(services);
const wishlist = new Wishlist();
const reviews = new Reviews();
const alerts = new AlertMessage();

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[c]));
}

function myReviewBlockTemplate(review) {
  const meta = [statusLabel(review.status)];
  if (review.hoursPlayed) meta.push(`${review.hoursPlayed}h`);
  return `
    <div class="my-review-block">
      <span class="score-label">My Review</span>
      <span class="score-value">${review.personalScore}/10</span>
      <span class="my-review-meta">${escapeHtml(meta.join(" · "))}</span>
    </div>
  `;
}

function renderReviewState(mount, gameId) {
  const review = reviews.get(gameId);

  const slot = mount.querySelector(".my-review-slot");
  if (slot) slot.innerHTML = review ? myReviewBlockTemplate(review) : "";

  const btn = mount.querySelector("[data-action=open-review]");
  if (btn) btn.textContent = review ? "✎ Edit review" : "+ My Review";
}

function syncWishlistButton(mount, gameId) {
  const btn = mount.querySelector("[data-wishlist-toggle]");
  if (!btn) return;
  const inList = wishlist.has(gameId);
  if (inList) {
    btn.textContent = "✓ In wishlist";
    btn.classList.remove("btn-primary");
    btn.classList.add("btn-ghost");
    btn.dataset.action = "remove-from-wishlist";
  } else {
    btn.textContent = "+ Add to wishlist";
    btn.classList.remove("btn-ghost");
    btn.classList.add("btn-primary");
    btn.dataset.action = "add-to-wishlist";
  }
}

function openReviewForm(game) {
  const existing = reviews.get(game.id);
  const form = new ReviewForm(game, {
    initialValues: existing ?? {},
    onSubmit: (values) => {
      reviews.upsert(game.id, values);
      alerts.success(existing ? "Review updated" : "Review saved");
    },
  });
  form.open();
}

function bindDetailActions(mount, game) {
  mount.addEventListener("click", (e) => {
    const wishBtn = e.target.closest("[data-wishlist-toggle]");
    if (wishBtn) {
      if (wishBtn.dataset.action === "add-to-wishlist") {
        wishlist.add(game);
        alerts.success(`Added ${game.name} to your wishlist`);
      } else {
        wishlist.remove(game.id);
        alerts.info(`Removed from wishlist`);
      }
      syncWishlistButton(mount, game.id);
      return;
    }
    const reviewBtn = e.target.closest("[data-action=open-review]");
    if (reviewBtn) openReviewForm(game);
  });
}

async function mountTrailer(slot, game) {
  const trailer = new Trailer(slot);
  const cached = services.getCachedTrailer(game.id);

  if (cached !== undefined) {
    if (cached) trailer.setVideoId(cached);
    else trailer.setNoTrailer();
    return;
  }

  trailer.setLoading();
  try {
    const videoId = await gameData.getTrailerVideoId(game);
    if (videoId) trailer.setVideoId(videoId);
    else trailer.setNoTrailer();
  } catch (err) {
    console.warn("[detail] trailer search failed", err);
    trailer.setError(err);
    if (err?.source === "youtube" && (err.status === 403 || err.status === 429)) {
      alerts.warn(userMessage(err));
    }
  }
}

async function init() {
  loadHeaderFooter();

  const id = getParam("id");
  const mount = qs("#details-mount");

  if (!id) {
    window.location.replace("/404.html");
    return;
  }

  const details = new GameDetails(mount);
  details.setLoading(true);

  const [gameRes, shotsRes] = await Promise.allSettled([
    gameData.getGame(id),
    gameData.getGameScreenshots(id),
  ]);

  if (gameRes.status === "rejected") {
    console.error("[detail] fetch failed", gameRes.reason);
    details.setError(gameRes.reason);
    alerts.error(userMessage(gameRes.reason));
    if (gameRes.reason?.status === 404) {
      setTimeout(() => window.location.replace("/"), 3000);
    }
    return;
  }

  const game = gameRes.value;
  document.title = `${game.name} · GameRadar`;
  details.setGame(game);

  syncWishlistButton(mount, game.id);
  renderReviewState(mount, game.id);
  bindDetailActions(mount, game);

  window.addEventListener("reviews:changed", () => renderReviewState(mount, game.id));

  const shotsSlot = mount.querySelector(".game-details-screenshots-slot");
  if (shotsSlot) {
    if (shotsRes.status === "fulfilled" && shotsRes.value.length > 0) {
      new Screenshots(shotsSlot, shotsRes.value);
    } else if (shotsRes.status === "rejected") {
      console.warn("[detail] screenshots failed (non-blocking)", shotsRes.reason);
    }
  }

  const trailerSlot = mount.querySelector(".game-details-trailer-slot");
  if (trailerSlot) mountTrailer(trailerSlot, game);
}

init();
