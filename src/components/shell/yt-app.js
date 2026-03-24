// @ts-check
import { LitElement, html, css } from 'lit';
import { ContextProvider } from '@lit/context';

import { bookmarksContext, createInitialBookmarksContextValue } from '../../context/bookmarks-context.js';
import { themeContext, createInitialThemeContextValue } from '../../context/theme-context.js';
import { BookmarksController } from '../../controllers/bookmarks-controller.js';
import { ThemeController } from '../../controllers/theme-controller.js';
import { UrlStateController } from '../../controllers/url-state-controller.js';

import '../controls/yt-nav-tabs.js';
import '../controls/yt-theme-toggle.js';
import '../views/yt-search-view.js';
import '../views/yt-bookmarks-view.js';

/**
 * Root application shell.
 *
 * Responsibilities:
 *  - Owns `BookmarksController` and `ThemeController`
 *  - Provides `BookmarksContext` and `ThemeContext` to the entire tree
 *  - Syncs controller state into context values in `willUpdate`
 *  - Composes `yt-nav-tabs`, `yt-theme-toggle`, `yt-search-view`, `yt-bookmarks-view`
 *  - Handles global keyboard shortcuts: `/` → focus search, `b` → bookmarks tab
 *  - Handles `yt-bookmarks-clear-all` from `yt-bookmarks-view`
 *  - Handles `yt-theme-change` from `yt-theme-toggle`
 *
 * Both views remain in the DOM at all times (using the `hidden` attribute to
 * show/hide them) so search results are preserved when the user switches tabs.
 *
 * @element yt-app
 */
export class YtApp extends LitElement {
  static styles = css`
    :host {
      display: block;
      min-height: 100dvh;
      background-color: var(--yt-color-background);
      color: var(--yt-color-text-primary);
      font-family: var(--yt-font-family-base);
      transition:
        background-color var(--yt-transition-base),
        color var(--yt-transition-base);
    }

    /* --- Header --- */
    .app-header {
      position: sticky;
      top: 0;
      z-index: 200;
      display: flex;
      align-items: center;
      gap: var(--yt-space-md);
      padding: 0 var(--yt-space-md);
      height: var(--yt-header-height);
      background-color: var(--yt-color-surface);
      border-bottom: 1px solid var(--yt-color-border);
      box-shadow: var(--yt-shadow-card);
    }

    .app-brand {
      display: flex;
      align-items: center;
      gap: var(--yt-space-xs);
      flex-shrink: 0;
      text-decoration: none;
    }

    .app-brand-icon {
      width: 28px;
      height: 28px;
      color: var(--yt-color-accent-danger);
      flex-shrink: 0;
    }

    .app-brand-icon svg {
      width: 100%;
      height: 100%;
      fill: currentColor;
    }

    .app-brand-name {
      font-size: var(--yt-font-size-lg);
      font-weight: var(--yt-font-weight-bold);
      color: var(--yt-color-text-primary);
      white-space: nowrap;
    }

    /* Hide brand name on very small screens to save space */
    @media (max-width: 480px) {
      .app-brand-name { display: none; }
    }

    .header-nav {
      flex: 1;
      display: flex;
      justify-content: center;
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: var(--yt-space-sm);
      flex-shrink: 0;
    }

    /* --- Keyboard shortcut hint --- */
    .keyboard-hint {
      display: none;
      font-size: var(--yt-font-size-xs);
      color: var(--yt-color-text-tertiary);
      white-space: nowrap;
    }

    @media (min-width: 768px) {
      .keyboard-hint { display: inline; }
    }

    .keyboard-hint kbd {
      display: inline-block;
      padding: 1px 5px;
      border: 1px solid var(--yt-color-border);
      border-radius: var(--yt-radius-sm);
      font-family: var(--yt-font-family-base);
      font-size: var(--yt-font-size-xs);
      background-color: var(--yt-color-surface-elevated);
    }

    /* --- Main content --- */
    .app-main {
      position: relative;
    }

    /* Tab panels: both stay in the DOM; hidden attribute removes from layout
       and accessibility tree simultaneously. */
    .tab-panel[hidden] {
      display: none;
    }
  `;

