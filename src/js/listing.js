import { loadHeaderFooter, qs, getParam } from "./utils.mjs";

loadHeaderFooter();
console.log("[page] listing loaded", { app: qs("#app"), q: getParam("q") });
