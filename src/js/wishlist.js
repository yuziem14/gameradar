import { qs, getLocalStorage } from "./utils.mjs";

console.log("[page] wishlist loaded", { app: qs("#app"), stored: getLocalStorage("gameradar:wishlist") });
