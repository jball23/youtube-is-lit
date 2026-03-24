# Product Requirements Document
## YouTube Search Module — Jack Henry Interview Demo

---

## Overview

A self-contained YouTube Search module built with **Lit 3**, **Vite 6**, and **modern ESNext JavaScript** with JSDoc for type safety. The app demonstrates framework-agnostic, high-performance web component engineering while exceeding the base challenge spec with additional features that showcase senior-level judgment.

---

## Goals

- Meet every requirement in the Jack Henry challenge spec
- Exceed the spec with features that directly address the performance and architecture concerns they called out
- Demonstrate deep knowledge of Lit patterns (Reactive Controllers, Lit Context, Shadow DOM)
- Show native browser API fluency (AbortController, IntersectionObserver, localStorage, URL API)
- Produce clean, maintainable, accessible code with JSDoc types throughout

---

## Tech Stack

| Layer | Choice | Rationale |
|---|---|---|
| Build | Vite 6 | Fast HMR, zero-config, ESM-native |
| Language | JavaScript (ESNext) + JSDoc | Matches Jack Henry's workflow; full type safety without compilation overhead |
| Type Checking | `tsconfig.json` (`checkJs: true`) | Editor safety via TypeScript engine, no emit |
| UI Library | Lit 3 | Required by spec; Web Components standard |
| State | Lit Context + Reactive Controllers | Native Lit patterns; no Redux |
| Styling | Native CSS + Shadow DOM + CSS Custom Properties | Required by spec; theming without a preprocessor |

---

## Feature Requirements

### 1. Search & Discovery (MVP)

| # | Feature | Description |
|---|---|---|
| 1.1 | Keyword search | Text input connected to YouTube Data API v3 `search.list` endpoint |
| 1.2 | Sort by Date | `order=date` parameter |
| 1.3 | Sort by Rating | `order=rating` parameter |
| 1.4 | Sort by Relevance | `order=relevance` parameter (default) |
| 1.5 | Grid view | Responsive card grid with thumbnail, title (linked), description, comment count |
| 1.6 | List view | Horizontal row layout using the same data |
| 1.7 | Comment count | Fetched via `videos.list` with `statistics` part after `search.list` returns IDs |

### 2. Bookmarks / Persistence (MVP Senior Requirement)

| # | Feature | Description |
|---|---|---|
| 2.1 | Save video | Bookmark button on every video card/list item |
| 2.2 | Remove video | Same button toggles the bookmark off |
| 2.3 | Bookmarks view | Dedicated tab showing bookmarked videos using the same `yt-video-grid` component |
| 2.4 | Persistence | Bookmarks stored in `localStorage`, survive page reload and browser restart |
| 2.5 | Decoupling | Search and Bookmarks components share state only via Lit Context; neither imports the other |

### 3. Beyond MVP — Performance

| # | Feature | Description |
|---|---|---|
| 3.1 | AbortController | Every new search cancels any in-flight request; prevents race conditions and wasted quota |
| 3.2 | Lazy image loading | `IntersectionObserver` defers thumbnail loading until cards enter the viewport |
| 3.3 | Pagination | YouTube API `pageToken` paging; only renders one page of results at a time |
| 3.4 | Skeleton loading | Pulse-animated placeholder cards shown while data loads; avoids layout shift |

### 4. Beyond MVP — UX

| # | Feature | Description |
|---|---|---|
| 4.1 | Dark / Light theme | One-click toggle using CSS custom properties; preference persisted in `localStorage` |
| 4.2 | Search history | Last 10 queries stored in `localStorage`; shown as a dropdown on input focus |
| 4.3 | URL state sync | `?q=&sort=&view=` written to the URL; search state is deep-linkable and shareable |
| 4.4 | Keyboard shortcuts | `/` to focus search, `b` to switch to Bookmarks tab |

### 5. Engineering Standards

| # | Requirement | Implementation |
|---|---|---|
| 5.1 | Accessibility | ARIA roles/labels, `role="radiogroup"`, `aria-pressed`, `aria-live="polite"`, keyboard tab nav, focus restoration on tab switch |
| 5.2 | Security (XSS) | All API-derived strings set via `.textContent` or Lit's auto-escaped `html` template literals — never `innerHTML` |
| 5.3 | Responsiveness | CSS Grid with `auto-fill`/`minmax`, fluid typography, works from 320px to 4K |
| 5.4 | Low-end mobile | IntersectionObserver for images, paginated results, no heavy dependencies |

---

## Out of Scope

