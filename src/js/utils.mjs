export const qs = (selector, parent = document) => parent.querySelector(selector);

export const getParam = (name) => new URLSearchParams(window.location.search).get(name);

export function renderWithTemplate(template, parentElement, data = null, callback = null) {
  parentElement.innerHTML = template;
  if (callback) callback(data);
}

export function renderListWithTemplate(
  template,
  parentElement,
  list,
  position = "afterbegin",
  clear = false
) {
  const htmlStrings = list.map(template);
  if (clear) parentElement.innerHTML = "";
  parentElement.insertAdjacentHTML(position, htmlStrings.join(""));
}

export async function loadTemplate(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`Failed to load template: ${path} (${res.status})`);
  return await res.text();
}

export function setLocalStorage(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

export function getLocalStorage(key) {
  const raw = localStorage.getItem(key);
  return raw ? JSON.parse(raw) : null;
}

export function updateWishlistBadge() {
  const badge = document.querySelector("[data-wishlist-count]");
  if (!badge) return;
  const items = getLocalStorage("gameradar:wishlist") || [];
  const count = items.length;
  badge.textContent = count === 0 ? "" : String(count);
}

if (typeof window !== "undefined" && !window.__wishlistBadgeListener) {
  window.addEventListener("wishlist:changed", updateWishlistBadge);
  window.__wishlistBadgeListener = true;
}

export async function loadHeaderFooter() {
  const [headerHtml, footerHtml] = await Promise.all([
    loadTemplate("/partials/header.html"),
    loadTemplate("/partials/footer.html"),
  ]);
  const headerEl = qs("#site-header");
  const footerEl = qs("#site-footer");
  if (headerEl) renderWithTemplate(headerHtml, headerEl, null, updateWishlistBadge);
  if (footerEl) renderWithTemplate(footerHtml, footerEl);
}
