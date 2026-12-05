import { qs, getParam } from "./utils.mjs";

console.log("[page] listing loaded", { app: qs("#app"), q: getParam("q") });
