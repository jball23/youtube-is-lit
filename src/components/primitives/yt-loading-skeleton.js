// @ts-check
import { LitElement, html, css } from 'lit';

/**
 * Renders N animated placeholder cards while content is loading.
 *
 * The skeleton shape mirrors the `yt-video-card` layout so that the transition
 * from skeleton to real content causes minimal layout shift. The pulse animation
 * is CSS-only and does not touch the main thread.
 *
 * @element yt-loading-skeleton
 *
 * @attr {number} count    - Number of skeleton cards to render. Defaults to 6.
 * @attr {string} view-mode - 'grid' or 'list'. Adjusts skeleton shape. Defaults to 'grid'.
 */
export class YtLoadingSkeleton extends LitElement {
  static styles = css`
    :host {
      display: contents;
    }

    @keyframes skeleton-pulse {
      0%   { background-position: -200% 0; }
      100% { background-position: 200% 0; }
    }

    .skeleton-shimmer {
      background: linear-gradient(
        90deg,
        var(--yt-skeleton-base) 25%,
        var(--yt-skeleton-highlight) 50%,
        var(--yt-skeleton-base) 75%
      );
      background-size: 200% 100%;
      animation: skeleton-pulse 1.4s ease-in-out infinite;
      border-radius: var(--yt-radius-sm);
    }

    /* --- Grid card skeleton --- */
    .skeleton-card {
      background-color: var(--yt-color-surface);
      border-radius: var(--yt-radius-md);
      overflow: hidden;
      box-shadow: var(--yt-shadow-card);
    }

    .skeleton-card .skeleton-thumbnail {
      width: 100%;
      aspect-ratio: 16 / 9;
    }

    .skeleton-card .skeleton-body {
      padding: var(--yt-space-sm);
      display: flex;
      flex-direction: column;
      gap: var(--yt-space-xs);
    }

    .skeleton-card .skeleton-title-line {
      height: 14px;
      width: 90%;
    }

    .skeleton-card .skeleton-title-line-short {
      height: 14px;
      width: 65%;
    }

    .skeleton-card .skeleton-meta-line {
      height: 12px;
      width: 45%;
      margin-top: var(--yt-space-2xs);
    }

    .skeleton-card .skeleton-description-line {
      height: 12px;
      width: 100%;
    }

    .skeleton-card .skeleton-description-line-short {
      height: 12px;
      width: 75%;
    }

    /* --- List item skeleton --- */
    .skeleton-list-item {
      display: flex;
      gap: var(--yt-space-md);
      padding: var(--yt-space-sm);
      background-color: var(--yt-color-surface);
      border-radius: var(--yt-radius-md);
      box-shadow: var(--yt-shadow-card);
    }

    .skeleton-list-item .skeleton-thumbnail {
      flex-shrink: 0;
      width: 160px;
      aspect-ratio: 16 / 9;
      border-radius: var(--yt-radius-sm);
    }

    .skeleton-list-item .skeleton-body {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: var(--yt-space-xs);
      padding-top: var(--yt-space-2xs);
    }

    .skeleton-list-item .skeleton-title-line  { height: 14px; width: 80%; }
    .skeleton-list-item .skeleton-meta-line   { height: 12px; width: 35%; }
    .skeleton-list-item .skeleton-description-line       { height: 12px; width: 100%; }
    .skeleton-list-item .skeleton-description-line-short { height: 12px; width: 60%; }
  `;

  static properties = {
    count:    { type: Number },
    viewMode: { type: String, attribute: 'view-mode' },
  };

  constructor() {
    super();
    this.count = 6;
    this.viewMode = 'grid';
  }

  render() {
    return html`
      ${Array.from({ length: this.count }, (_, index) =>
        this.viewMode === 'list'
          ? this.#renderListItemSkeleton(index)
          : this.#renderCardSkeleton(index),
      )}
    `;
  }

  /**
   * @param {number} index
   * @returns {import('lit').TemplateResult}
   */
  #renderCardSkeleton(index) {
    return html`
      <div class="skeleton-card" role="presentation" aria-hidden="true" data-index=${index}>
        <div class="skeleton-thumbnail skeleton-shimmer"></div>
        <div class="skeleton-body">
          <div class="skeleton-title-line skeleton-shimmer"></div>
          <div class="skeleton-title-line-short skeleton-shimmer"></div>
          <div class="skeleton-meta-line skeleton-shimmer"></div>
          <div class="skeleton-description-line skeleton-shimmer"></div>
          <div class="skeleton-description-line-short skeleton-shimmer"></div>
        </div>
      </div>
    `;
  }

  /**
   * @param {number} index
   * @returns {import('lit').TemplateResult}
   */
  #renderListItemSkeleton(index) {
    return html`
      <div class="skeleton-list-item" role="presentation" aria-hidden="true" data-index=${index}>
        <div class="skeleton-thumbnail skeleton-shimmer"></div>
        <div class="skeleton-body">
          <div class="skeleton-title-line skeleton-shimmer"></div>
          <div class="skeleton-meta-line skeleton-shimmer"></div>
          <div class="skeleton-description-line skeleton-shimmer"></div>
          <div class="skeleton-description-line-short skeleton-shimmer"></div>
        </div>
      </div>
    `;
  }
}

customElements.define('yt-loading-skeleton', YtLoadingSkeleton);
