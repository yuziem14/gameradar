function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[c]));
}

function embedUrl(videoId) {
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?rel=0`;
}

export default class Trailer {
  constructor(mountEl) {
    if (!mountEl) throw new Error("Trailer requires a mount element");
    this.mountEl = mountEl;
    this.state = { kind: "idle" };
  }

  setLoading() {
    this.state = { kind: "loading" };
    this.render();
  }

  setVideoId(videoId) {
    this.state = { kind: "ready", videoId };
    this.render();
  }

  setNoTrailer() {
    this.state = { kind: "none" };
    this.render();
  }

  setError(error) {
    this.state = { kind: "error", error };
    this.render();
  }

  render() {
    switch (this.state.kind) {
      case "loading":
        this.mountEl.innerHTML = `
          <section class="trailer">
            <h2 class="trailer-title">Trailer</h2>
            <div class="trailer-placeholder">
              <p>Searching YouTube for an official trailer...</p>
            </div>
          </section>
        `;
        break;

      case "ready":
        this.mountEl.innerHTML = `
          <section class="trailer">
            <h2 class="trailer-title">Trailer</h2>
            <div class="trailer-frame">
              <iframe
                src="${embedUrl(this.state.videoId)}"
                title="Game trailer"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowfullscreen
                loading="lazy"
              ></iframe>
            </div>
          </section>
        `;
        break;

      case "none":
        this.mountEl.innerHTML = `
          <section class="trailer">
            <h2 class="trailer-title">Trailer</h2>
            <div class="trailer-placeholder">
              <svg class="trailer-placeholder-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M3 3l18 18"></path>
                <path d="M5 8v11a2 2 0 0 0 2 2h11l-2-2H7V10"></path>
                <path d="M21 16V5a2 2 0 0 0-2-2H8l2 2h9v9"></path>
                <path d="M10 10l6 4-2 1"></path>
              </svg>
              <p>No official trailer found for this game.</p>
            </div>
          </section>
        `;
        break;

      case "error":
        this.mountEl.innerHTML = `
          <section class="trailer">
            <h2 class="trailer-title">Trailer</h2>
            <div class="trailer-placeholder trailer-placeholder-error">
              <p>Couldn't load the trailer right now. Try again later.</p>
              <small>${escapeHtml(this.state.error?.message || "")}</small>
            </div>
          </section>
        `;
        break;

      default:
        this.mountEl.innerHTML = "";
    }
  }
}
