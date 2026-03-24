// @ts-check
import { LitElement, html, css } from 'lit';
import { ContextConsumer } from '@lit/context';

import { ViewMode } from '../../types/app.types.js';
import { bookmarksContext } from '../../context/bookmarks-context.js';

import '../controls/yt-view-toggle.js';
import '../display/yt-video-grid.js';

/** @import { BookmarkedVideo, NormalizedVideo } from '../../types/app.types.js' */

/**
 * The Bookmarks tab view.
 *
 * Reads all bookmark state from `BookmarksContext` — it has zero direct
 * knowledge of `BookmarksController` or localStorage. This is the decoupling
 * the spec requires: Search and Bookmarks are composed from the same base
 * components (`yt-video-grid`, `yt-view-toggle`) and share state only through
 * context, never through direct imports of each other.
 *
 * Conversion: `BookmarkedVideo[]` → `NormalizedVideo[]` happens in
 * `#normalizedBookmarks` so the shared `yt-video-grid` component receives
 * the same shape regardless of which view is rendering it.
 *
 * @element yt-bookmarks-view
 */
export class YtBookmarksView extends LitElement {
  static styles = css`
    :host {
      display: block;
    }

    .bookmarks-view-layout {
      display: flex;
      flex-direction: column;
      gap: var(--yt-space-lg);
      padding: var(--yt-space-lg) var(--yt-space-md);
      max-width: var(--yt-content-max-width);
      margin: 0 auto;
    }

    .bookmarks-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--yt-space-md);
      flex-wrap: wrap;
    }

    .bookmarks-heading {
      font-size: var(--yt-font-size-xl);
      font-weight: var(--yt-font-weight-bold);
      color: var(--yt-color-text-primary);
      margin: 0;
    }

    .bookmarks-header-right {
      display: flex;
      align-items: center;
      gap: var(--yt-space-md);
    }

    .bookmark-count {
      font-size: var(--yt-font-size-sm);
      color: var(--yt-color-text-secondary);
      white-space: nowrap;
    }

    .clear-all-button {
      padding: var(--yt-space-xs) var(--yt-space-md);
      background: none;
      border: 1px solid var(--yt-color-accent-danger);
      border-radius: var(--yt-radius-full);
      font-family: var(--yt-font-family-base);
      font-size: var(--yt-font-size-sm);
      font-weight: var(--yt-font-weight-medium);
      color: var(--yt-color-accent-danger);
      cursor: pointer;
      transition:
        background-color var(--yt-transition-fast),
        color var(--yt-transition-fast);
      white-space: nowrap;
    }

    .clear-all-button:hover {
      background-color: var(--yt-color-accent-danger);
      color: var(--yt-color-text-inverse);
    }

    .clear-all-button:focus-visible {
      outline: 2px solid var(--yt-color-accent-danger);
      outline-offset: 2px;
    }
  `;

  // ---------------------------------------------------------------------------
  // Internal state
  // ---------------------------------------------------------------------------

  static properties = {
    _currentViewMode: { state: true },
  };

  constructor() {
    super();
    this._currentViewMode = ViewMode.GRID;
  }

  // ---------------------------------------------------------------------------
  // Context
  // ---------------------------------------------------------------------------

  bookmarksConsumer = new ContextConsumer(this, {
    context: bookmarksContext,
    subscribe: true,
  });

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  render() {
    const bookmarksValue = this.bookmarksConsumer.value;
    const bookmarkedVideos = bookmarksValue?.bookmarkedVideos ?? [];
    const hasBookmarks = bookmarkedVideos.length > 0;

    return html`
      <section
        class="bookmarks-view-layout"
        aria-label="Saved videos"
        @yt-view-change=${this.#handleViewChange}
        @yt-bookmark-toggle=${this.#handleBookmarkToggle}
      >
        <div class="bookmarks-header">
          <h2 class="bookmarks-heading">Saved Videos</h2>

          <div class="bookmarks-header-right">
            ${hasBookmarks ? html`
              <span class="bookmark-count" aria-live="polite">
                ${bookmarkedVideos.length} saved
              </span>
              <button
                class="clear-all-button"
                type="button"
                aria-label="Remove all saved videos"
                @click=${this.#handleClearAll}
              >Clear all</button>
              <yt-view-toggle active-view=${this._currentViewMode}></yt-view-toggle>
            ` : ''}
          </div>
        </div>

        <yt-video-grid
          .videos=${this.#normalizedBookmarks}
          view-mode=${this._currentViewMode}
          empty-variant="bookmarks"
        ></yt-video-grid>
      </section>
    `;
  }

  // ---------------------------------------------------------------------------
  // Computed properties
  // ---------------------------------------------------------------------------

  /**
   * Converts `BookmarkedVideo[]` from context into the `NormalizedVideo[]`
   * shape that `yt-video-grid` expects. All bookmarked videos have
   * `isBookmarked: true` by definition.
   *
   * Sorted by `bookmarkedAt` descending so the most recently saved video
   * appears first.
   *
   * @returns {NormalizedVideo[]}
   */
  get #normalizedBookmarks() {
    const bookmarksValue = this.bookmarksConsumer.value;
    if (!bookmarksValue) return [];

    return [...bookmarksValue.bookmarkedVideos]
      .sort((firstVideo, secondVideo) => secondVideo.bookmarkedAt - firstVideo.bookmarkedAt)
      .map((bookmark) => ({
        videoId: bookmark.videoId,
        title: bookmark.title,
        description: bookmark.description,
        thumbnailUrl: bookmark.thumbnailUrl,
        channelTitle: bookmark.channelTitle,
        publishedAt: bookmark.publishedAt,
        commentCount: bookmark.commentCount,
        isBookmarked: true,
      }));
  }

  // ---------------------------------------------------------------------------
  // Event handlers
  // ---------------------------------------------------------------------------

  /** @param {CustomEvent<{ viewMode: string }>} event */
  #handleViewChange(event) {
    this._currentViewMode = event.detail.viewMode;
  }

  /**
   * Removes the toggled video from bookmarks. In the bookmarks view every
   * card is already bookmarked, so a toggle always means removal.
   *
   * @param {CustomEvent<{ videoId: string }>} event
   */
  #handleBookmarkToggle(event) {
    const bookmarksValue = this.bookmarksConsumer.value;
    bookmarksValue?.removeBookmark(event.detail.videoId);
  }

  /**
   * Clears all bookmarks after a brief confirmation via the native
   * `window.confirm` dialog. Using the native dialog keeps the implementation
   * simple and avoids a custom modal component dependency.
   *
   * @returns {void}
   */
  #handleClearAll() {
    const bookmarksValue = this.bookmarksConsumer.value;
    if (!bookmarksValue) return;

    const count = bookmarksValue.bookmarkedVideos.length;
    const userConfirmed = window.confirm(
      `Remove all ${count} saved video${count !== 1 ? 's' : ''}? This cannot be undone.`,
    );

    if (userConfirmed) {
      // clearAllBookmarks is exposed on the controller, not the context value.
      // We dispatch a custom event upward so yt-app (which owns the controller)
      // can perform the clear without yt-bookmarks-view needing a direct reference.
      this.dispatchEvent(
        new CustomEvent('yt-bookmarks-clear-all', {
          bubbles: true,
          composed: true,
        }),
      );
    }
  }
}

customElements.define('yt-bookmarks-view', YtBookmarksView);
