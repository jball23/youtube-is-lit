// @ts-check
import { LitElement, html, css } from 'lit';

/** @import { SearchHistoryEntry } from '../../types/app.types.js' */

/** Milliseconds to wait after the user stops typing before firing a search. */
const DEBOUNCE_DELAY_MS = 400;

/**
 * Search input with debounced submission and a recent-searches dropdown.
 *
 * Fires `yt-search-submit` after the debounce delay or immediately on Enter.
 * The history dropdown appears on focus when `historyEntries` is non-empty
 * and is fully keyboard-navigable (↑/↓ to move, Enter to select, Escape to close).
 *
 * The component owns the debounce timer but does NOT own the history data —
 * history entries are passed in as a property so the parent controls storage.
 *
 * Accessibility:
 *  - Input uses `role="combobox"` + `aria-expanded` + `aria-controls` pointing
 *    to the dropdown listbox.
 *  - History items use `role="option"` + `aria-selected`.
 *  - Submit and clear buttons have descriptive `aria-label` attributes.
 *
 * @element yt-search-bar
 *
 * @fires {CustomEvent<{ query: string }>} yt-search-submit - Debounced search intent.
 * @fires {CustomEvent<{ query: string }>} yt-history-remove - User removed a history entry.
 *
 * @attr {string} initial-query - Pre-fills the input (e.g. restored from URL state).
 */
export class YtSearchBar extends LitElement {
  static styles = css`
    :host {
      display: block;
      position: relative;
    }

    form {
      display: flex;
      gap: var(--yt-space-xs);
    }

    .input-wrapper {
      position: relative;
      flex: 1;
    }

    .search-input {
      width: 100%;
      padding: var(--yt-space-sm) var(--yt-space-xl) var(--yt-space-sm) var(--yt-space-md);
      font-family: var(--yt-font-family-base);
      font-size: var(--yt-font-size-base);
      color: var(--yt-color-text-primary);
      background-color: var(--yt-color-surface);
      border: 1px solid var(--yt-color-border);
      border-radius: var(--yt-radius-full);
      outline: none;
      box-sizing: border-box;
      transition: border-color var(--yt-transition-fast);
      -webkit-appearance: none;
      appearance: none;
    }

    .search-input:focus {
      border-color: var(--yt-color-border-focus);
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--yt-color-border-focus) 20%, transparent);
    }

    .clear-button {
      position: absolute;
      right: var(--yt-space-sm);
      top: 50%;
      transform: translateY(-50%);
      display: flex;
      align-items: center;
      justify-content: center;
      width: 20px;
      height: 20px;
      border: none;
      background: none;
      color: var(--yt-color-text-tertiary);
      cursor: pointer;
      padding: 0;
      border-radius: var(--yt-radius-full);
      transition: color var(--yt-transition-fast);
    }

    .clear-button:hover { color: var(--yt-color-text-primary); }
    .clear-button:focus-visible {
      outline: 2px solid var(--yt-color-border-focus);
      outline-offset: 2px;
    }
    .clear-button svg { width: 16px; height: 16px; fill: currentColor; }

    .submit-button {
      display: inline-flex;
      align-items: center;
      gap: var(--yt-space-xs);
      padding: var(--yt-space-sm) var(--yt-space-md);
      background-color: var(--yt-color-accent-primary);
      color: var(--yt-color-text-inverse);
      border: none;
      border-radius: var(--yt-radius-full);
      font-family: var(--yt-font-family-base);
      font-size: var(--yt-font-size-sm);
      font-weight: var(--yt-font-weight-medium);
      cursor: pointer;
      white-space: nowrap;
      transition: background-color var(--yt-transition-fast);
    }

    .submit-button:hover { background-color: var(--yt-color-accent-primary-hover); }
    .submit-button:focus-visible {
      outline: 2px solid var(--yt-color-border-focus);
      outline-offset: 2px;
    }
    .submit-button svg { width: 16px; height: 16px; fill: currentColor; }

    /* --- History Dropdown --- */
    .history-dropdown {
      position: absolute;
      top: calc(100% + var(--yt-space-xs));
      left: 0;
      right: 0;
      background-color: var(--yt-color-surface-elevated);
      border: 1px solid var(--yt-color-border);
      border-radius: var(--yt-radius-md);
      box-shadow: var(--yt-shadow-dropdown);
      list-style: none;
      margin: 0;
      padding: var(--yt-space-xs) 0;
      z-index: 100;
      max-height: 280px;
      overflow-y: auto;
    }

    .history-dropdown-header {
      padding: var(--yt-space-xs) var(--yt-space-md);
      font-size: var(--yt-font-size-xs);
      font-weight: var(--yt-font-weight-bold);
      color: var(--yt-color-text-tertiary);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .history-option {
      display: flex;
      align-items: center;
      gap: var(--yt-space-sm);
      padding: var(--yt-space-xs) var(--yt-space-md);
      cursor: pointer;
      font-size: var(--yt-font-size-sm);
      color: var(--yt-color-text-primary);
      transition: background-color var(--yt-transition-fast);
    }

    .history-option:hover,
    .history-option[aria-selected='true'] {
      background-color: var(--yt-color-surface-overlay);
    }

    .history-option-icon {
      flex-shrink: 0;
      width: 14px;
      height: 14px;
      color: var(--yt-color-text-tertiary);
    }

    .history-option-icon svg { width: 100%; height: 100%; fill: currentColor; }

    .history-option-text { flex: 1; }

    .history-remove-button {
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 20px;
      height: 20px;
      border: none;
      background: none;
      color: var(--yt-color-text-tertiary);
      cursor: pointer;
      padding: 0;
      border-radius: var(--yt-radius-full);
      opacity: 0;
      transition: opacity var(--yt-transition-fast), color var(--yt-transition-fast);
    }

    .history-option:hover .history-remove-button,
    .history-option[aria-selected='true'] .history-remove-button {
      opacity: 1;
    }

    .history-remove-button:hover { color: var(--yt-color-accent-danger); }
    .history-remove-button:focus-visible {
      outline: 2px solid var(--yt-color-border-focus);
      outline-offset: 2px;
      opacity: 1;
    }
    .history-remove-button svg { width: 14px; height: 14px; fill: currentColor; }
  `;

