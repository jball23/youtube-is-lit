// @ts-check
import { LitElement, html, css } from 'lit';
import { SortOrder } from '../../types/app.types.js';

/**
 * Segmented control for selecting the YouTube search sort order.
 *
 * Uses the ARIA radio group pattern: the container has `role="radiogroup"`
 * and each button has `role="radio"` + `aria-checked`. Arrow keys move
 * between options per the ARIA authoring practices.
 *
 * @element yt-sort-controls
 *
 * @fires {CustomEvent<{ sortOrder: string }>} yt-sort-change - Fires when selection changes.
 *
 * @attr {string} active-sort - The currently active sort order value.
 */
export class YtSortControls extends LitElement {
  static styles = css`
    :host {
      display: block;
    }

    .sort-group {
      display: inline-flex;
      border: 1px solid var(--yt-color-border);
      border-radius: var(--yt-radius-full);
      overflow: hidden;
      background-color: var(--yt-color-surface);
    }

    .sort-option {
      padding: var(--yt-space-xs) var(--yt-space-md);
      background: none;
      border: none;
      font-family: var(--yt-font-family-base);
      font-size: var(--yt-font-size-sm);
      font-weight: var(--yt-font-weight-medium);
      color: var(--yt-color-text-secondary);
      cursor: pointer;
      transition:
        background-color var(--yt-transition-fast),
        color var(--yt-transition-fast);
      white-space: nowrap;
      position: relative;
    }

    .sort-option + .sort-option::before {
      content: '';
      position: absolute;
      left: 0;
      top: 20%;
      height: 60%;
      width: 1px;
      background-color: var(--yt-color-border);
    }

    .sort-option:hover {
      background-color: var(--yt-color-surface-overlay);
      color: var(--yt-color-text-primary);
    }

    .sort-option[aria-checked='true'] {
      background-color: var(--yt-color-accent-primary);
      color: var(--yt-color-text-inverse);
    }

    .sort-option[aria-checked='true'] + .sort-option::before {
      display: none;
    }

    .sort-option:focus-visible {
      outline: 2px solid var(--yt-color-border-focus);
      outline-offset: -2px;
    }
  `;

  static properties = {
    activeSort: { type: String, attribute: 'active-sort' },
  };

  constructor() {
    super();
    this.activeSort = SortOrder.RELEVANCE;
  }

  /**
   * @typedef {{ label: string, value: string }} SortOption
   * @type {SortOption[]}
   */
  #sortOptions = [
    { label: 'Relevance', value: SortOrder.RELEVANCE },
    { label: 'Date',      value: SortOrder.DATE },
    { label: 'Rating',    value: SortOrder.RATING },
  ];

  render() {
    return html`
      <div
        role="radiogroup"
        aria-label="Sort results by"
        class="sort-group"
        @keydown=${this.#handleKeydown}
      >
        ${this.#sortOptions.map((option) => html`
          <button
            class="sort-option"
            type="button"
            role="radio"
            aria-checked=${this.activeSort === option.value}
            tabindex=${this.activeSort === option.value ? '0' : '-1'}
            @click=${() => this.#selectOption(option.value)}
          >${option.label}</button>
        `)}
      </div>
    `;
  }

  /**
   * Implements roving tabindex arrow-key navigation for the radio group.
   *
   * @param {KeyboardEvent} event
   * @returns {void}
   */
  #handleKeydown(event) {
    const currentIndex = this.#sortOptions.findIndex(
      (option) => option.value === this.activeSort,
    );

    let nextIndex = currentIndex;

    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      nextIndex = (currentIndex + 1) % this.#sortOptions.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      nextIndex = (currentIndex - 1 + this.#sortOptions.length) % this.#sortOptions.length;
    } else {
      return;
    }

    const nextOption = this.#sortOptions[nextIndex];
    if (nextOption) {
      this.#selectOption(nextOption.value);
      const buttons = this.renderRoot.querySelectorAll('.sort-option');
      /** @type {HTMLElement | undefined} */ (buttons[nextIndex])?.focus();
    }
  }

  /**
   * @param {string} sortOrderValue
   * @returns {void}
   */
  #selectOption(sortOrderValue) {
    if (sortOrderValue === this.activeSort) return;
    this.dispatchEvent(
      new CustomEvent('yt-sort-change', {
        bubbles: true,
        composed: true,
        detail: { sortOrder: sortOrderValue },
      }),
    );
  }
}

customElements.define('yt-sort-controls', YtSortControls);
