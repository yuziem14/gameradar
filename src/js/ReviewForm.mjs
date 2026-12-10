import Modal from "./Modal.mjs";

const STATUS_OPTIONS = [
  { value: "want", label: "Want to play" },
  { value: "playing", label: "Playing" },
  { value: "finished", label: "Finished" },
  { value: "dropped", label: "Dropped" },
];

const NOTE_MAX = 500;

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[c]));
}

export default class ReviewForm {
  constructor(game, { initialValues = {}, onSubmit = null, onCancel = null } = {}) {
    this.game = game;
    this.values = {
      status: initialValues.status ?? "",
      personalScore: initialValues.personalScore ?? 7,
      hoursPlayed: initialValues.hoursPlayed ?? 0,
      note: initialValues.note ?? "",
    };
    this.onSubmit = onSubmit;
    this.onCancel = onCancel;
    this.modal = null;
    this.formEl = null;
    this._cancelFired = false;
  }

  open() {
    this.modal = new Modal({
      title: "My Review",
      content: () => this._template(),
      onClose: () => {
        if (!this._cancelFired && this.onCancel) this.onCancel();
      },
    });
    this.modal.open();
    this._bindEvents();
    this._validate();
  }

  close() {
    this.modal?.close();
  }

  _template() {
    const statusOptionsHtml = STATUS_OPTIONS.map(
      (opt) => `
        <option value="${opt.value}"${opt.value === this.values.status ? " selected" : ""}>
          ${opt.label}
        </option>
      `
    ).join("");

    return `
      <form class="review-form" novalidate>
        <p class="review-form-subtitle">${escapeHtml(this.game.name)}</p>

        <div class="review-field">
          <label for="review-status">Play status</label>
          <select id="review-status" name="status" required>
            <option value="">Choose...</option>
            ${statusOptionsHtml}
          </select>
          <p class="review-error" data-error-for="status"></p>
        </div>

        <div class="review-field">
          <label for="review-score">
            Your score
            <span class="review-field-value" data-score-display>${this.values.personalScore} / 10</span>
          </label>
          <input type="range" id="review-score" name="personalScore" min="1" max="10" step="1" value="${this.values.personalScore}">
        </div>

        <div class="review-field">
          <label for="review-hours">Hours played</label>
          <input type="number" id="review-hours" name="hoursPlayed" min="0" step="1" value="${this.values.hoursPlayed}" inputmode="numeric">
          <p class="review-error" data-error-for="hoursPlayed"></p>
        </div>

        <div class="review-field">
          <label for="review-note">Note (optional)</label>
          <textarea id="review-note" name="note" rows="4" maxlength="${NOTE_MAX}">${escapeHtml(this.values.note)}</textarea>
          <p class="review-field-hint"><span data-count>${this.values.note.length}</span> / ${NOTE_MAX}</p>
        </div>

        <div class="review-form-actions">
          <button type="button" class="btn btn-ghost" data-action="cancel">Cancel</button>
          <button type="submit" class="btn btn-primary" data-action="save">Save review</button>
        </div>
      </form>
    `;
  }

  _bindEvents() {
    const modalEl = this.modal.element;
    this.formEl = modalEl.querySelector(".review-form");
    if (!this.formEl) return;

    this.formEl.addEventListener("input", (e) => this._onInput(e));
    this.formEl.addEventListener("submit", (e) => this._onSubmit(e));

    this.formEl.querySelector("[data-action=cancel]").addEventListener("click", () => {
      this._cancelFired = true;
      if (this.onCancel) this.onCancel();
      this.close();
    });
  }

  _onInput(e) {
    const target = e.target;
    const name = target.name;
    if (name === "status") {
      this.values.status = target.value;
    } else if (name === "personalScore") {
      this.values.personalScore = Number(target.value);
      const display = this.formEl.querySelector("[data-score-display]");
      if (display) display.textContent = `${this.values.personalScore} / 10`;
    } else if (name === "hoursPlayed") {
      this.values.hoursPlayed = target.value === "" ? "" : Number(target.value);
    } else if (name === "note") {
      this.values.note = target.value;
      const counter = this.formEl.querySelector("[data-count]");
      if (counter) counter.textContent = this.values.note.length;
    }
    this._validate();
  }

  _onSubmit(e) {
    e.preventDefault();
    if (!this._validate({ showAll: true })) return;
    const payload = {
      status: this.values.status,
      personalScore: this.values.personalScore,
      hoursPlayed: Number(this.values.hoursPlayed) || 0,
      note: this.values.note.trim(),
    };
    this._cancelFired = true;
    if (this.onSubmit) this.onSubmit(payload);
    this.close();
  }

  _validate({ showAll = false } = {}) {
    const errors = {};

    if (!this.values.status) {
      errors.status = "Choose a play status";
    }

    const hours = Number(this.values.hoursPlayed);
    if (this.values.hoursPlayed === "" || Number.isNaN(hours)) {
      errors.hoursPlayed = "Enter a number";
    } else if (hours < 0) {
      errors.hoursPlayed = "Must be 0 or greater";
    }

    const touchedFields = showAll
      ? Object.keys(errors)
      : Object.keys(errors).filter((f) => this._wasTouched(f));

    for (const field of ["status", "hoursPlayed"]) {
      const errEl = this.formEl.querySelector(`[data-error-for="${field}"]`);
      if (!errEl) continue;
      errEl.textContent = touchedFields.includes(field) ? errors[field] : "";
    }

    const submitBtn = this.formEl.querySelector("[data-action=save]");
    const isValid = Object.keys(errors).length === 0;
    if (submitBtn) submitBtn.disabled = !isValid;

    return isValid;
  }

  _wasTouched(field) {
    if (field === "status") return this.values.status !== "";
    if (field === "hoursPlayed") {
      const raw = String(this.values.hoursPlayed);
      return raw !== "" && raw !== "0";
    }
    return true;
  }
}
