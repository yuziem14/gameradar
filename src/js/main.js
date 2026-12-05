import { loadHeaderFooter, qs, getParam } from "./utils.mjs";
import * as GameData from "./GameData.mjs";
import * as GameServices from "./GameServices.mjs";

function verifyEnv() {
  const rawg = import.meta.env.VITE_RAWG_KEY;
  const youtube = import.meta.env.VITE_YOUTUBE_KEY;
  const ok = Boolean(rawg) && Boolean(youtube);
  console.log(
    `[env] VITE_RAWG_KEY: ${rawg ? "ok" : "MISSING"} | VITE_YOUTUBE_KEY: ${youtube ? "ok" : "MISSING"}`
  );
  return ok;
}

loadHeaderFooter();
verifyEnv();
console.log("[page] home loaded", { app: qs("#app"), sampleParam: getParam("q") });
