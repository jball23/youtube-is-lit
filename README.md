# YT Search — Jack Henry Interview Demo

A YouTube video search module built with **Vite 8** and **Lit 3**. Search YouTube, sort results, toggle grid/list view, bookmark videos for later, and switch themes — all persisted across sessions and deep-linkable via URL params.

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Add your YouTube Data API v3 key
cp .env.example .env
# edit .env and set VITE_YOUTUBE_API_KEY=<your key>

# 3. Start the dev server
npm run dev

# 4. Production build
npm run build
npm run preview
```

A YouTube Data API v3 key is required. Enable the **YouTube Data API v3** in the [Google Cloud Console](https://console.cloud.google.com/) and create an API key restricted to the YouTube Data API.

---

## Features

| Feature | Detail |
|---|---|
| **Search** | Debounced input (400 ms), recent-search history dropdown, keyboard nav |
| **Sort** | Relevance / Date / Rating — roving-tabindex radio group |
| **Pagination** | Previous / Next via YouTube API `pageToken` |
| **Grid / List view** | Toggle persists within the session |
| **Bookmarks** | Add and remove bookmarks; persisted to `localStorage` |
| **Dark / Light theme** | CSS custom properties; respects `prefers-color-scheme` on first visit |
| **URL state** | `?q=&sort=&view=` — paste a search URL and it restores immediately |
| **Keyboard shortcuts** | `/` → focus search input, `b` → jump to Bookmarks tab |
| **Lazy thumbnails** | `IntersectionObserver` + `loading="lazy"` — zero off-screen requests |
| **Skeleton loading** | CSS shimmer placeholders while results load |
| **Concurrent request safety** | `AbortController` cancels in-flight fetches on new searches |

---

## Tech Stack

| Layer | Choice | Why |
|---|---|---|
| Build | Vite 8 | Zero-config, instant HMR, native ESM |
| UI | Lit 3 | Tiny (~6 kB), standards-based Web Components |
| Language | JavaScript + JSDoc | Matches Jack Henry's workflow; full IDE type safety via `checkJs` |
| State | Lit Context + Reactive Controllers | No external library; patterns are idiomatic Lit |
| Styling | CSS Custom Properties + Shadow DOM | Theme switching without a CSS-in-JS runtime |

---

## Project Structure

```
src/
  components/
    primitives/   # yt-bookmark-button, yt-loading-skeleton, yt-error-message, yt-empty-state
    display/      # yt-video-card, yt-video-list-item, yt-video-grid
    controls/     # yt-search-bar, yt-sort-controls, yt-view-toggle, yt-nav-tabs, yt-theme-toggle
    views/        # yt-search-view, yt-bookmarks-view
    shell/        # yt-app (root)
  context/        # bookmarks-context.js, theme-context.js
  controllers/    # YouTubeSearch, Bookmarks, SearchHistory, Theme, UrlState
  services/       # youtube-api-service.js, local-storage-service.js
  types/          # youtube.types.js, app.types.js
  styles/         # tokens.css (CSS custom property design tokens)
```

---

## Architectural Decisions

See [ARCHITECTURE.md](./ARCHITECTURE.md) for the full ADR covering:

- Why JavaScript + JSDoc instead of TypeScript
- Why Lit Context + Reactive Controllers instead of a state library
- Component tree and data flow
- Performance strategy (AbortController, IntersectionObserver, pagination)
- Security (XSS prevention, Content Security Policy notes)
- Accessibility approach (ARIA patterns, keyboard navigation, focus management)

---

## AI Assistance

See [AI-LOG.md](./AI-LOG.md) for a full log of how AI tooling was used during development.
