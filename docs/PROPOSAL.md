# GameRadar: Final Project Proposal

**Author:** Yuri Ziemba \
**Course:** WDD 330: Web Frontend Development II \
**Term:** 2026 Block 06 / Final Project (Weeks 05-07)

---

## Overview

GameRadar is a web app for discovering and tracking video games. It addresses a problem I run into myself. When I hear about a game, I usually end up juggling four or five tabs: one for the catalog page, one for the trailer, one to check the Metacritic score, and another to remember where I saw the whole thing. GameRadar brings those pieces into one interface.

The app combines a game catalog (RAWG) with trailer embeds from YouTube. From a single page the user can search for a game, read its details, watch the trailer, and save it to a personal wishlist.

## Motivation

My motivation comes from two places. First, I'm a gamer. Picking what to play next usually means opening Metacritic for the score, YouTube for a trailer, a store page for the price, and some blog or forum to see if it's actually worth the time. Building a single place that collapses all of that is something I wanted as a user before I wanted it as a project.

Second, SleepOutside taught me a pattern (Vite, ES modules, template rendering, localStorage persistence), but the whole project was e-commerce. I don't want to leave this course only knowing how to rebuild a shopping cart. GameRadar lets me take the same architecture into a different domain, with messier data, no checkout to lean on, and a second API to coordinate. If the pattern holds up here, I know I actually understand it.

## Target Audience

**Primary audience:** casual to enthusiast gamers roughly aged 16 to 40, who follow new releases, enjoy browsing catalogs, and want a lightweight way to keep a wishlist without creating an account.

**Secondary audience:** players looking for a specific type of game by genre or platform, who want quick access to a trailer before deciding what to buy or install.

The app is built for people who value speed and discovery over social features. There is no login, no friends list, and no public reviews. Just the catalog, trailers, a personal wishlist, and private notes.

## Major Functions

1. **Home page with highlights.** Pulls popular and recently released games from RAWG and shows them in a featured section so the user has something to explore on landing.
2. **Keyword search.** A search input in the header that queries RAWG by game title and returns a results list.
3. **Category navigation.** Browse by genre (RPG, FPS, Indie, Strategy, and others) and by platform (PC, PS5, Xbox, Switch, and others) through dedicated links and filters.
4. **Game listing page.** Results shown as cards with cover, title, score, and platforms, with pagination or a load more button to handle large result sets.
5. **Game detail page.** Full metadata for a single game, including description, screenshots, release date, Metacritic score, genres, developer and publisher, platforms, and ESRB rating.
6. **Trailer embed.** On the detail page, a YouTube video of the game's official trailer. The video ID is cached per game to stay within the 10,000 units per day quota.
7. **Personal wishlist.** Add and remove any game from a wishlist stored in `localStorage`. A badge in the header shows the current wishlist count.
8. **Wishlist page.** Dedicated page that lists saved games with cover, title, and a remove button for each.
9. **My Review form (modal).** A form that opens in a modal from a game card or the detail page. The user records play status (Want to play, Playing, Finished, Dropped), personal score from 1 to 10, hours played, and a free text note. Everything is saved to `localStorage` and shown alongside the public Metacritic score. Since RAWG is read-only, this is where the user contributes their own layer of data on top of the public catalog.
10. **Advanced filters.** Filter the game list by minimum Metacritic score, release year, and genre combination.
11. **Inline alert messages.** Reusable feedback component for messages like "Added to wishlist", "No results found", or "YouTube quota exceeded, try again later", rendered inline in the page.
12. **Responsive mobile-first layout.** All pages are designed for phone first, with breakpoints for tablet and desktop.

## Wireframes

Mobile (360px) and desktop (1280px) variants side by side for each view. PNG exports live under `docs/wireframes/`, and the editable `.excalidraw` sources are under `docs/wireframes/src/`.

### Home
![Home wireframe](docs/wireframes/home.png)

Featured games grid, category chips (RPG, FPS, Indie, Strategy), hero CTA, and wishlist badge in the header. Mobile stacks cards vertically; desktop uses a 4-column grid.

