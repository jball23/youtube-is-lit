// @ts-check
import { LitElement, html, css } from 'lit';
import { state, property } from 'lit/decorators.js';
import { ContextConsumer } from '@lit/context';

import { SortOrder, ViewMode } from '../../types/app.types.js';
import { bookmarksContext } from '../../context/bookmarks-context.js';
import { YouTubeSearchController } from '../../controllers/youtube-search-controller.js';
import { SearchHistoryController } from '../../controllers/search-history-controller.js';

import '../controls/yt-search-bar.js';
import '../controls/yt-sort-controls.js';
import '../controls/yt-view-toggle.js';
import '../display/yt-video-grid.js';
import '../primitives/yt-loading-skeleton.js';
import '../primitives/yt-error-message.js';

/** @import { NormalizedVideo } from '../../types/app.types.js' */
/** @import { BookmarksContextValue } from '../../types/app.types.js' */

/**
 * The Search tab view. Assembles the search bar, sort controls, view toggle,
 * and results grid into a fully functional search experience.
 *
 * Owns:
 *  - `YouTubeSearchController` — fetches and normalizes YouTube results
 *  - `SearchHistoryController` — persists recent queries
 *
 * Consumes:
 *  - `BookmarksContext` — to mark results as bookmarked and to add/remove bookmarks
 *
 * All control events bubble up to this component; it is the single coordinator
 * for the search experience.
 *
 * @element yt-search-view
 *
 * @attr {string} initial-query - Pre-populate the search bar (e.g. restored from URL).
 * @attr {string} initial-sort  - Pre-select a sort order (e.g. restored from URL).
 * @attr {string} initial-view  - Pre-select a view mode (e.g. restored from URL).
 */
export class YtSearchView extends LitElement {
  static styles = css`
    :host {
      display: block;
    }

    .search-view-layout {
      display: flex;
      flex-direction: column;
      gap: var(--yt-space-lg);
      padding: var(--yt-space-lg) var(--yt-space-md);
      max-width: var(--yt-content-max-width);
      margin: 0 auto;
    }

    /* --- Search header --- */
    .search-header {
      display: flex;
      flex-direction: column;
      gap: var(--yt-space-md);
    }

    /* --- Controls bar (sort + result count + view toggle) --- */
    .controls-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--yt-space-md);
      flex-wrap: wrap;
    }

    .controls-bar-left {
      display: flex;
      align-items: center;
      gap: var(--yt-space-md);
      flex-wrap: wrap;
    }

    .result-count {
      font-size: var(--yt-font-size-sm);
      color: var(--yt-color-text-secondary);
      white-space: nowrap;
    }

    /* --- Pagination --- */
    .pagination-bar {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: var(--yt-space-md);
      padding-top: var(--yt-space-md);
      border-top: 1px solid var(--yt-color-border);
    }

    .pagination-button {
      display: inline-flex;
      align-items: center;
      gap: var(--yt-space-xs);
      padding: var(--yt-space-xs) var(--yt-space-md);
      background-color: var(--yt-color-surface);
      border: 1px solid var(--yt-color-border);
      border-radius: var(--yt-radius-full);
      font-family: var(--yt-font-family-base);
      font-size: var(--yt-font-size-sm);
      font-weight: var(--yt-font-weight-medium);
      color: var(--yt-color-text-primary);
      cursor: pointer;
      transition:
        background-color var(--yt-transition-fast),
        border-color var(--yt-transition-fast);
    }

    .pagination-button:hover:not(:disabled) {
      background-color: var(--yt-color-surface-overlay);
      border-color: var(--yt-color-accent-primary);
    }

    .pagination-button:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }

    .pagination-button:focus-visible {
      outline: 2px solid var(--yt-color-border-focus);
      outline-offset: 2px;
    }

    .pagination-button svg {
      width: 16px;
      height: 16px;
      fill: currentColor;
    }

    /* --- Grid layout for skeletons mirrors yt-video-grid --- */
    .skeleton-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(var(--yt-grid-column-min-width, 280px), 1fr));
      gap: var(--yt-space-md);
    }

    .skeleton-list {
      display: flex;
      flex-direction: column;
      gap: var(--yt-space-sm);
    }
  `;

