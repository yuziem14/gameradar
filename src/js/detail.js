import { loadHeaderFooter, qs, getParam } from "./utils.mjs";
import GameServices from "./GameServices.mjs";
import GameData from "./GameData.mjs";
import GameDetails from "./GameDetails.mjs";
import Screenshots from "./Screenshots.mjs";
import Trailer from "./Trailer.mjs";
import Wishlist from "./Wishlist.mjs";

const services = new GameServices();
const gameData = new GameData(services);
const wishlist = new Wishlist();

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

function bindWishlistButton(mount, game) {
  mount.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-wishlist-toggle]");
    if (!btn) return;
    if (btn.dataset.action === "add-to-wishlist") {
      wishlist.add(game);
    } else {
      wishlist.remove(game.id);
    }
    syncWishlistButton(mount, game.id);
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
  }
}

async function init() {
  loadHeaderFooter();

  const id = getParam("id");
  const mount = qs("#details-mount");

  if (!id) {
    mount.innerHTML = `
      <div class="game-not-found">
        <h1>Ooops!</h1>
        <p>Game Not Found</p>
      </div>
    `;
    setTimeout(() => window.location.replace("/"), 3000);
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
    return;
  }

  const game = gameRes.value;
  document.title = `${game.name} · GameRadar`;
  details.setGame(game);

  syncWishlistButton(mount, game.id);
  bindWishlistButton(mount, game);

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