### Listing (search results and filters)
![Listing wireframe](docs/wireframes/listing.png)

Search is the entry point. Desktop shows the filter sidebar (min Metacritic score slider, year range, genre multi-select) inline. Mobile collapses the sidebar behind a Filters button that opens as a drawer.

### Detail (metadata, trailer, My Review)
![Detail wireframe](docs/wireframes/detail.png)

Desktop uses a two-column layout: cover and screenshots on the left, metadata on the right. The Metacritic score and **My Review** sit side by side, so the user's own data shows up right next to the public score. The trailer embeds below the fold. Mobile stacks everything in a single column with the same information density.

### Wishlist
![Wishlist wireframe](docs/wireframes/wishlist.png)

Saved games with cover, title, Metacritic score, and a yellow My Review badge summarizing the user's status and personal score. Each card has a remove button. Desktop uses a 3-column grid with a sort selector; mobile stacks the same cards.

### My Review modal (opens over Detail or Wishlist)
![My Review modal wireframe](docs/wireframes/review-form-modal.png)

The app's write path. Modal fields: status (Want to play, Playing, Finished, Dropped), personal score (slider 1 to 10), hours played, and a free text note. Submit upserts the entry into `localStorage`. On mobile the modal takes near-full-screen; on desktop it is centered at about 540px wide over a faded backdrop.

## External Data

### APIs

| API | Purpose | Free tier |
|---|---|---|
| **RAWG Video Games Database** | Game catalog: metadata, images, screenshots, scores, genres, platforms, release dates. More than 500k games indexed. | 20,000 requests per month |
| **YouTube Data API v3** | Search for and embed official trailers and gameplay videos by game title. | 10,000 units per day (search = 100 units, videos.list = 1 unit) |

Both accounts and API keys are already set up and tested. YouTube Data API is enabled in a GCP project. This is my first time using Google Cloud, and that is part of the learning goal.

### Stored data (client-side only)

- **Wishlist.** An array of game objects (id, name, cover URL, score) persisted in `localStorage` under a single key.
- **My Reviews.** A map of `{ rawgGameId: { status, personalScore, hoursPlayed, note, updatedAt } }` in `localStorage`. Entries are created and edited through the My Review modal form and read when rendering the detail page and the wishlist.
- **Trailer cache.** A map of `{ rawgGameId: youtubeVideoId }` in `localStorage` so the expensive YouTube `search` call runs at most once per game per browser. Subsequent loads use the cheap `videos.list` endpoint or the embed URL directly.

No user accounts and no backend database.

## Module List

Adapting the SleepOutside architecture to this domain:

| Module | Role |
|---|---|
| `GameServices.mjs` | Thin fetch wrapper for RAWG and YouTube endpoints. Handles API keys from `.env`, error responses, and the trailer cache lookup. |
| `GameData.mjs` | Business logic for search, filtering, and sorting. Decouples the UI from the raw API response shape. |
| `GameList.mjs` | Renders the game listing: card grid, pagination or load-more, and empty state. |
| `GameDetails.mjs` | Renders the detail view: hero image, metadata panel, screenshots, trailer embed, and add-to-wishlist button. |
| `Wishlist.mjs` | Add, remove, and list operations against `localStorage`. Also manages the header badge count. |
| `ReviewForm.mjs` | Modal form for creating and editing a user's personal review (status, score, hours, note). Reads from and writes to the My Reviews store in `localStorage`. |
| `Filters.mjs` | Advanced filter panel (score, year, genre). Emits filter state to `GameList`. |
| `AlertMessage.mjs` | Reusable inline alert component with success, info, warn, and error variants. |
| `utils.mjs` | Shared helpers: `renderWithTemplate`, `loadHeaderFooter`, `getParam`, `qs`, and localStorage helpers. |

### Page entries (Vite multi-page)

- `index.html`: home
- `games/index.html`: listing with search and filters
- `games/detail.html`: game detail and trailer
- `wishlist/index.html`: saved games

## Graphic Identity

**Theme:** dark and gamer-leaning but not kitsch. Closer to a modern gaming store than to RGB neon.

### Color palette

