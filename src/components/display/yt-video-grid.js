// @ts-check
import { LitElement, html, css } from 'lit';
import { property } from 'lit/decorators.js';
import './yt-video-card.js';
import './yt-video-list-item.js';
import '../primitives/yt-empty-state.js';

/** @import { NormalizedVideo } from '../../types/app.types.js' */

/**
 * Container component that renders a collection of videos in either grid or
 * list layout. Swaps between `yt-video-card` and `yt-video-list-item`
 * based on the `viewMode` property.
 *
 * This component is deliberately free of any API or state logic — it only
 * renders what it is given. Loading and error states are handled by the
 * parent view components (`yt-search-view`, `yt-bookmarks-view`).
 *
 * @element yt-video-grid
 *
 * @attr {string}  view-mode     - `'grid'` (default) or `'list'`.
 * @attr {string}  empty-variant - Passed to `yt-empty-state`: `'search'` or `'bookmarks'`.
 */
export class YtVideoGrid extends LitElement {
  static styles = css`
    :host {
      display: block;
    }

    .results-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(var(--yt-grid-column-min-width, 280px), 1fr));
      gap: var(--yt-space-md);
    }

    .results-list {
      display: flex;
      flex-direction: column;
      gap: var(--yt-space-sm);
    }
  `;

  /**
   * The videos to display. Each item must conform to {@link NormalizedVideo}.
   *
   * @type {NormalizedVideo[]}
   */
  @property({ type: Array })
  videos = [];

  /** @type {string} */
  @property({ type: String, attribute: 'view-mode' })
  viewMode = 'grid';

  /** @type {string} */
  @property({ type: String, attribute: 'empty-variant' })
  emptyVariant = 'search';

  render() {
    if (this.videos.length === 0) {
      return html`<yt-empty-state variant=${this.emptyVariant}></yt-empty-state>`;
    }

    return this.viewMode === 'list'
      ? this.#renderList()
      : this.#renderGrid();
  }

  /** @returns {import('lit').TemplateResult} */
  #renderGrid() {
    return html`
      <div class="results-grid" role="list" aria-label="Video results">
        ${this.videos.map((video) => html`
          <div role="listitem">
            <yt-video-card
              video-id=${video.videoId}
              title=${video.title}
              description=${video.description}
              thumbnail-url=${video.thumbnailUrl}
              channel-title=${video.channelTitle}
              published-at=${video.publishedAt}
              comment-count=${video.commentCount}
              ?is-bookmarked=${video.isBookmarked}
            ></yt-video-card>
          </div>
        `)}
      </div>
    `;
  }

  /** @returns {import('lit').TemplateResult} */
  #renderList() {
    return html`
      <div class="results-list" role="list" aria-label="Video results">
        ${this.videos.map((video) => html`
          <div role="listitem">
            <yt-video-list-item
              video-id=${video.videoId}
              title=${video.title}
              description=${video.description}
              thumbnail-url=${video.thumbnailUrl}
              channel-title=${video.channelTitle}
              published-at=${video.publishedAt}
              comment-count=${video.commentCount}
              ?is-bookmarked=${video.isBookmarked}
            ></yt-video-list-item>
          </div>
        `)}
      </div>
    `;
  }
}

customElements.define('yt-video-grid', YtVideoGrid);
