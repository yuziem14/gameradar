import { qs, getParam } from "./utils.mjs";

console.log("[page] detail loaded", { app: qs("#app"), id: getParam("id") });
