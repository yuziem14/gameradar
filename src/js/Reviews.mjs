import { getLocalStorage, setLocalStorage } from "./utils.mjs";

const DEFAULT_KEY = "gameradar:reviews";
const CHANGE_EVENT = "reviews:changed";

export const REVIEWS_CHANGE_EVENT = CHANGE_EVENT;

export const REVIEW_STATUS_LABELS = {
  want: "Want to play",
  playing: "Playing",
  finished: "Finished",
  dropped: "Dropped",
};

export function statusLabel(value) {
  return REVIEW_STATUS_LABELS[value] ?? value ?? "";
}

export default class Reviews {
  constructor(key = DEFAULT_KEY) {
    this.key = key;
  }

  _read() {
    return getLocalStorage(this.key) || {};
  }

  _write(reviews) {
    setLocalStorage(this.key, reviews);
    window.dispatchEvent(
      new CustomEvent(CHANGE_EVENT, { detail: { count: Object.keys(reviews).length } })
    );
  }

  get(gameId) {
    if (gameId == null) return null;
    return this._read()[String(gameId)] ?? null;
  }

  has(gameId) {
    return this.get(gameId) !== null;
  }

  upsert(gameId, review) {
    if (gameId == null || !review) return null;
    const reviews = this._read();
    const stored = {
      status: review.status,
      personalScore: Number(review.personalScore),
      hoursPlayed: Number(review.hoursPlayed) || 0,
      note: String(review.note ?? ""),
      updatedAt: new Date().toISOString(),
    };
    reviews[String(gameId)] = stored;
    this._write(reviews);
    return stored;
  }

  remove(gameId) {
    if (gameId == null) return false;
    const reviews = this._read();
    const key = String(gameId);
    if (!(key in reviews)) return false;
    delete reviews[key];
    this._write(reviews);
    return true;
  }

  list() {
    return this._read();
  }

  count() {
    return Object.keys(this._read()).length;
  }
}
