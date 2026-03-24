# Architecture Decision Record
## YouTube Search Module — Jack Henry Interview Demo

---

## Language: JavaScript + JSDoc (not TypeScript)

**Decision:** Use `.js` files with `// @ts-check` and JSDoc annotations throughout.

**Rationale:**
- Jack Henry uses JavaScript with JSDoc for typing in their day-to-day work — this project mirrors that workflow exactly
- JSDoc `@typedef`, `@type`, `@param`, and `@returns` provide full IDE type checking via the TypeScript engine without requiring a compile step
- `tsconfig.json` is present with `"checkJs": true, "allowJs": true, "strict": true, "noEmit": true` — this gives the same red squiggles and autocomplete as TypeScript with zero build-time overhead
- ESNext features (optional chaining, nullish coalescing, `structuredClone`, top-level await, private class fields) are used freely; Vite handles browser targeting

**Trade-offs accepted:**
- Generic type constraints are more verbose in JSDoc than in TypeScript (e.g. `@template T` vs `<T>`)
- Some advanced TypeScript patterns (conditional types, mapped types) are unavailable — none were needed here

---

## State Management: Lit Context + Reactive Controllers

**Decision:** No external state library. Use Lit's built-in patterns exclusively.

### Reactive Controllers

Reactive Controllers encapsulate stateful logic and side effects outside the component class. Each controller:
- Receives a `host` reference (the Lit element) in its constructor
- Calls `host.addController(this)` to hook into the element's lifecycle
- Calls `host.requestUpdate()` when its own state changes
- Contains zero rendering logic — it only manages state

This is analogous to React hooks or Vue composables, but built on Web Component lifecycle callbacks.

**Controllers used in this project:**

| Controller | Responsibility |
|---|---|
| `YouTubeSearchController` | YouTube API calls, AbortController management, pagination tokens |
| `BookmarksController` | Bookmark CRUD, localStorage sync, context notification |
| `SearchHistoryController` | Recent queries list, capped at 10, stored in localStorage |
| `ThemeController` | Theme preference, localStorage persistence, `data-theme` attribute on `<html>` |
| `UrlStateController` | Reads/writes `URLSearchParams`, listens to `popstate` |

### Lit Context

Lit Context provides a dependency-injection-style mechanism for sharing state across the component tree without prop drilling and without tight coupling.

**Context channels used:**

| Context | Provider | Consumers |
|---|---|---|
| `BookmarksContext` | `yt-app` | `yt-search-view`, `yt-bookmarks-view` |
| `ThemeContext` | `yt-app` | `yt-theme-toggle` |

**Why this achieves decoupling:**
`yt-search-view` and `yt-bookmarks-view` never import each other. Both consume the same `BookmarksContext`. When `BookmarksController` (inside `yt-app`) updates bookmarks, it updates the context value. Both views re-render independently. This is the pattern that supports the "Live Evolution" challenge requirement — adding a "Clear All" button only requires updating the context provider in `yt-app`.

---

## Component Architecture

```
yt-app  (context provider, keyboard shortcuts, theme)
│
├── yt-nav-tabs             role="tablist"
├── yt-theme-toggle         aria-label reflects current state
│
├── yt-search-view          [panel: search]
│   ├── yt-search-bar       debounced, history dropdown
│   ├── yt-sort-controls    role="radiogroup"
│   ├── yt-view-toggle      aria-pressed on each button
│   └── yt-video-grid       viewMode-aware container
│       ├── yt-loading-skeleton  (during fetch)
│       ├── yt-error-message     (on API error)
│       ├── yt-empty-state       (zero results)
│       ├── yt-video-card        (grid mode)
│       └── yt-video-list-item   (list mode)
│           └── yt-bookmark-button  aria-pressed, custom event
│
└── yt-bookmarks-view       [panel: bookmarks]
    ├── yt-view-toggle       (same component, reused)
    └── yt-video-grid        (same component, reused)
        ├── yt-empty-state
        ├── yt-video-card
        └── yt-video-list-item
            └── yt-bookmark-button
```

