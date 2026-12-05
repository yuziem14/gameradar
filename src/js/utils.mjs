export const qs = (selector, parent = document) => parent.querySelector(selector);

export const getParam = (name) => new URLSearchParams(window.location.search).get(name);

export function renderWithTemplate(template, parentElement, data = null, callback = null) {
  parentElement.innerHTML = template;
  if (callback) callback(data);
}

export async function loadTemplate(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`Failed to load template: ${path} (${res.status})`);
  return await res.text();
}

export async function loadHeaderFooter() {
  const [headerHtml, footerHtml] = await Promise.all([
    loadTemplate("/partials/header.html"),
    loadTemplate("/partials/footer.html"),
  ]);
  const headerEl = qs("#site-header");
  const footerEl = qs("#site-footer");
  if (headerEl) renderWithTemplate(headerHtml, headerEl);
  if (footerEl) renderWithTemplate(footerHtml, footerEl);
}

export function setLocalStorage(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

export function getLocalStorage(key) {
  const raw = localStorage.getItem(key);
  return raw ? JSON.parse(raw) : null;
}
