// @ts-check
import { LitElement, html, css } from 'lit';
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
      grid-auto-rows: 1fr;
      gap: var(--yt-space-md);
    }

    .results-list {
      display: flex;
      flex-direction: column;
      gap: var(--yt-space-sm);
    }
  `;

  static properties = {
    videos:       { type: Array },
    viewMode:     { type: String, attribute: 'view-mode' },
    emptyVariant: { type: String, attribute: 'empty-variant' },
  };

  constructor() {
    super();
    /** @type {NormalizedVideo[]} */
    this.videos = [];
    this.viewMode = 'grid';
    this.emptyVariant = 'search';
  }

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
