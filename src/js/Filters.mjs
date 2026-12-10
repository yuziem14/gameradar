const DEFAULT_GENRES = [
  { slug: "action", label: "Action" },
  { slug: "adventure", label: "Adventure" },
  { slug: "role-playing-games-rpg", label: "RPG" },
  { slug: "shooter", label: "FPS" },
  { slug: "indie", label: "Indie" },
  { slug: "strategy", label: "Strategy" },
  { slug: "simulation", label: "Simulation" },
  { slug: "racing", label: "Racing" },
  { slug: "sports", label: "Sports" },
  { slug: "puzzle", label: "Puzzle" },
  { slug: "platformer", label: "Platformer" },
];

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[c]));
}

export function filtersFromUrl(searchParams) {
  const params = searchParams instanceof URLSearchParams
    ? searchParams
    : new URLSearchParams(searchParams);
  return {
    minScore: Number(params.get("minScore")) || 0,
    yearFrom: params.get("yearFrom") || "",
    yearTo: params.get("yearTo") || "",
    genres: (params.get("genres") || "").split(",").map((s) => s.trim()).filter(Boolean),
  };
}

export function filtersToUrl(state) {
  const params = new URLSearchParams();
  if (state.minScore > 0) params.set("minScore", String(state.minScore));
  if (state.yearFrom) params.set("yearFrom", String(state.yearFrom));
  if (state.yearTo) params.set("yearTo", String(state.yearTo));
  if (state.genres.length > 0) params.set("genres", state.genres.join(","));
  return params;
}

export function isActive(state) {
  return (
    state.minScore > 0 ||
    Boolean(state.yearFrom) ||
    Boolean(state.yearTo) ||
    state.genres.length > 0
  );
}

export default class Filters {
  constructor(mount, { initialState = {}, onChange = null, genres = DEFAULT_GENRES, debounceMs = 350 } = {}) {
    if (!mount) throw new Error("Filters requires a mount element");
    this.mount = mount;
    this.genres = genres;
    this.onChange = onChange;
    this.debounceMs = debounceMs;
    this.state = {
      minScore: initialState.minScore ?? 0,
      yearFrom: initialState.yearFrom ?? "",
      yearTo: initialState.yearTo ?? "",
      genres: Array.isArray(initialState.genres) ? [...initialState.genres] : [],
    };

    this.scoreInput = mount.querySelector("input[name=minScore]");
    this.yearFromInput = mount.querySelector("input[name=yearFrom]");
    this.yearToInput = mount.querySelector("input[name=yearTo]");
    this.scoreDisplay = mount.querySelector("[data-score-display]");
    this.genresContainer = mount.querySelector("[data-filter-genres]");
    this.clearButton = mount.querySelector("[data-filters-action=clear]");

    this._debounceTimer = null;
    this._lastEmitted = JSON.stringify(this.state);

    this._setupYearInputs();
    this._renderGenres();
    this._hydrateInputs();
    this._bindEvents();
    this._updateScoreDisplay();
    this._updateClearButton();
  }

  getState() {
    return { ...this.state, genres: [...this.state.genres] };
  }

  setState(next, { silent = false } = {}) {
    this.state = {
      minScore: next.minScore ?? 0,
      yearFrom: next.yearFrom ?? "",
      yearTo: next.yearTo ?? "",
      genres: Array.isArray(next.genres) ? [...next.genres] : [],
    };
    this._hydrateInputs();
    this._renderGenres();
    this._updateScoreDisplay();
    this._updateClearButton();
    if (!silent) this._emit(true);
  }

  clear() {
    this.setState({ minScore: 0, yearFrom: "", yearTo: "", genres: [] });
  }

  open() {
    this.mount.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }

  close() {
    this.mount.classList.remove("is-open");
    document.body.style.overflow = "";
  }

  isOpen() {
    return this.mount.classList.contains("is-open");
  }

  _setupYearInputs() {
    const maxYear = String(new Date().getFullYear() + 1);
    if (this.yearFromInput) this.yearFromInput.max = maxYear;
    if (this.yearToInput) this.yearToInput.max = maxYear;
  }

  _hydrateInputs() {
    if (this.scoreInput) this.scoreInput.value = String(this.state.minScore);
    if (this.yearFromInput) this.yearFromInput.value = this.state.yearFrom;
    if (this.yearToInput) this.yearToInput.value = this.state.yearTo;
    const checkboxes = this.mount.querySelectorAll("input[name=genre]");
    checkboxes.forEach((cb) => { cb.checked = this.state.genres.includes(cb.value); });
  }

  _renderGenres() {
    if (!this.genresContainer) return;
    this.genresContainer.innerHTML = this.genres
      .map((g) => {
        const checked = this.state.genres.includes(g.slug) ? "checked" : "";
        return `
          <label class="filter-chip">
            <input type="checkbox" name="genre" value="${escapeHtml(g.slug)}" ${checked}>
            <span>${escapeHtml(g.label)}</span>
          </label>
        `;
      })
      .join("");
  }

  _bindEvents() {
    this.mount.addEventListener("input", (e) => {
      const target = e.target;
      const name = target.name;

      if (name === "minScore") {
        this.state.minScore = Number(target.value) || 0;
        this._updateScoreDisplay();
      } else if (name === "yearFrom") {
        this.state.yearFrom = target.value === "" ? "" : target.value;
      } else if (name === "yearTo") {
        this.state.yearTo = target.value === "" ? "" : target.value;
      } else if (name === "genre") {
        const slug = target.value;
        if (target.checked && !this.state.genres.includes(slug)) {
          this.state.genres.push(slug);
        } else if (!target.checked) {
          this.state.genres = this.state.genres.filter((s) => s !== slug);
        }
      }

      this._updateClearButton();
      this._emit();
    });

    this.mount.addEventListener("click", (e) => {
      const action = e.target.closest("[data-filters-action]")?.dataset.filtersAction;
      if (action === "clear") this.clear();
      else if (action === "close") this.close();
    });
  }

  _updateScoreDisplay() {
    if (!this.scoreDisplay) return;
    this.scoreDisplay.textContent = this.state.minScore > 0 ? `${this.state.minScore}+` : "Any";
  }

  _updateClearButton() {
    if (!this.clearButton) return;
    this.clearButton.disabled = !isActive(this.state);
  }

  _emit(immediate = false) {
    if (!this.onChange) return;
    clearTimeout(this._debounceTimer);
    const fire = () => {
      const snapshot = JSON.stringify(this.state);
      if (snapshot === this._lastEmitted) return;
      this._lastEmitted = snapshot;
      this.onChange(this.getState());
    };
    if (immediate) fire();
    else this._debounceTimer = setTimeout(fire, this.debounceMs);
  }
}
