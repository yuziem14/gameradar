import { getLocalStorage, setLocalStorage } from "./utils.mjs";

const DEFAULT_KEY = "gameradar:wishlist";
const CHANGE_EVENT = "wishlist:changed";

export const WISHLIST_CHANGE_EVENT = CHANGE_EVENT;

export default class Wishlist {
  constructor(key = DEFAULT_KEY) {
    this.key = key;
  }

  _read() {
    return getLocalStorage(this.key) || [];
  }

  _write(items) {
    setLocalStorage(this.key, items);
    window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: { count: items.length } }));
  }

  _normalize(game) {
    return {
      id: game.id,
      name: game.name,
      cover: game.cover ?? null,
      score: game.score ?? null,
    };
  }

  _sameId(a, b) {
    return String(a) === String(b);
  }

  list() {
    return this._read();
  }

  has(gameId) {
    if (gameId == null) return false;
    return this._read().some((g) => this._sameId(g.id, gameId));
  }

  add(game) {
    if (!game?.id) return false;
    const items = this._read();
    const normalized = this._normalize(game);
    const idx = items.findIndex((g) => this._sameId(g.id, game.id));
    if (idx >= 0) items[idx] = normalized;
    else items.push(normalized);
    this._write(items);
    return true;
  }

  remove(gameId) {
    if (gameId == null) return false;
    const items = this._read();
    const next = items.filter((g) => !this._sameId(g.id, gameId));
    if (next.length === items.length) return false;
    this._write(next);
    return true;
  }

  count() {
    return this._read().length;
  }
}
