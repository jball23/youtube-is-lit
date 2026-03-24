// @ts-check
import { LitElement, html, css } from 'lit';

/**
 * @typedef {'search' | 'bookmarks'} TabId
 */

/**
 * Primary navigation tabs for switching between the Search and Bookmarks views.
 *
 * Implements the ARIA tab panel pattern:
 *  - Container: `role="tablist"`
 *  - Each tab: `role="tab"`, `aria-selected`, `aria-controls`
 *  - Left/Right arrow keys move focus and activate the adjacent tab.
 *
 * The bookmark tab optionally shows a count badge when the user has saved videos.
 *
 * @element yt-nav-tabs
 *
 * @fires {CustomEvent<{ tabId: TabId }>} yt-tab-change - Fires when the active tab changes.
 *
 * @attr {string} active-tab      - The currently active tab: `'search'` or `'bookmarks'`.
 * @attr {number} bookmark-count  - Number of bookmarked videos. Shows badge when > 0.
 */
export class YtNavTabs extends LitElement {
  static styles = css`
    :host {
      display: block;
    }

    .tab-list {
      display: flex;
      border-bottom: 2px solid var(--yt-color-border);
      gap: 0;
    }

    .tab-button {
      position: relative;
      display: inline-flex;
      align-items: center;
      gap: var(--yt-space-xs);
      padding: var(--yt-space-sm) var(--yt-space-lg);
      background: none;
      border: none;
      font-family: var(--yt-font-family-base);
      font-size: var(--yt-font-size-base);
      font-weight: var(--yt-font-weight-medium);
      color: var(--yt-color-text-secondary);
      cursor: pointer;
      transition: color var(--yt-transition-fast);
      white-space: nowrap;
    }

    .tab-button::after {
      content: '';
      position: absolute;
      bottom: -2px;
      left: 0;
      right: 0;
      height: 2px;
      background-color: transparent;
      transition: background-color var(--yt-transition-fast);
    }

    .tab-button:hover {
      color: var(--yt-color-text-primary);
    }

    .tab-button[aria-selected='true'] {
      color: var(--yt-color-accent-primary);
    }

    .tab-button[aria-selected='true']::after {
      background-color: var(--yt-color-accent-primary);
    }

    .tab-button:focus-visible {
      outline: 2px solid var(--yt-color-border-focus);
      outline-offset: -2px;
      border-radius: var(--yt-radius-sm) var(--yt-radius-sm) 0 0;
    }

    .tab-button svg {
      width: 18px;
      height: 18px;
      fill: currentColor;
      flex-shrink: 0;
    }

    .bookmark-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 18px;
      height: 18px;
      padding: 0 var(--yt-space-2xs);
      background-color: var(--yt-color-accent-primary);
      color: var(--yt-color-text-inverse);
      border-radius: var(--yt-radius-full);
      font-size: var(--yt-font-size-xs);
      font-weight: var(--yt-font-weight-bold);
      line-height: 1;
    }
  `;

  static properties = {
    activeTab:     { type: String, attribute: 'active-tab' },
    bookmarkCount: { type: Number, attribute: 'bookmark-count' },
  };

  constructor() {
    super();
    this.activeTab = 'search';
    this.bookmarkCount = 0;
  }

  /**
   * @typedef {{ id: TabId, label: string }} TabDefinition
   * @type {TabDefinition[]}
   */
  #tabs = [
    { id: 'search',    label: 'Search'    },
    { id: 'bookmarks', label: 'Bookmarks' },
  ];

  render() {
    return html`
      <div
        role="tablist"
        aria-label="Main navigation"
        class="tab-list"
        @keydown=${this.#handleKeydown}
      >
        ${this.#tabs.map((tab) => html`
          <button
            id="tab-${tab.id}"
            class="tab-button"
            type="button"
            role="tab"
            aria-selected=${this.activeTab === tab.id}
            aria-controls="panel-${tab.id}"
            tabindex=${this.activeTab === tab.id ? '0' : '-1'}
            @click=${() => this.#activateTab(tab.id)}
          >
            ${tab.id === 'search' ? html`
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
              </svg>
            ` : html`
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2zm0 15l-5-2.18L7 18V5h10v13z"/>
              </svg>
            `}
            ${tab.label}
            ${tab.id === 'bookmarks' && this.bookmarkCount > 0 ? html`
              <span class="bookmark-badge" aria-label="${this.bookmarkCount} saved">
                ${this.bookmarkCount > 99 ? '99+' : this.bookmarkCount}
              </span>
            ` : ''}
          </button>
        `)}
      </div>
    `;
  }

  /**
   * Implements roving tabindex arrow-key navigation for the tab list.
   *
   * @param {KeyboardEvent} event
   * @returns {void}
   */
  #handleKeydown(event) {
    const currentIndex = this.#tabs.findIndex((tab) => tab.id === this.activeTab);

    let nextIndex = currentIndex;

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      nextIndex = (currentIndex + 1) % this.#tabs.length;
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      nextIndex = (currentIndex - 1 + this.#tabs.length) % this.#tabs.length;
    } else if (event.key === 'Home') {
      event.preventDefault();
      nextIndex = 0;
    } else if (event.key === 'End') {
      event.preventDefault();
      nextIndex = this.#tabs.length - 1;
    } else {
      return;
    }

    const nextTab = this.#tabs[nextIndex];
    if (nextTab) {
      this.#activateTab(nextTab.id);
      const tabButton = this.renderRoot.querySelector(`#tab-${nextTab.id}`);
      /** @type {HTMLElement | null} */ (tabButton)?.focus();
    }
  }

  /**
   * @param {TabId} tabId
   * @returns {void}
   */
  #activateTab(tabId) {
    if (tabId === this.activeTab) return;
    this.dispatchEvent(
      new CustomEvent('yt-tab-change', {
        bubbles: true,
        composed: true,
        detail: { tabId },
      }),
    );
  }
}

customElements.define('yt-nav-tabs', YtNavTabs);