### Component Layers

| Layer | Components | Rule |
|---|---|---|
| Shell | `yt-app` | One per app; owns context providers and global event listeners |
| Views | `yt-search-view`, `yt-bookmarks-view` | Own Reactive Controllers; compose display + control components |
| Display | `yt-video-grid`, `yt-video-card`, `yt-video-list-item` | Receive data as properties; fire events upward; no direct API calls |
| Controls | `yt-search-bar`, `yt-sort-controls`, `yt-view-toggle`, `yt-nav-tabs`, `yt-theme-toggle` | Pure UI; fire typed custom events; no side effects |
| Primitives | `yt-bookmark-button`, `yt-loading-skeleton`, `yt-error-message`, `yt-empty-state` | Single-responsibility; highly reusable |

---

## Data Flow

```
User types query
    → yt-search-bar fires yt-search-submit (CustomEvent<{query: string}>)
        → yt-search-view handles event
            → YouTubeSearchController.search(query)
                → AbortController cancels previous request
                → youtube-api-service.searchVideos() → fetch()
                → youtube-api-service.fetchVideoStatistics() → fetch()
                → controller updates results, isLoading, errorMessage
                → host.requestUpdate()
            → yt-search-view re-renders with new results
                → yt-video-grid receives updated videos array
                    → yt-video-card / yt-video-list-item render each video

User clicks bookmark
    → yt-bookmark-button fires yt-bookmark-toggle (CustomEvent<{videoId: string}>)
        → yt-video-card / yt-video-list-item bubbles event up
            → yt-search-view handles event
                → BookmarksController.toggleBookmark(video)
                    → updates localStorage
                    → updates BookmarksContext value
                        → yt-search-view re-renders (bookmark state updated)
                        → yt-bookmarks-view re-renders (list updated)
```

---

## Performance Strategy

### 1. AbortController (concurrent request cancellation)
Every call to `YouTubeSearchController.search()` first calls `this.abortController.abort()` before creating a new `AbortController`. This ensures:
- No race conditions between rapid-fire searches
- No wasted YouTube API quota on stale requests
- No stale results painting over fresh ones

The `AbortSignal` is threaded through `youtube-api-service.js` into each `fetch()` call.

### 2. IntersectionObserver (lazy image loading)
`yt-video-card` and `yt-video-list-item` do not set `src` on their `<img>` elements immediately. Each card creates an `IntersectionObserver` in `connectedCallback`. When the card enters the viewport (with a 100px root margin), the observer sets `src` and disconnects. This means 50 cards in the DOM result in only the visible ~6–8 images loading initially.

### 3. Pagination
Results are fetched one page at a time (default 12 items). The YouTube API returns `nextPageToken` and `prevPageToken`. Only the current page is rendered at any time, keeping the DOM lean.

### 4. Skeleton loading
During any fetch, `yt-video-grid` renders `yt-loading-skeleton` instead of empty space. This prevents cumulative layout shift and gives users immediate visual feedback.

---

## Security: XSS Prevention

All content derived from the YouTube API is rendered exclusively through:
1. **Lit's `html` template literals** — auto-escapes interpolated values; no raw HTML injection possible
2. **`.textContent` assignment** — when setting DOM properties directly in vanilla JS
3. **`<a href>` attribute binding** — Lit escapes attribute values; YouTube video URLs are validated to start with `https://www.youtube.com/watch?v=` before use

**Never used:** `innerHTML`, `insertAdjacentHTML`, `document.write`, or `eval`.

---

## Accessibility Strategy

| Pattern | Implementation |
|---|---|
| Tab navigation | Logical source order; all interactive elements reachable by keyboard |
| Tab panels | `role="tablist"`, `role="tab"`, `role="tabpanel"`, `aria-selected`, `aria-controls` |
| Sort controls | `role="radiogroup"`, `role="radio"`, `aria-checked` |
| Toggle buttons | `aria-pressed` on view toggle and bookmark button |
| Live regions | `yt-error-message` uses `role="alert"`; loading state uses `aria-live="polite"` |
| Focus management | On tab switch, focus moves to the newly active panel's first interactive element or heading |
| Image alt text | Video thumbnails use the video title as `alt` text |
| Keyboard shortcuts | `/` and `b` shortcuts are documented in a visually-hidden help text; do not conflict with browser defaults in input context |