  // ---------------------------------------------------------------------------
  // Internal state
  // ---------------------------------------------------------------------------

  static properties = {
    _activeTab: { state: true },
  };

  constructor() {
    super();
    this._activeTab = 'search';
  }

  // ---------------------------------------------------------------------------
  // Controllers (owned here; their state is synced into context below)
  // ---------------------------------------------------------------------------

  bookmarksController = new BookmarksController(this);
  themeController = new ThemeController(this);
  urlStateController = new UrlStateController(this);

  // ---------------------------------------------------------------------------
  // Context providers
  // ---------------------------------------------------------------------------

  bookmarksProvider = new ContextProvider(this, {
    context: bookmarksContext,
    initialValue: createInitialBookmarksContextValue(),
  });

  themeProvider = new ContextProvider(this, {
    context: themeContext,
    initialValue: createInitialThemeContextValue(),
  });

  // ---------------------------------------------------------------------------
  // Lifecycle
  // ---------------------------------------------------------------------------

  /**
   * Syncs controller state into context values before every render.
   * Controllers call `host.requestUpdate()` on mutation, so this runs
   * automatically after every bookmark or theme change.
   *
   * @param {import('lit').PropertyValues} changedProperties
   * @returns {void}
   */
  willUpdate(changedProperties) {
    super.willUpdate(changedProperties);

    this.bookmarksProvider.setValue({
      bookmarkedVideos: this.bookmarksController.bookmarkedVideos,
      addBookmark: (video) => this.bookmarksController.addBookmark(video),
      removeBookmark: (videoId) => this.bookmarksController.removeBookmark(videoId),
      isVideoBookmarked: (videoId) => this.bookmarksController.isVideoBookmarked(videoId),
    });

    this.themeProvider.setValue({
      currentTheme: this.themeController.currentTheme,
      isDarkTheme: this.themeController.isDarkTheme,
      toggleTheme: () => this.themeController.toggleTheme(),
    });
  }

  connectedCallback() {
    super.connectedCallback();
    document.addEventListener('keydown', this.#handleGlobalKeydown);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener('keydown', this.#handleGlobalKeydown);
  }

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  render() {
    const bookmarkCount = this.bookmarksController.bookmarkedVideos.length;

    return html`
      <header class="app-header">
        <span class="app-brand" aria-label="YouTube Search home">
          <span class="app-brand-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M21.58 7.19c-.23-.86-.91-1.54-1.77-1.77C18.25 5 12 5 12 5s-6.25 0-7.81.42c-.86.23-1.54.91-1.77 1.77C2 8.75 2 12 2 12s0 3.25.42 4.81c.23.86.91 1.54 1.77 1.77C5.75 19 12 19 12 19s6.25 0 7.81-.42c.86-.23 1.54-.91 1.77-1.77C22 15.25 22 12 22 12s0-3.25-.42-4.81zM10 15V9l5.2 3-5.2 3z"/>
            </svg>
          </span>
          <span class="app-brand-name">YT Search</span>
        </span>

        <nav class="header-nav" aria-label="Main navigation">
          <yt-nav-tabs
            active-tab=${this._activeTab}
            bookmark-count=${bookmarkCount}
            @yt-tab-change=${this.#handleTabChange}
          ></yt-nav-tabs>
        </nav>

        <div class="header-actions">
          <span class="keyboard-hint" aria-hidden="true">
            Press <kbd>/</kbd> to search
          </span>
          <yt-theme-toggle
            ?is-dark-theme=${this.themeController.isDarkTheme}
            @yt-theme-change=${this.#handleThemeChange}
          ></yt-theme-toggle>
        </div>
      </header>

      <main
        class="app-main"
        @yt-bookmarks-clear-all=${this.#handleClearAllBookmarks}
        @yt-search-state-change=${this.#handleSearchStateChange}
      >
        <div
          class="tab-panel"
          id="panel-search"
          role="tabpanel"
          aria-labelledby="tab-search"
          ?hidden=${this._activeTab !== 'search'}
        >
          <yt-search-view
            initial-query=${this.urlStateController.searchQuery}
            initial-sort=${this.urlStateController.sortOrder}
            initial-view=${this.urlStateController.viewMode}
          ></yt-search-view>
        </div>

        <div
          class="tab-panel"
          id="panel-bookmarks"
          role="tabpanel"
          aria-labelledby="tab-bookmarks"
          tabindex="-1"
          ?hidden=${this._activeTab !== 'bookmarks'}
        >
          <yt-bookmarks-view></yt-bookmarks-view>
        </div>
      </main>
    `;
  }

  // ---------------------------------------------------------------------------
  // Event handlers
  // ---------------------------------------------------------------------------

  /** @param {CustomEvent<{ tabId: string }>} event */
  #handleTabChange(event) {
    this._activeTab = event.detail.tabId;
    if (event.detail.tabId === 'search') {
      queueMicrotask(() => this.#focusSearchInput());
    } else {
      this.#focusTabPanel(event.detail.tabId);
    }
  }

  #handleThemeChange() {
    this.themeController.toggleTheme();
  }

