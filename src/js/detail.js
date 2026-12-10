import { loadHeaderFooter, qs, getParam } from "./utils.mjs";
import { getGame, getGameScreenshots } from "./GameData.mjs";
import GameDetails from "./GameDetails.mjs";
import Screenshots from "./Screenshots.mjs";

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
    getGame(id),
    getGameScreenshots(id),
  ]);

  if (gameRes.status === "rejected") {
    console.error("[detail] fetch failed", gameRes.reason);
    details.setError(gameRes.reason);
    return;
  }

  const game = gameRes.value;
  document.title = `${game.name} · GameRadar`;
  details.setGame(game);

  const slot = mount.querySelector(".game-details-screenshots-slot");
  if (!slot) return;

  if (shotsRes.status === "fulfilled" && shotsRes.value.length > 0) {
    new Screenshots(slot, shotsRes.value);
  } else if (shotsRes.status === "rejected") {
    console.warn("[detail] screenshots failed (non-blocking)", shotsRes.reason);
  }
}

init();