---

## File & Folder Structure

```
/
├── index.html
├── .env.example
├── vite.config.js
├── tsconfig.json              ← checkJs only, noEmit
├── package.json
├── PRD.md
├── ARCHITECTURE.md
├── README.md                  ← setup + ADR (generated in Phase 13)
├── AI-LOG.md                  ← AI usage disclosure (generated in Phase 13)
└── src/
    ├── index.js               ← entry point; imports yt-app
    ├── styles/
    │   └── tokens.css         ← all CSS custom properties
    ├── types/
    │   ├── youtube.types.js   ← @typedef for YouTube API shapes
    │   └── app.types.js       ← @typedef + enum consts for app domain
    ├── services/
    │   ├── youtube-api-service.js
    │   └── local-storage-service.js
    ├── controllers/
    │   ├── youtube-search-controller.js
    │   ├── bookmarks-controller.js
    │   ├── search-history-controller.js
    │   ├── theme-controller.js
    │   └── url-state-controller.js
    ├── context/
    │   ├── bookmarks-context.js
    │   └── theme-context.js
    └── components/
        ├── primitives/
        │   ├── yt-bookmark-button.js
        │   ├── yt-loading-skeleton.js
        │   ├── yt-error-message.js
        │   └── yt-empty-state.js
        ├── display/
        │   ├── yt-video-card.js
        │   ├── yt-video-list-item.js
        │   └── yt-video-grid.js
        ├── controls/
        │   ├── yt-search-bar.js
        │   ├── yt-sort-controls.js
        │   ├── yt-view-toggle.js
        │   ├── yt-nav-tabs.js
        │   └── yt-theme-toggle.js
        ├── views/
        │   ├── yt-search-view.js
        │   └── yt-bookmarks-view.js
        └── shell/
            └── yt-app.js
```

---

## Coding Standards

### Every source file
```js
// @ts-check
```
First line of every `.js` file. Enables TypeScript engine type checking.

### Naming conventions
- **No abbreviations.** Use `videoIdentifier` not `vid`, `searchQuery` not `q`, `hostElement` not `el`.
- **Custom elements:** `yt-` prefix, kebab-case (`yt-video-card`)
- **Classes:** PascalCase matching element name (`YtVideoCard`)
- **CSS custom properties:** `--yt-[category]-[property]` (e.g. `--yt-color-surface`, `--yt-space-md`)
- **Custom events:** kebab-case, namespaced (`yt-bookmark-toggle`, `yt-search-submit`)

### JSDoc patterns
```js
/** @import { BookmarkedVideo } from '../types/app.types.js' */

/**
 * @param {string} searchQuery - The keyword string to search YouTube for
 * @param {AbortSignal} abortSignal - Signal to cancel the in-flight request
 * @returns {Promise<YouTubeSearchListResponse>}
 */
export async function searchVideos(searchQuery, abortSignal) { ... }
```

### Lit component patterns
```js
/** @type {import('lit').PropertyValues} */
// Use @property() for public API, @state() for internal state
// Use @query() to reference shadow DOM elements
// Override connectedCallback / disconnectedCallback for controller setup/teardown
// Use static styles = [css`...`] — never inline style attributes
```

### Custom events
Every custom event is:
1. Defined with `new CustomEvent('yt-event-name', { bubbles: true, composed: true, detail: { ... } })`
2. Documented with a JSDoc `@fires` tag on the component class
3. Typed with `/** @type {CustomEvent<DetailShape>} */`

### XSS rule
**Never** set `element.innerHTML` or use `unsafeHTML()` with API-derived data. All dynamic content goes through Lit's `html` template literal or `.textContent`.