  #handleClearAllBookmarks() {
    this.bookmarksController.clearAllBookmarks();
  }

  /**
   * Syncs search UI state (query, sort, view mode) to the URL whenever
   * `yt-search-view` reports a state change.
   *
   * @param {CustomEvent<{ query: string, sortOrder: string, viewMode: string }>} event
   * @returns {void}
   */
  #handleSearchStateChange(event) {
    this.urlStateController.updateUrlState({
      searchQuery: event.detail.query,
      sortOrder: event.detail.sortOrder,
      viewMode: event.detail.viewMode,
    });
  }

  /**
   * Global keyboard shortcut handler.
   *  - `/`  → switch to Search tab and focus the search input
   *  - `b`  → switch to Bookmarks tab
   *
   * Both shortcuts are suppressed when the user is actively typing in a form
   * field to avoid interfering with text input.
   *
   * @param {KeyboardEvent} event
   * @returns {void}
   */
  #handleGlobalKeydown = (event) => {
    if (this.#isTypingInFormField(event)) return;

    if (event.key === '/') {
      event.preventDefault();
      this._activeTab = 'search';
      // Wait one microtask for the search panel to become visible before focusing.
      queueMicrotask(() => this.#focusSearchInput());
    } else if (event.key === 'b' || event.key === 'B') {
      this._activeTab = 'bookmarks';
      this.#focusTabPanel('bookmarks');
    }
  };

  // ---------------------------------------------------------------------------
  // Focus management helpers
  // ---------------------------------------------------------------------------

  /**
   * Focuses the search input inside the (Shadow DOM) `yt-search-view`
   * → `yt-search-bar` → `focusInput()`.
   *
   * @returns {void}
   */
  #focusSearchInput() {
    const searchView = /** @type {import('../views/yt-search-view.js').YtSearchView | null} */ (
      this.renderRoot.querySelector('yt-search-view')
    );
    if (!searchView) return;

    const searchBar = /** @type {import('../controls/yt-search-bar.js').YtSearchBar | null} */ (
      searchView.renderRoot?.querySelector('yt-search-bar')
    );
    searchBar?.focusInput();
  }

  /**
   * Moves focus to the tab panel element itself so keyboard and screen reader
   * users receive confirmation that the view has changed. The panel has
   * `tabindex="-1"` so it accepts programmatic focus without entering the
   * natural tab order.
   *
   * @param {string} tabId
   * @returns {void}
   */
  #focusTabPanel(tabId) {
    queueMicrotask(() => {
      const panelElement = /** @type {HTMLElement | null} */ (
        this.renderRoot.querySelector(`#panel-${tabId}`)
      );
      panelElement?.focus({ preventScroll: true });
    });
  }

  /**
   * Returns true if the keyboard event originated from a text input field,
   * which means global shortcuts should be suppressed.
   *
   * @param {KeyboardEvent} event
   * @returns {boolean}
   */
  #isTypingInFormField(event) {
    const targetElement = /** @type {HTMLElement} */ (event.target);
    const tagName = targetElement.tagName?.toLowerCase();
    return (
      tagName === 'input' ||
      tagName === 'textarea' ||
      tagName === 'select' ||
      targetElement.isContentEditable
    );
  }
}

customElements.define('yt-app', YtApp);
