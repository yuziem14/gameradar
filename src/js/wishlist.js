import { loadHeaderFooter, qs, getLocalStorage } from "./utils.mjs";

loadHeaderFooter();
console.log("[page] wishlist loaded", { app: qs("#app"), stored: getLocalStorage("gameradar:wishlist") });
