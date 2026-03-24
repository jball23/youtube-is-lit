# AI-LOG — YouTube Search Module

This document records how AI tooling (Claude Code via the Anthropic API) was used during development of this project, per the challenge spec requirement.

---

## How AI Was Used

### Role of AI in This Project

Claude Code acted as a **pair programmer and architectural sounding board** throughout all 13 build phases. The workflow was conversational and iterative: I described goals and constraints, reviewed every output, and directed changes. No code was accepted without being read and understood.

---

## Phase-by-Phase Log

### Planning (Pre-code)
- **Prompt:** Described the challenge spec (YouTube search module, Jack Henry interview demo), asked Claude to help plan in "plan mode"
- **Output:** `PRD.md` with phased task breakdown and `ARCHITECTURE.md` with component tree, state strategy, and coding standards
- **Human decisions:** Rejected TypeScript in favor of JavaScript + JSDoc (to match Jack Henry's actual workflow); requested verbose naming conventions; specified no external state libraries

### Phase 1 — Types & Models
- **Prompt:** "Begin" (execute the plan)
- **Output:** `src/types/youtube.types.js` and `src/types/app.types.js` with full JSDoc `@typedef` definitions
- **Issue encountered:** `@enum {string}` combined with `/** @type {const} */` caused TypeScript to report a duplicate declaration merge error. Claude diagnosed the root cause and removed the incorrect `@type {const}` wrapper.

### Phase 2 — Services
- **Output:** `youtube-api-service.js` (with `AbortSignal` threading and `YouTubeApiError`) and `local-storage-service.js`
- **Human review:** Verified that `decodeHtmlEntities` used a detached `textarea` (not `innerHTML` on a live DOM node) to prevent XSS

### Phase 3 — Reactive Controllers
- **Output:** Five controllers: `YouTubeSearchController`, `BookmarksController`, `SearchHistoryController`, `ThemeController`, `UrlStateController`
- **Human decision:** Confirmed the `AbortController` cancellation strategy — a new `AbortController` is created per search, the previous signal is aborted before fetching

### Phase 4 — Context Providers
- **Output:** `bookmarks-context.js` and `theme-context.js` using `@lit/context`

### Phase 5 — Primitive Components
- **Output:** `yt-bookmark-button`, `yt-loading-skeleton`, `yt-error-message`, `yt-empty-state`

### Phase 6 — Video Display Components
- **Output:** `yt-video-card`, `yt-video-list-item`, `yt-video-grid`
- **Human review:** Confirmed `IntersectionObserver` usage — observer is created on `connectedCallback`, wired to the image element on `firstUpdated`, and immediately disconnected after first intersection

### Phase 7 — Control Components
- **Output:** `yt-search-bar` (combobox pattern), `yt-sort-controls` (radiogroup), `yt-view-toggle`, `yt-nav-tabs` (tablist), `yt-theme-toggle`
- **Human review:** Verified the roving tabindex implementation in sort controls and nav tabs

### Phase 8 — Search View
- **Output:** `yt-search-view` assembling all controls, wiring `YouTubeSearchController` and `BookmarksContext`

### Phase 9 — Bookmarks View
- **Output:** `yt-bookmarks-view` reading only from `BookmarksContext` (no direct controller import)

### Phase 10 — App Shell & Theme
- **Output:** `yt-app` with context providers, keyboard shortcuts, tab management, `ThemeController`
- **Issue encountered:** Runtime error — `Uncaught SyntaxError: Invalid or unexpected token` in all component files
- **Diagnosis:** esbuild only processes `experimentalDecorators` for `.ts` files, not `.js`. All Lit decorator usage (`@property()`, `@state()`, `@query()`) was broken. Claude identified the root cause: Lit's idiomatic vanilla JS approach uses `static properties = {}` class fields, which require no build transforms.
- **Fix:** Rewrote all 15 component files to use `static properties = {}` and constructors

### Phase 11 — URL State & Deep Linking
- **Output:** Wired `UrlStateController` into `yt-app`; `initial-query`, `initial-sort`, `initial-view` attributes passed to `yt-search-view`; `yt-search-state-change` event writes state back to URL via `history.replaceState`

### Phase 12 — A11y & Performance Audit
- **Output:**
  - Added `loading="lazy" decoding="async"` to all thumbnail `<img>` elements
  - Fixed tab panel focus management — `querySelector('h2')` cannot pierce Shadow DOM; replaced with `tabindex="-1"` on panel divs and direct `panelElement.focus()`
  - Clicking "Search" tab now focuses the search input (via the existing two-level shadow DOM traversal)
  - History dropdown closes on `Tab` key so keyboard users aren't trapped

### Phase 13 — Documentation
- **Output:** `README.md` and this file

---

## What AI Did Not Do

- **Architecture decisions** were mine: JS over TS, no state library, Lit controllers, the component decomposition
- **All code was read before being used** — nothing was copy-pasted blindly
- **Bug triage** always started with me identifying the symptom; Claude diagnosed and proposed fixes that I reviewed
- **No tests were skipped** at my direction because of AI confidence — the build and type-check were run after every phase

---

## Reflection

Using Claude Code in an agentic pair-programming mode was effective for maintaining consistency across a large number of files (15+ components, 5 controllers, 2 services). The most valuable contribution was institutional knowledge of Lit patterns and browser API subtleties — particularly the `static properties` vs decorator issue and the Shadow DOM `querySelector` limitation that broke focus management.

The biggest risk in AI-assisted development at this scale is accepting generated code without reading it. My practice was to read every file before moving to the next phase, which surfaced the `decodeHtmlEntities` XSS approach, the `AbortController` lifecycle, and the `tabindex` focus strategy as worth scrutinizing.
