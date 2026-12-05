import { qs, getParam, setLocalStorage, getLocalStorage } from "./utils.mjs";

function verifyEnv() {
  const rawg = import.meta.env.VITE_RAWG_KEY;
  const youtube = import.meta.env.VITE_YOUTUBE_KEY;
  const ok = Boolean(rawg) && Boolean(youtube);
  console.log(
    `[env] VITE_RAWG_KEY: ${rawg ? "ok" : "MISSING"} | VITE_YOUTUBE_KEY: ${youtube ? "ok" : "MISSING"}`
  );
  return ok;
}

verifyEnv();
console.log("[page] home loaded", { app: qs("#app"), sampleParam: getParam("q") });
