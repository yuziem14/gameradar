# GameRadar

**Author:** Yuri Ziemba
**Course:** WDD 330, Web Frontend Development II
**Term:** 2026 Block 06, Final Project (Weeks 05 to 07)

A web app for discovering and tracking video games. Combines the RAWG game catalog with YouTube trailer embeds. Users can search a large catalog, read game details, watch trailers, save a personal wishlist, and keep private notes with a "My Review" form. No login, no backend, state persists in `localStorage`.

## Features

- **Home** with featured games and genre category chips.
- **Listing** with keyword search, pagination, and a filter panel (min Metacritic score, release year range, genre multi-select). URL params drive state so results are shareable.
- **Detail page** with cover, metadata, screenshots gallery (lightbox + keyboard navigation), and trailer embed.
- **Trailer** resolved via YouTube and cached in `localStorage` so each game triggers at most one search per browser.
- **Wishlist** stored in `localStorage` with a live badge in the header.
- **My Review** modal form (status, personal score, hours played, note) persisted per game.
- **Toast alerts** for success, info, warn, and error feedback.
- **Responsive layout** from 320px to desktop. Dark theme with cyan + magenta accents.
- **Custom 404 page** with search and quick links.

## Stack

- [Vite 6](https://vitejs.dev/) multi-page build with `root: src/`
- Vanilla ES modules (`.mjs`) with class-based components
- Nested CSS per module, no framework
- Google Fonts: Inter (body), Space Grotesk (headings), JetBrains Mono (numeric)

## Project structure

```
src/
├── index.html              # Home
├── 404.html                # Not found
├── games/
│   ├── index.html          # Listing + filters
│   └── detail.html         # Game detail
├── wishlist/index.html
├── js/
│   ├── GameServices.mjs    # RAWG + YouTube client (class)
│   ├── GameData.mjs        # Normalization layer (class, DI)
│   ├── GameList.mjs
│   ├── GameDetails.mjs
│   ├── Screenshots.mjs
│   ├── Trailer.mjs
│   ├── Wishlist.mjs        # localStorage store
│   ├── Reviews.mjs         # localStorage store
│   ├── ReviewForm.mjs      # uses Modal
│   ├── Modal.mjs           # reusable primitive
│   ├── AlertMessage.mjs    # toast notifications
│   ├── Filters.mjs
│   ├── errorMessages.mjs   # userMessage(err)
│   ├── utils.mjs           # qs, getParam, renderWithTemplate, loadHeaderFooter, ...
│   ├── main.js             # Home entry
│   ├── listing.js
│   ├── detail.js
│   ├── wishlist.js
│   └── 404.js
├── css/                    # Nested CSS per module (variables, base, header, ...)
└── public/
    ├── icon.svg            # Favicon
    └── partials/
        ├── header.html
        └── footer.html
```

## Local setup

Requires Node 18+ and npm.

```bash
# Install deps
npm install

# Copy env sample and fill in your keys
cp .env.sample .env
# Edit .env with your VITE_RAWG_KEY and VITE_YOUTUBE_KEY

# Start the dev server
npm run dev

# Build for production
npm run build

# Preview the production build locally
npm run preview

# Lint and format
npm run lint
npm run lint:fix
npm run format
```

Open `http://localhost:5173/` after `npm run dev`.

## Environment variables

Both keys are required and must use the `VITE_` prefix so Vite inlines them into the client bundle at build time.

| Variable | Purpose | How to get it |
|---|---|---|
| `VITE_RAWG_KEY` | RAWG API key for the game catalog | Sign up at [rawg.io/apidocs](https://rawg.io/apidocs) (free, 20,000 requests per month) |
| `VITE_YOUTUBE_KEY` | YouTube Data API v3 key for trailer search | Create a project in Google Cloud Console, enable the YouTube Data API v3, create an API key (free, 10,000 units per day) |

## Scripts

- `npm run dev` starts the Vite dev server with HMR.
- `npm run build` builds to `dist/` with multi-page entries (home, listing, detail, wishlist, 404).
- `npm run preview` serves the built output locally.
- `npm run lint` runs ESLint. `npm run lint:fix` autofixes.
- `npm run format` runs Prettier across the project.

## Deployment

The app is a static site. Any static host works. Recommended: **Render.com**.

1. Push to a public GitHub repo.
2. In Render, create a new Static Site.
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Add environment variables `VITE_RAWG_KEY` and `VITE_YOUTUBE_KEY` in the Render dashboard.
6. Add a Rewrite rule so unknown paths serve `/404.html` (Source: `/*`, Destination: `/404.html`, Action: Rewrite). Keep this rule last.
7. Restrict the YouTube API key to the deployed origin as an HTTP referrer in Google Cloud Console once the URL is live.

## API attribution

- Game data from [RAWG](https://rawg.io/).
- Trailers from [YouTube](https://developers.google.com/youtube/).

## Known limitations

- **No cross-tab sync.** Opening the app in two tabs and modifying the wishlist in one does not update the other. Easy fix later with the `storage` event.
- **Trailer availability depends on YouTube.** Some obscure games have no official trailer. The negative result is cached so the next visit does not re-burn the 100-unit quota.
- **No authentication.** All state is in `localStorage`, scoped to one browser on one device.
- **Filters do not clear when the search submits from the header.** Submitting a new search via the header navigates with only the new `q`, dropping `minScore`, `genres`, etc. Intentional for v1 to keep the header search simple.
- **RAWG descriptions are inserted as HTML.** RAWG is a curated source so the trust level is acceptable here, but a sanitizer would be the right move before accepting user-contributed content.

## Credits

Architecture adapted from the SleepOutside project built during WDD 330. The class-based components and `utils.mjs` helpers follow that course pattern. The domain, data sources, and feature set are specific to GameRadar.
