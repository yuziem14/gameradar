import { loadHeaderFooter, qs, getParam } from "./utils.mjs";

loadHeaderFooter();
console.log("[page] detail loaded", { app: qs("#app"), id: getParam("id") });