  static properties = {
    initialQuery:        { type: String, attribute: 'initial-query' },
    historyEntries:      { type: Array },
    _currentInputValue:  { state: true },
    _isDropdownOpen:     { state: true },
    _focusedHistoryIndex:{ state: true },
  };

  constructor() {
    super();
    this.initialQuery = '';
    /** @type {SearchHistoryEntry[]} */
    this.historyEntries = [];
    this._currentInputValue = '';
    this._isDropdownOpen = false;
    this._focusedHistoryIndex = -1;
  }

  /** @returns {HTMLInputElement | null} */
  get #searchInputElement() {
    return /** @type {HTMLInputElement | null} */ (
      this.renderRoot?.querySelector('.search-input') ?? null
    );
  }

  /** @type {number | null} */
  #debounceTimerId = null;

  connectedCallback() {
    super.connectedCallback();
    if (this.initialQuery) {
      this._currentInputValue = this.initialQuery;
    }
    document.addEventListener('click', this.#handleOutsideClick);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this.#debounceTimerId !== null) clearTimeout(this.#debounceTimerId);
    document.removeEventListener('click', this.#handleOutsideClick);
  }

  /**
   * Exposes a method so the parent view can programmatically focus the input
   * (e.g. from a keyboard shortcut).
   *
   * @returns {void}
   */
  focusInput() {
    this.#searchInputElement?.focus();
  }

  render() {
    const hasValue = this._currentInputValue.length > 0;
    const showDropdown = this._isDropdownOpen && this.historyEntries.length > 0;
    const dropdownId = 'search-history-listbox';

    return html`
      <form role="search" @submit=${this.#handleFormSubmit}>
        <div class="input-wrapper">
          <input
            class="search-input"
            type="search"
            placeholder="Search YouTube…"
            aria-label="Search videos"
            role="combobox"
            aria-expanded=${showDropdown}
            aria-controls=${dropdownId}
            aria-autocomplete="list"
            aria-activedescendant=${this._focusedHistoryIndex >= 0
              ? `history-option-${this._focusedHistoryIndex}`
              : ''}
            .value=${this._currentInputValue}
            @input=${this.#handleInput}
            @focus=${this.#handleInputFocus}
            @keydown=${this.#handleInputKeydown}
          />
          ${hasValue ? html`
            <button
              class="clear-button"
              type="button"
              aria-label="Clear search"
              @click=${this.#handleClear}
            >
              <svg viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
            </button>
          ` : ''}

          ${showDropdown ? this.#renderDropdown(dropdownId) : ''}
        </div>

        <button class="submit-button" type="submit" aria-label="Search">
          <svg viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>
          Search
        </button>
      </form>
    `;
  }

  /**
   * @param {string} dropdownId
   * @returns {import('lit').TemplateResult}
   */
  #renderDropdown(dropdownId) {
    return html`
      <ul
        id=${dropdownId}
        class="history-dropdown"
        role="listbox"
        aria-label="Recent searches"
      >
        <li class="history-dropdown-header" role="presentation">Recent searches</li>
        ${this.historyEntries.map((entry, index) => html`
          <li
            id="history-option-${index}"
            class="history-option"
            role="option"
            aria-selected=${this._focusedHistoryIndex === index}
            @click=${() => this.#selectHistoryEntry(entry.query)}
          >
            <span class="history-option-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24"><path d="M13 3a9 9 0 0 0-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42A8.954 8.954 0 0 0 13 21a9 9 0 0 0 0-18zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z"/></svg>
            </span>
            <span class="history-option-text">${entry.query}</span>
            <button
              class="history-remove-button"
              type="button"
              aria-label="Remove ${entry.query} from history"
              @click=${(/** @type {MouseEvent} */ event) => this.#removeHistoryEntry(event, entry.query)}
            >
              <svg viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
            </button>
          </li>
        `)}
      </ul>
    `;
  }

  /** @param {Event} event */
  #handleInput(event) {
    const inputElement = /** @type {HTMLInputElement} */ (event.target);
    this._currentInputValue = inputElement.value;
    this._focusedHistoryIndex = -1;

    if (this.#debounceTimerId !== null) clearTimeout(this.#debounceTimerId);
    this.#debounceTimerId = setTimeout(() => {
      if (this._currentInputValue.trim()) {
        this.#emitSearchSubmit(this._currentInputValue.trim());
      }
    }, DEBOUNCE_DELAY_MS);
  }

  /** @param {FocusEvent} _event */
  #handleInputFocus(_event) {
    this._isDropdownOpen = true;
  }

  /** @param {KeyboardEvent} event */
  #handleInputKeydown(event) {
    const visibleEntries = this.historyEntries;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this._focusedHistoryIndex = Math.min(
        this._focusedHistoryIndex + 1,
        visibleEntries.length - 1,
      );
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      this._focusedHistoryIndex = Math.max(this._focusedHistoryIndex - 1, -1);
    } else if (event.key === 'Enter' && this._focusedHistoryIndex >= 0) {
      event.preventDefault();
      const selectedEntry = visibleEntries[this._focusedHistoryIndex];
      if (selectedEntry) this.#selectHistoryEntry(selectedEntry.query);
    } else if (event.key === 'Escape' || event.key === 'Tab') {
      this._isDropdownOpen = false;
      this._focusedHistoryIndex = -1;
    }
  }

  /** @param {SubmitEvent} event */
  #handleFormSubmit(event) {
    event.preventDefault();
    if (this.#debounceTimerId !== null) clearTimeout(this.#debounceTimerId);
    const trimmedQuery = this._currentInputValue.trim();
    if (trimmedQuery) this.#emitSearchSubmit(trimmedQuery);
    this._isDropdownOpen = false;
  }

  #handleClear() {
    this._currentInputValue = '';
    this._isDropdownOpen = false;
    if (this.#debounceTimerId !== null) clearTimeout(this.#debounceTimerId);
    this.#searchInputElement?.focus();
  }

  /** @param {string} query */
  #selectHistoryEntry(query) {
    this._currentInputValue = query;
    this._isDropdownOpen = false;
    this._focusedHistoryIndex = -1;
    this.#emitSearchSubmit(query);
  }

  /**
   * @param {MouseEvent} event
   * @param {string} query
   */
  #removeHistoryEntry(event, query) {
    event.stopPropagation();
    this.dispatchEvent(
      new CustomEvent('yt-history-remove', {
        bubbles: true,
        composed: true,
        detail: { query },
      }),
    );
  }

  /** @param {string} query */
  #emitSearchSubmit(query) {
    this.dispatchEvent(
      new CustomEvent('yt-search-submit', {
        bubbles: true,
        composed: true,
        detail: { query },
      }),
    );
  }

  /** @param {MouseEvent} event */
  #handleOutsideClick = (event) => {
    if (!this.contains(/** @type {Node} */ (event.target))) {
      this._isDropdownOpen = false;
      this._focusedHistoryIndex = -1;
    }
  };
}

customElements.define('yt-search-bar', YtSearchBar);
