const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type=\"hidden\"])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex=\"-1\"])",
].join(", ");

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[c]));
}

export default class Modal {
  constructor({
    title = "",
    content = "",
    closeOnBackdrop = true,
    onClose = null,
    onOpen = null,
    labelledBy = null,
  } = {}) {
    this.title = title;
    this.content = content;
    this.closeOnBackdrop = closeOnBackdrop;
    this.onClose = onClose;
    this.onOpen = onOpen;
    this.labelledBy = labelledBy;
    this.isOpen = false;
    this.element = null;
    this._previouslyFocused = null;
    this._keyHandler = this._handleDocumentKeydown.bind(this);
  }

  open() {
    if (this.isOpen) return;
    this._previouslyFocused = document.activeElement;
    this._render();
    document.addEventListener("keydown", this._keyHandler);
    document.body.style.overflow = "hidden";
    this._focusFirst();
    this.isOpen = true;
    if (this.onOpen) this.onOpen(this);
  }

  close() {
    if (!this.isOpen) return;
    this.element?.remove();
    this.element = null;
    document.removeEventListener("keydown", this._keyHandler);
    document.body.style.overflow = "";
    if (this._previouslyFocused?.focus) {
      try { this._previouslyFocused.focus(); } catch { /* ignore */ }
    }
    this.isOpen = false;
    if (this.onClose) this.onClose(this);
  }

  setContent(content) {
    this.content = content;
    if (this.isOpen && this.element) {
      const body = this.element.querySelector(".modal-body");
      if (body) this._renderBody(body);
    }
  }

  setTitle(title) {
    this.title = title;
    if (this.isOpen && this.element) {
      const titleEl = this.element.querySelector(".modal-title");
      if (titleEl) titleEl.textContent = title;
    }
  }

  _render() {
    this.element = document.createElement("div");
    this.element.className = "modal";
    this.element.setAttribute("role", "dialog");
    this.element.setAttribute("aria-modal", "true");
    if (this.labelledBy) {
      this.element.setAttribute("aria-labelledby", this.labelledBy);
    } else if (this.title) {
      this.element.setAttribute("aria-label", this.title);
    }

    const titleHtml = this.title
      ? `<h2 class="modal-title">${escapeHtml(this.title)}</h2>`
      : "";

    this.element.innerHTML = `
      <div class="modal-backdrop" data-modal-dismiss></div>
      <div class="modal-panel" role="document" tabindex="-1">
        <header class="modal-header">
          ${titleHtml}
          <button type="button" class="modal-close" data-modal-dismiss aria-label="Close dialog">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="6" y1="6" x2="18" y2="18"></line>
              <line x1="6" y1="18" x2="18" y2="6"></line>
            </svg>
          </button>
        </header>
        <div class="modal-body"></div>
      </div>
    `;

    this._renderBody(this.element.querySelector(".modal-body"));

    this.element.addEventListener("click", (e) => {
      const dismiss = e.target.closest("[data-modal-dismiss]");
      if (!dismiss) return;
      if (dismiss.classList.contains("modal-backdrop") && !this.closeOnBackdrop) return;
      this.close();
    });

    this.element.addEventListener("keydown", (e) => {
      if (e.key === "Tab") this._handleTab(e);
    });

    document.body.appendChild(this.element);
  }

  _renderBody(bodyEl) {
    if (typeof this.content === "string") {
      bodyEl.innerHTML = this.content;
    } else if (this.content instanceof Element) {
      bodyEl.innerHTML = "";
      bodyEl.appendChild(this.content);
    } else if (typeof this.content === "function") {
      const result = this.content();
      if (typeof result === "string") bodyEl.innerHTML = result;
      else if (result instanceof Element) {
        bodyEl.innerHTML = "";
        bodyEl.appendChild(result);
      }
    } else {
      bodyEl.innerHTML = "";
    }
  }

  _handleDocumentKeydown(e) {
    if (e.key === "Escape") {
      e.preventDefault();
      this.close();
    }
  }

  _handleTab(e) {
    const focusables = this._getFocusables();
    if (focusables.length === 0) {
      e.preventDefault();
      this.element.querySelector(".modal-panel")?.focus();
      return;
    }
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;

    if (e.shiftKey && active === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  }

  _getFocusables() {
    return Array.from(this.element.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
      (el) => el.offsetParent !== null || el === document.activeElement
    );
  }

  _focusFirst() {
    const focusables = this._getFocusables();
    if (focusables.length > 0) focusables[0].focus();
    else this.element.querySelector(".modal-panel")?.focus();
  }
}