- Authentication / user accounts
- Video playback (links open YouTube.com)
- Server-side rendering
- Unit or integration tests (time-boxed demo)

---

## Build Phases

Each phase ends at a functional, testable, committable state. Work through them in order.

---

### Phase 0 — Project Bootstrap

**Goal:** A running dev server with the correct folder structure and design tokens.

**Tasks:**
- [ ] `npm create vite@latest . -- --template lit` inside the repo root
- [ ] Configure `tsconfig.json` with `checkJs: true`, `allowJs: true`, `strict: true`, `noEmit: true`
- [ ] Create `.env.example` with `VITE_YOUTUBE_API_KEY=your_key_here`
- [ ] Set up full `src/` folder structure (all directories, no files yet)
- [ ] Write `src/styles/tokens.css` — all CSS custom properties for color, spacing, typography, breakpoints
- [ ] Update `index.html` to mount `<yt-app>`
- [ ] Create stub `src/components/shell/yt-app.js` that renders "YouTube Search"
- [ ] Verify `npm run dev` shows the stub element

**Suggested commit message:** `chore: bootstrap Vite + Lit project with design tokens`

---

### Phase 1 — Type Definitions

**Goal:** All data shapes defined as JSDoc typedefs, importable across the project.

**Tasks:**
- [ ] `src/types/youtube.types.js` — `YouTubeSearchListResponse`, `YouTubeSearchItem`, `YouTubeVideoListResponse`, `YouTubeVideoItem`, `YouTubeVideoStatistics`, `YouTubeThumbnail`
- [ ] `src/types/app.types.js` — `BookmarkedVideo`, `SearchHistoryEntry`; enum-style `const` objects for `SortOrder`, `ViewMode`, `AppTheme`

**Suggested commit message:** `feat: add domain type definitions`

---

### Phase 2 — Services Layer

**Goal:** Pure, framework-agnostic functions for external I/O.

**Tasks:**
- [ ] `src/services/local-storage-service.js` — `readFromLocalStorage<T>`, `writeToLocalStorage`, `removeFromLocalStorage` with JSON parsing and error handling
- [ ] `src/services/youtube-api-service.js` — `searchVideos(query, options, signal)` calling `search.list`, then `fetchVideoStatistics(videoIds, signal)` calling `videos.list`; both accept `AbortSignal`

**Suggested commit message:** `feat: add YouTube API and localStorage services`

---

### Phase 3 — Reactive Controllers

**Goal:** All stateful logic encapsulated in Reactive Controllers, decoupled from rendering.

**Tasks:**
- [ ] `src/controllers/youtube-search-controller.js` — manages `AbortController`, exposes `results`, `isLoading`, `errorMessage`, `currentPageToken`, `nextPageToken`, `previousPageToken`
- [ ] `src/controllers/bookmarks-controller.js` — CRUD on bookmarks array; writes to `localStorage`; notifies `BookmarksContext`
- [ ] `src/controllers/search-history-controller.js` — maintains a capped list of 10 recent queries in `localStorage`
- [ ] `src/controllers/theme-controller.js` — reads/writes `AppTheme` to `localStorage`; applies data attribute to document root
- [ ] `src/controllers/url-state-controller.js` — reads `URLSearchParams` on connect; writes on state change; listens to `popstate`

**Suggested commit message:** `feat: add reactive controllers`

---

### Phase 4 — Lit Context Providers

**Goal:** Cross-component shared state without tight coupling.

**Tasks:**
- [ ] `src/context/bookmarks-context.js` — define context key and initial value; export `BookmarksContextProvider` mixin and `BookmarksContextConsumer` helper
- [ ] `src/context/theme-context.js` — same pattern for theme value

**Suggested commit message:** `feat: add Lit context providers`

---

### Phase 5 — Primitive & Feedback Components

**Goal:** The smallest, most reusable building blocks.

**Tasks:**
- [ ] `src/components/primitives/yt-bookmark-button.js` — toggle button with `aria-pressed`, `aria-label`, fires `yt-bookmark-toggle` custom event
- [ ] `src/components/primitives/yt-loading-skeleton.js` — accepts `count` property; renders N pulse-animated placeholder cards
- [ ] `src/components/primitives/yt-error-message.js` — `role="alert"`, `aria-live="assertive"`, accepts `message` property
- [ ] `src/components/primitives/yt-empty-state.js` — slot for icon + heading + subheading; used for zero results and zero bookmarks

**Suggested commit message:** `feat: add primitive and feedback components`

---

### Phase 6 — Video Display Components

**Goal:** The core visual components for displaying a video in grid and list layouts.

