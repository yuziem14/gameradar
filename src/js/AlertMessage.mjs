const ICONS = {
  success: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="8 12 11 15 16 9"/></svg>`,
  info: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
  warn: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
  error: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`,
};

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[c]));
}

export default class AlertMessage {
  constructor({ mountId = "alerts-container", defaultTimeout = 4000 } = {}) {
    this.mountId = mountId;
    this.defaultTimeout = defaultTimeout;
  }

  _ensureMount() {
    let el = document.getElementById(this.mountId);
    if (!el) {
      el = document.createElement("div");
      el.id = this.mountId;
      el.className = "alerts-container";
      el.setAttribute("role", "region");
      el.setAttribute("aria-live", "polite");
      el.setAttribute("aria-label", "Notifications");
      document.body.appendChild(el);
    }
    return el;
  }

  show(type, message, timeout = this.defaultTimeout) {
    const validType = ["success", "info", "warn", "error"].includes(type) ? type : "info";
    const mount = this._ensureMount();
    const alert = document.createElement("div");
    alert.className = `alert alert-${validType}`;
    alert.setAttribute("role", validType === "error" ? "alert" : "status");
    alert.innerHTML = `
      <span class="alert-icon" aria-hidden="true">${ICONS[validType]}</span>
      <p class="alert-message">${escapeHtml(message)}</p>
      <button type="button" class="alert-close" aria-label="Dismiss">
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="6" y1="6" x2="18" y2="18"></line>
          <line x1="6" y1="18" x2="18" y2="6"></line>
        </svg>
      </button>
    `;
    mount.appendChild(alert);

    let dismissed = false;
    const dismiss = () => {
      if (dismissed) return;
      dismissed = true;
      alert.classList.add("is-leaving");
      setTimeout(() => alert.remove(), 180);
    };

    alert.querySelector(".alert-close").addEventListener("click", dismiss);
    if (timeout > 0) setTimeout(dismiss, timeout);

    return dismiss;
  }

  success(message, timeout) { return this.show("success", message, timeout); }
  info(message, timeout) { return this.show("info", message, timeout); }
  warn(message, timeout) { return this.show("warn", message, timeout); }
  error(message, timeout) { return this.show("error", message, timeout); }
}