  // ---------------------------------------------------------------------------
  // Properties (set by yt-app after reading URL state in Phase 11)
  // ---------------------------------------------------------------------------

  @property({ type: String, attribute: 'initial-query' })
  initialQuery = '';

  @property({ type: String, attribute: 'initial-sort' })
  initialSort = SortOrder.RELEVANCE;

  @property({ type: String, attribute: 'initial-view' })
  initialView = ViewMode.GRID;

  // ---------------------------------------------------------------------------
  // Internal state
  // ---------------------------------------------------------------------------

  @state()
  _currentSortOrder = SortOrder.RELEVANCE;

  @state()
  _currentViewMode = ViewMode.GRID;

  /** Tracks whether the user has initiated at least one search this session. */
  @state()
  _hasSearched = false;

  // ---------------------------------------------------------------------------
  // Controllers & context
  // ---------------------------------------------------------------------------

  searchController = new YouTubeSearchController(this);
  historyController = new SearchHistoryController(this);

  bookmarksConsumer = new ContextConsumer(this, {
    context: bookmarksContext,
    subscribe: true,
  });

  // ---------------------------------------------------------------------------
  // Lifecycle
  // ---------------------------------------------------------------------------

  firstUpdated() {
    this._currentSortOrder = this.initialSort || SortOrder.RELEVANCE;
    this._currentViewMode = this.initialView || ViewMode.GRID;

    if (this.initialQuery) {
      this._hasSearched = true;
      this.searchController.search(this.initialQuery, {
        sortOrder: this._currentSortOrder,
      });
    }
  }

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  render() {
    return html`
      <section
        class="search-view-layout"
        aria-label="YouTube search"
        @yt-search-submit=${this.#handleSearchSubmit}
        @yt-history-remove=${this.#handleHistoryRemove}
        @yt-sort-change=${this.#handleSortChange}
        @yt-view-change=${this.#handleViewChange}
        @yt-bookmark-toggle=${this.#handleBookmarkToggle}
      >
        <div class="search-header">
          <yt-search-bar
            initial-query=${this.initialQuery}
            .historyEntries=${this.historyController.historyEntries}
          ></yt-search-bar>
        </div>

        ${this._hasSearched ? html`
          <div class="controls-bar">
            <div class="controls-bar-left">
              <yt-sort-controls active-sort=${this._currentSortOrder}></yt-sort-controls>
              ${this.#renderResultCount()}
            </div>
            <yt-view-toggle active-view=${this._currentViewMode}></yt-view-toggle>
          </div>
        ` : ''}

        ${this.#renderResultsArea()}
        ${this.#renderPagination()}
      </section>
    `;
  }

  /** @returns {import('lit').TemplateResult | string} */
  #renderResultsArea() {
    if (this.searchController.isLoading) {
      return html`
        <div
          class=${this._currentViewMode === ViewMode.LIST ? 'skeleton-list' : 'skeleton-grid'}
          aria-busy="true"
          aria-label="Loading results"
        >
          <yt-loading-skeleton
            count="12"
            view-mode=${this._currentViewMode}
          ></yt-loading-skeleton>
        </div>
      `;
    }

    if (this.searchController.errorMessage) {
      return html`
        <yt-error-message
          message=${this.searchController.errorMessage}
        ></yt-error-message>
      `;
    }

    return html`
      <yt-video-grid
        .videos=${this.#enrichedVideos}
        view-mode=${this._currentViewMode}
        empty-variant="search"
      ></yt-video-grid>
    `;
  }

