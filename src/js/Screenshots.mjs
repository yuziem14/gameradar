const LIGHTBOX_CLASS = "screenshot-lightbox";

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[c]));
}

export default class Screenshots {
  constructor(mountEl, items = []) {
    if (!mountEl) throw new Error("Screenshots requires a mount element");
    this.mountEl = mountEl;
    this.items = items;
    this.lightboxIndex = -1;
    this._bindEvents();
    this.render();
  }

  _bindEvents() {
    this.mountEl.addEventListener("click", (e) => {
      const thumb = e.target.closest("[data-shot-index]");
      if (!thumb) return;
      this.openLightbox(Number(thumb.dataset.shotIndex));
    });

    this._keyHandler = (e) => {
      if (this.lightboxIndex < 0) return;
      if (e.key === "Escape") this.closeLightbox();
      else if (e.key === "ArrowLeft") this.navigate(-1);
      else if (e.key === "ArrowRight") this.navigate(1);
    };
    document.addEventListener("keydown", this._keyHandler);
  }

  setItems(items) {
    this.items = items || [];
    this.render();
  }

  openLightbox(index) {
    if (index < 0 || index >= this.items.length) return;
    this.lightboxIndex = index;
    this._renderLightbox();
  }

  closeLightbox() {
    this.lightboxIndex = -1;
    const el = document.querySelector(`.${LIGHTBOX_CLASS}`);
    if (el) el.remove();
    document.body.style.overflow = "";
  }

  navigate(delta) {
    const next = this.lightboxIndex + delta;
    if (next < 0 || next >= this.items.length) return;
    this.lightboxIndex = next;
    this._renderLightbox();
  }

  render() {
    if (!this.items || this.items.length === 0) {
      this.mountEl.innerHTML = "";
      return;
    }
    const thumbs = this.items
      .map((shot, i) => `
        <button type="button" class="screenshot-thumb" data-shot-index="${i}" aria-label="Open screenshot ${i + 1}">
          <img src="${escapeHtml(shot.url)}" alt="Screenshot ${i + 1}" loading="lazy">
        </button>
      `)
      .join("");

    this.mountEl.innerHTML = `
      <section class="screenshots">
        <h2 class="screenshots-title">Screenshots</h2>
        <div class="screenshots-track">${thumbs}</div>
      </section>
    `;
  }

  _renderLightbox() {
    let lightbox = document.querySelector(`.${LIGHTBOX_CLASS}`);
    if (!lightbox) {
      lightbox = document.createElement("div");
      lightbox.className = LIGHTBOX_CLASS;
      lightbox.setAttribute("role", "dialog");
      lightbox.setAttribute("aria-modal", "true");
      lightbox.setAttribute("aria-label", "Screenshot viewer");
      document.body.appendChild(lightbox);
      lightbox.addEventListener("click", (e) => {
        if (e.target === lightbox || e.target.closest("[data-action=close]")) {
          this.closeLightbox();
        } else if (e.target.closest("[data-action=prev]")) {
          this.navigate(-1);
        } else if (e.target.closest("[data-action=next]")) {
          this.navigate(1);
        }
      });
      document.body.style.overflow = "hidden";
    }

    const shot = this.items[this.lightboxIndex];
    const hasPrev = this.lightboxIndex > 0;
    const hasNext = this.lightboxIndex < this.items.length - 1;

    lightbox.innerHTML = `
      <button type="button" class="lightbox-close" data-action="close" aria-label="Close">&times;</button>
      ${hasPrev ? `<button type="button" class="lightbox-nav lightbox-prev" data-action="prev" aria-label="Previous screenshot">&lsaquo;</button>` : ""}
      <figure class="lightbox-figure">
        <img src="${escapeHtml(shot.url)}" alt="Screenshot ${this.lightboxIndex + 1}">
        <figcaption>${this.lightboxIndex + 1} / ${this.items.length}</figcaption>
      </figure>
      ${hasNext ? `<button type="button" class="lightbox-nav lightbox-next" data-action="next" aria-label="Next screenshot">&rsaquo;</button>` : ""}
    `;
  }

  destroy() {
    document.removeEventListener("keydown", this._keyHandler);
    this.closeLightbox();
  }
}
