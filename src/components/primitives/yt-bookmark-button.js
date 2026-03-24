// @ts-check
import { LitElement, html, css } from 'lit';
import { property } from 'lit/decorators.js';

/**
 * @typedef {CustomEvent<{ videoId: string }>} BookmarkToggleEvent
 */

/**
 * A toggle button that saves or removes a video from bookmarks.
 *
 * Fires a `yt-bookmark-toggle` custom event (bubbles, composed) when clicked.
 * The parent is responsible for actually updating bookmark state — this
 * component only signals intent.
 *
 * Accessibility:
 *  - `role="button"` (native <button> element)
 *  - `aria-pressed` reflects the current bookmarked state
 *  - `aria-label` describes the action that will happen on click (not the current state)
 *
 * @element yt-bookmark-button
 * @fires {BookmarkToggleEvent} yt-bookmark-toggle - Dispatched when the user clicks the button.
 *
 * @attr {string}  video-id      - The YouTube video ID to bookmark or remove.
 * @attr {boolean} is-bookmarked - Whether the video is currently bookmarked.
 */
export class YtBookmarkButton extends LitElement {
  static styles = css`
    :host {
      display: inline-flex;
    }

    button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: var(--yt-space-2xs);
      padding: var(--yt-space-xs) var(--yt-space-sm);
      border: 1px solid var(--yt-color-border);
      border-radius: var(--yt-radius-full);
      background: transparent;
      color: var(--yt-color-bookmark-inactive);
      font-family: var(--yt-font-family-base);
      font-size: var(--yt-font-size-sm);
      font-weight: var(--yt-font-weight-medium);
      line-height: 1;
      cursor: pointer;
      transition:
        color var(--yt-transition-fast),
        border-color var(--yt-transition-fast),
        background-color var(--yt-transition-fast);
      white-space: nowrap;
    }

    button:hover {
      background-color: var(--yt-color-surface-overlay);
    }

    button:focus-visible {
      outline: 2px solid var(--yt-color-border-focus);
      outline-offset: 2px;
    }

    button[aria-pressed='true'] {
      color: var(--yt-color-bookmark-active);
      border-color: var(--yt-color-bookmark-active);
    }

    svg {
      width: 16px;
      height: 16px;
      flex-shrink: 0;
      fill: currentColor;
    }
  `;

  @property({ type: String, attribute: 'video-id' })
  videoId = '';

  @property({ type: Boolean, attribute: 'is-bookmarked', reflect: true })
  isBookmarked = false;

  render() {
    const actionLabel = this.isBookmarked ? 'Remove from bookmarks' : 'Save to bookmarks';
    const buttonLabel = this.isBookmarked ? 'Saved' : 'Save';

    return html`
      <button
        type="button"
        aria-pressed=${this.isBookmarked}
        aria-label=${actionLabel}
        @click=${this.#handleClick}
      >
        ${this.isBookmarked ? this.#renderBookmarkedIcon() : this.#renderUnbookmarkedIcon()}
        ${buttonLabel}
      </button>
    `;
  }

  /** @returns {import('lit').TemplateResult} */
  #renderBookmarkedIcon() {
    return html`
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2z"/>
      </svg>
    `;
  }

  /** @returns {import('lit').TemplateResult} */
  #renderUnbookmarkedIcon() {
    return html`
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2zm0 15l-5-2.18L7 18V5h10v13z"/>
      </svg>
    `;
  }

  /**
   * @param {MouseEvent} _event
   * @returns {void}
   */
  #handleClick(_event) {
    this.dispatchEvent(
      new CustomEvent('yt-bookmark-toggle', {
        bubbles: true,
        composed: true,
        detail: { videoId: this.videoId },
      }),
    );
  }
}

customElements.define('yt-bookmark-button', YtBookmarkButton);