  /** @returns {import('lit').TemplateResult | string} */
  #renderResultCount() {
    const count = this.searchController.normalizedResults.length;
    if (!count || this.searchController.isLoading) return '';
    return html`
      <span class="result-count" aria-live="polite">
        ${count} result${count !== 1 ? 's' : ''}
      </span>
    `;
  }

  /** @returns {import('lit').TemplateResult | string} */
  #renderPagination() {
    const { hasNextPage, hasPreviousPage, isLoading, normalizedResults } = this.searchController;
    if (!normalizedResults.length || isLoading) return '';
    if (!hasNextPage && !hasPreviousPage) return '';

    return html`
      <div class="pagination-bar" aria-label="Pagination">
        <button
          class="pagination-button"
          type="button"
          ?disabled=${!hasPreviousPage}
          aria-label="Previous page"
          @click=${this.#handlePreviousPage}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.41 16.59L10.83 12l4.58-4.59L14 6l-6 6 6 6z"/></svg>
          Previous
        </button>
        <button
          class="pagination-button"
          type="button"
          ?disabled=${!hasNextPage}
          aria-label="Next page"
          @click=${this.#handleNextPage}
        >
          Next
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6z"/></svg>
        </button>
      </div>
    `;
  }

  // ---------------------------------------------------------------------------
  // Computed properties
  // ---------------------------------------------------------------------------

  /**
   * Merges raw search results with live bookmark state from context.
   * This is recalculated on every render, so it always reflects the latest
   * bookmark state without requiring a separate state update.
   *
   * @returns {NormalizedVideo[]}
   */
  get #enrichedVideos() {
    const bookmarksValue = this.bookmarksConsumer.value;
    return this.searchController.normalizedResults.map((video) => ({
      ...video,
      isBookmarked: bookmarksValue?.isVideoBookmarked(video.videoId) ?? false,
    }));
  }

  // ---------------------------------------------------------------------------
  // Event handlers
  // ---------------------------------------------------------------------------

  /** @param {CustomEvent<{ query: string }>} event */
  #handleSearchSubmit(event) {
    const { query } = event.detail;
    if (!query) return;

    this._hasSearched = true;
    this.historyController.addHistoryEntry(query);
    this.searchController.search(query, { sortOrder: this._currentSortOrder });

    this.dispatchEvent(
      new CustomEvent('yt-search-state-change', {
        bubbles: true,
        composed: true,
        detail: { query, sortOrder: this._currentSortOrder, viewMode: this._currentViewMode },
      }),
    );
  }

  /** @param {CustomEvent<{ query: string }>} event */
  #handleHistoryRemove(event) {
    this.historyController.removeHistoryEntry(event.detail.query);
  }

  /** @param {CustomEvent<{ sortOrder: string }>} event */
  #handleSortChange(event) {
    this._currentSortOrder = event.detail.sortOrder;
    const currentQuery = this.searchController.currentSearchQuery;
    if (currentQuery) {
      this.searchController.search(currentQuery, { sortOrder: this._currentSortOrder });
    }
    this.dispatchEvent(
      new CustomEvent('yt-search-state-change', {
        bubbles: true,
        composed: true,
        detail: {
          query: currentQuery,
          sortOrder: this._currentSortOrder,
          viewMode: this._currentViewMode,
        },
      }),
    );
  }

  /** @param {CustomEvent<{ viewMode: string }>} event */
  #handleViewChange(event) {
    this._currentViewMode = event.detail.viewMode;
    this.dispatchEvent(
      new CustomEvent('yt-search-state-change', {
        bubbles: true,
        composed: true,
        detail: {
          query: this.searchController.currentSearchQuery,
          sortOrder: this._currentSortOrder,
          viewMode: this._currentViewMode,
        },
      }),
    );
  }

  /** @param {CustomEvent<{ videoId: string }>} event */
  #handleBookmarkToggle(event) {
    const { videoId } = event.detail;
    const bookmarksValue = this.bookmarksConsumer.value;
    if (!bookmarksValue) return;

    if (bookmarksValue.isVideoBookmarked(videoId)) {
      bookmarksValue.removeBookmark(videoId);
    } else {
      const video = this.searchController.normalizedResults.find(
        (result) => result.videoId === videoId,
      );
      if (video) bookmarksValue.addBookmark(video);
    }
  }

  #handleNextPage() {
    this.searchController.loadNextPage();
    this.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  #handlePreviousPage() {
    this.searchController.loadPreviousPage();
    this.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

customElements.define('yt-search-view', YtSearchView);