| Role | Color | Hex |
|---|---|---|
| Background | Near-black | `#0F1116` |
| Surface (cards) | Dark gray | `#1A1D26` |
| Primary accent | Electric cyan | `#22D3EE` |
| Secondary accent | Magenta | `#F472B6` |
| Text primary | Off-white | `#E6E7EB` |
| Text muted | Gray | `#9CA3AF` |
| Success / Warn / Error | `#10B981` / `#F59E0B` / `#EF4444` |

### Typography

- **Headings:** *Space Grotesk*, geometric and modern with a slightly technical feel.
- **Body:** *Inter*, highly legible for metadata-heavy pages.
- **Monospace (scores, release dates):** *JetBrains Mono*.

### App icon

A stylized radar sweep arc overlaid on a game controller D-pad silhouette, rendered in cyan on near-black. The idea is to communicate "discovery + games" in one glyph. The favicon version simplifies down to just the radar arc.

### Interaction details

- Card hover: lift (translateY -2px) with a glow on the border using the primary accent.
- Trailer thumbnail on the detail page: play-icon overlay with a scale transition on hover.
- Modal open: fade and scale-in over 200ms.
- Light mode toggle is considered a stretch goal. The default theme is dark.

## Timeline

| Week | Deliverables |
|---|---|
| **Week 5** | Project setup (Vite, `.env`, folder structure). `GameServices.mjs` with both APIs returning data. Home page with featured games. Listing page with working keyword search. Header and footer partials. Basic styling baseline. |
| **Week 6** | Game detail page with full metadata. Trailer embed with cache. Wishlist add/remove with badge. Wishlist page. My Review modal form (validation, save, edit, surface on detail and wishlist). First responsive pass. Alert message component in place. |
| **Week 7** | Advanced filters (score, year, genre). Error handling and empty states polished. Responsive final pass (mobile, tablet, desktop). Visual polish, transitions, and final icon. Final QA, README, and deployment. Stretch goal: light mode toggle if time permits. |

## Project Planning

**Trello board:** <https://trello.com/b/rSREpXpM/gameradar-wdd330-2026-block-06>

The board is organized by Week 5, Week 6, and Week 7 columns plus a Backlog and a Done column.

Initial card buckets I'm planning:

- Setup and infra (Vite, env, folder scaffolding, header/footer partials)
- RAWG integration (service, data layer, listing, detail)
- YouTube integration (search, cache, embed)
- Wishlist (storage, badge, page, interactions)
- UI components (ReviewForm modal, Filters, AlertMessage)
- Styling (palette, typography, responsive breakpoints, transitions)
- Polish and QA (error states, empty states, 404, deployment)

I plan to keep the board living, adding cards as I discover sub-tasks and moving scope to Backlog if it won't fit in three weeks.

## Challenges

1. **YouTube quota management.** A `search` call costs 100 units out of 10,000 daily. Without caching, 100 game detail views would exhaust the day's quota. The trailer-cache strategy (one search per game, ever, per browser) is mandatory and not optional.
2. **First time using GCP.** Credentials, API key restrictions, quota dashboards, and billing (even on free tier) are all new to me. Debugging a 403 from YouTube could point to the key, the referrer restriction, or the quota, so I'll need to learn to tell those apart quickly.
3. **Inconsistent data from RAWG.** Not every game has a trailer on YouTube, a complete description, or a full screenshot set. The UI has to degrade gracefully by hiding missing sections, showing placeholders, and never rendering an empty box.
4. **Scope versus a three-week solo timeline.** It's tempting to overpromise on filters, dark mode, and animations. The core flow (search, detail, trailer, wishlist) needs to be solid before any polish goes on top.
5. **Architectural reuse versus adaptation.** The SleepOutside pattern maps cleanly onto Services, List, Details, and Storage, but the checkout pipeline doesn't apply here and the data shapes are richer (nested genres, platforms, screenshots). I need to adapt the pattern instead of forcing it.
6. **Development rate-limit burn.** RAWG's 20k per month is generous but testing a filter grid with lots of hot-reload cycles can eat requests fast. I'll cache responses in memory during development and use fixture data where possible.