**Tasks:**
- [ ] `src/components/display/yt-video-card.js` — grid card with lazy-loaded thumbnail (IntersectionObserver), linked title, truncated description, formatted comment count, bookmark button
- [ ] `src/components/display/yt-video-list-item.js` — horizontal layout variant of the same data
- [ ] `src/components/display/yt-video-grid.js` — accepts `videos` array and `viewMode`; renders the appropriate child component for each item; handles empty state

**Suggested commit message:** `feat: add video display components`

---

### Phase 7 — Control Components

**Goal:** All interactive UI controls, each a self-contained web component.

**Tasks:**
- [ ] `src/components/controls/yt-search-bar.js` — debounced input (400ms), recent searches dropdown on focus with keyboard navigation, fires `yt-search-submit` custom event
- [ ] `src/components/controls/yt-sort-controls.js` — segmented button group, `role="radiogroup"`, fires `yt-sort-change` custom event
- [ ] `src/components/controls/yt-view-toggle.js` — grid/list icon buttons with `aria-pressed`, fires `yt-view-change` custom event
- [ ] `src/components/controls/yt-nav-tabs.js` — tab list with `role="tablist"`, arrow-key navigation, fires `yt-tab-change` custom event
- [ ] `src/components/controls/yt-theme-toggle.js` — sun/moon icon button, `aria-label` reflects current theme

**Suggested commit message:** `feat: add control components`

---

### Phase 8 — Search View

**Goal:** The fully functional search experience, wired end-to-end.

**Tasks:**
- [ ] `src/components/views/yt-search-view.js` — assembles search bar, sort controls, view toggle, video grid; owns `YouTubeSearchController`; shows skeleton during load; shows error on failure; shows pagination controls
- [ ] Consume `BookmarksContext` to pass `isBookmarked` state into each video card
- [ ] Forward bookmark toggle events to `BookmarksController`

**Suggested commit message:** `feat: implement search view`

---

### Phase 9 — Bookmarks View

**Goal:** A fully independent bookmarks experience using shared components.

**Tasks:**
- [ ] `src/components/views/yt-bookmarks-view.js` — consumes `BookmarksContext`; renders `yt-view-toggle` and `yt-video-grid`; shows empty state when no bookmarks exist
- [ ] Bookmark removal flows back through `BookmarksController` → context update → both views re-render

**Suggested commit message:** `feat: implement bookmarks view`

---

### Phase 10 — App Shell & Theme

**Goal:** The root component that ties everything together.

**Tasks:**
- [ ] `src/components/shell/yt-app.js` — provides `BookmarksContext` and `ThemeContext`; composes `yt-nav-tabs`, `yt-theme-toggle`, `yt-search-view`, `yt-bookmarks-view`
- [ ] CSS custom property theme switching — `[data-theme="dark"]` on `<html>` swaps the full token set
- [ ] Keyboard shortcut listener — `/` focuses search input, `b` activates Bookmarks tab

**Suggested commit message:** `feat: implement app shell with theming and keyboard shortcuts`

---

### Phase 11 — URL State & Deep Linking

**Goal:** Search state is encoded in the URL so searches can be shared and the back button works.

**Tasks:**
- [ ] `UrlStateController` connected in `yt-search-view` — reads `?q=&sort=&view=` on mount and fires initial search if `q` is present
- [ ] Write URL params on every search/sort/view change using `history.replaceState`
- [ ] Listen to `popstate` to restore state on back/forward navigation

**Suggested commit message:** `feat: add URL state sync for deep linking`

---

### Phase 12 — A11y & Performance Audit

**Goal:** Full pass for keyboard navigation, ARIA correctness, and mobile performance.

**Tasks:**
- [ ] Tab order audit across all components
- [ ] Focus restoration when switching tabs (return focus to nav tab button)
- [ ] Verify `aria-live` regions announce loading and error states to screen readers
- [ ] Confirm all images have meaningful `alt` attributes
- [ ] Verify `IntersectionObserver` lazy loading on all thumbnails
- [ ] Test on simulated low-end mobile (Chrome DevTools CPU 4x throttle)

**Suggested commit message:** `fix: a11y and performance polish`

---

### Phase 13 — Documentation

**Goal:** Required challenge deliverables.

**Tasks:**
- [ ] `README.md` — project setup instructions, ADR section explaining JS+JSDoc choice and state management strategy
- [ ] `AI-LOG.md` — honest account of AI usage, what was validated, what was changed

**Suggested commit message:** `docs: add README ADR and AI-LOG`
