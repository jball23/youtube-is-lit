// @ts-check
import { LitElement, html, css } from 'lit';

/**
 * A centered empty state illustration with a heading and supporting text.
 *
 * Accepts a `variant` prop that swaps the icon and default copy between
 * the two common use cases: no search results and no bookmarks saved.
 * Both the heading and subheading can be overridden via properties for
 * one-off messaging without creating a new component.
 *
 * @element yt-empty-state
 *
 * @attr {string} variant    - `'search'` (default) or `'bookmarks'`.
 * @attr {string} [heading]  - Override the default heading text.
 * @attr {string} [subheading] - Override the default subheading text.
 */
export class YtEmptyState extends LitElement {
  static styles = css`
    :host {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: var(--yt-space-2xl) var(--yt-space-lg);
      gap: var(--yt-space-md);
      min-height: 280px;
    }

    .empty-state-icon {
      width: 64px;
      height: 64px;
      color: var(--yt-color-text-tertiary);
    }

    .empty-state-icon svg {
      width: 100%;
      height: 100%;
      fill: currentColor;
    }

    .empty-state-heading {
      font-size: var(--yt-font-size-xl);
      font-weight: var(--yt-font-weight-bold);
      color: var(--yt-color-text-primary);
      margin: 0;
    }

    .empty-state-subheading {
      font-size: var(--yt-font-size-base);
      color: var(--yt-color-text-secondary);
      margin: 0;
      max-width: 36ch;
      line-height: var(--yt-line-height-base);
    }
  `;

  static properties = {
    variant:    { type: String },
    heading:    { type: String },
    subheading: { type: String },
  };

  constructor() {
    super();
    this.variant = 'search';
    this.heading = '';
    this.subheading = '';
  }

  render() {
    const defaultCopy = this.#getDefaultCopy();

    return html`
      <span class="empty-state-icon" aria-hidden="true">
        ${this.variant === 'bookmarks'
          ? this.#renderBookmarksIcon()
          : this.#renderSearchIcon()}
      </span>
      <h2 class="empty-state-heading">
        ${this.heading || defaultCopy.heading}
      </h2>
      <p class="empty-state-subheading">
        ${this.subheading || defaultCopy.subheading}
      </p>
    `;
  }

  /**
   * @returns {{ heading: string, subheading: string }}
   */
  #getDefaultCopy() {
    if (this.variant === 'bookmarks') {
      return {
        heading: 'No saved videos yet',
        subheading: 'Videos you save will appear here. Search for something and click "Save" to get started.',
      };
    }
    return {
      heading: 'Search for videos',
      subheading: 'Enter a keyword above to find videos on YouTube.',
    };
  }

  /** @returns {import('lit').TemplateResult} */
  #renderSearchIcon() {
    return html`
      <svg viewBox="0 0 24 24">
        <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
      </svg>
    `;
  }

  /** @returns {import('lit').TemplateResult} */
  #renderBookmarksIcon() {
    return html`
      <svg viewBox="0 0 24 24">
        <path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2zm0 15l-5-2.18L7 18V5h10v13z"/>
      </svg>
    `;
  }
}

customElements.define('yt-empty-state', YtEmptyState);
