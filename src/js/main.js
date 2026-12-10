import { loadHeaderFooter, qs } from "./utils.mjs";
import GameServices from "./GameServices.mjs";
import GameData from "./GameData.mjs";
import GameList from "./GameList.mjs";
import Wishlist from "./Wishlist.mjs";
import Modal from "./Modal.mjs";
import ReviewForm from "./ReviewForm.mjs";
import Reviews from "./Reviews.mjs";
import AlertMessage from "./AlertMessage.mjs";
import { userMessage } from "./errorMessages.mjs";

const services = new GameServices();
const gameData = new GameData(services);
const alerts = new AlertMessage();

if (import.meta.env.DEV) {
  window.__gameradar = {
    GameServices: services,
    GameData: gameData,
    Wishlist: new Wishlist(),
    Modal,
    ReviewForm,
    Reviews: new Reviews(),
    alerts: new AlertMessage(),
  };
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
    const games = await gameData.getFeaturedGames({ pageSize: 12 });
    list.setItems(games);
  } catch (err) {
    console.error("[home] featured games failed", err);
    list.setError(err);
    alerts.error(userMessage(err));
  }
}

loadHeaderFooter();
verifyEnv();
initFeatured();
