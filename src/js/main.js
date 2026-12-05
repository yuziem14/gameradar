import { loadHeaderFooter, qs } from "./utils.mjs";
import { getFeaturedGames } from "./GameData.mjs";
import GameList from "./GameList.mjs";
import * as GameData from "./GameData.mjs";
import * as GameServices from "./GameServices.mjs";

if (import.meta.env.DEV) {
  window.__gameradar = { GameData, GameServices };
}

function verifyEnv() {
  const rawg = import.meta.env.VITE_RAWG_KEY;
  const youtube = import.meta.env.VITE_YOUTUBE_KEY;
  console.log(
    `[env] VITE_RAWG_KEY: ${rawg ? "ok" : "MISSING"} | VITE_YOUTUBE_KEY: ${youtube ? "ok" : "MISSING"}`
  );
}

async function initFeatured() {
  const mount = qs("#featured-list");
  if (!mount) return;
  const list = new GameList(mount);
  list.setLoading(true);
  try {
    const games = await getFeaturedGames({ pageSize: 12 });
    list.setItems(games);
  } catch (err) {
    console.error("[home] featured games failed", err);
    list.setError(err);
  }
}

loadHeaderFooter();
verifyEnv();
initFeatured();
