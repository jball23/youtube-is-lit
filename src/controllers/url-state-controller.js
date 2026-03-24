// @ts-check

/** @import { ReactiveController, ReactiveControllerHost } from 'lit' */

import { SortOrder, ViewMode } from '../types/app.types.js';

/**
 * The URL parameter key names used for serializing search state.
 *
 * @readonly
 */
const URL_PARAM_KEYS = /** @type {const} */ ({
  SEARCH_QUERY: 'q',
  SORT_ORDER: 'sort',
  VIEW_MODE: 'view',
});

/**
 * @typedef {Object} UrlSearchState
 * @property {string} searchQuery - The search query from the URL, or empty string.
 * @property {string} sortOrder   - The sort order from the URL, or the default value.
 * @property {string} viewMode    - The view mode from the URL, or the default value.
 */

/**
 * Reactive controller that synchronizes search UI state with the browser URL.
 *
 * On connect, reads `?q=&sort=&view=` from the current URL and exposes them
 * so the host can restore state on initial load or back/forward navigation.
 *
 * On every state change the host calls `updateUrlState()` which writes the
 * new values via `history.replaceState` — no page reload, no history stack
 * pollution, but the URL stays shareable and copy-pasteable.
 *
 * Listens to the `popstate` event so back/forward navigation re-reads the URL
 * and triggers a host re-render, allowing the view to restore the old state.
 *
 * @implements {ReactiveController}
 */
export class UrlStateController {
  /** @type {ReactiveControllerHost} */
  #host;

  /** @type {UrlSearchState} */
  #currentState;

  /** Bound reference kept so the same function can be removed in hostDisconnected. */
  #handlePopState = () => {
    this.#currentState = this.#readStateFromUrl();
    this.#host.requestUpdate();
  };

  /**
   * @param {ReactiveControllerHost} host - The Lit element that owns this controller.
   */
  constructor(host) {
    this.#host = host;
    host.addController(this);
    this.#currentState = this.#readStateFromUrl();
  }

  // ---------------------------------------------------------------------------
  // ReactiveController lifecycle
  // ---------------------------------------------------------------------------

  hostConnected() {
    window.addEventListener('popstate', this.#handlePopState);
  }

  hostDisconnected() {
    window.removeEventListener('popstate', this.#handlePopState);
  }

  // ---------------------------------------------------------------------------
  // Public read-only state
  // ---------------------------------------------------------------------------

  /** @returns {UrlSearchState} The current state as read from the URL. */
  get currentState() {
    return { ...this.#currentState };
  }

  /** @returns {string} The search query from the URL, or empty string. */
  get searchQuery() {
    return this.#currentState.searchQuery;
  }

  /** @returns {string} The sort order from the URL, or the default. */
  get sortOrder() {
    return this.#currentState.sortOrder;
  }

  /** @returns {string} The view mode from the URL, or the default. */
  get viewMode() {
    return this.#currentState.viewMode;
  }

  // ---------------------------------------------------------------------------
  // Public actions
  // ---------------------------------------------------------------------------

  /**
   * Writes new state values to the URL using `history.replaceState`.
   * Only includes params that have non-default, non-empty values to keep
   * URLs clean (e.g. `?q=cats` rather than `?q=cats&sort=relevance&view=grid`).
   *
   * @param {Partial<UrlSearchState>} partialState - The state values to update.
   * @returns {void}
   */
  updateUrlState(partialState) {
    this.#currentState = { ...this.#currentState, ...partialState };

    const urlSearchParams = new URLSearchParams();

    if (this.#currentState.searchQuery) {
      urlSearchParams.set(URL_PARAM_KEYS.SEARCH_QUERY, this.#currentState.searchQuery);
    }
    if (this.#currentState.sortOrder && this.#currentState.sortOrder !== SortOrder.RELEVANCE) {
      urlSearchParams.set(URL_PARAM_KEYS.SORT_ORDER, this.#currentState.sortOrder);
    }
    if (this.#currentState.viewMode && this.#currentState.viewMode !== ViewMode.GRID) {
      urlSearchParams.set(URL_PARAM_KEYS.VIEW_MODE, this.#currentState.viewMode);
    }

    const queryString = urlSearchParams.toString();
    const newUrl = queryString
      ? `${window.location.pathname}?${queryString}`
      : window.location.pathname;

    window.history.replaceState(null, '', newUrl);
  }

  // ---------------------------------------------------------------------------
  // Private helpers
  // ---------------------------------------------------------------------------

  /**
   * Reads and validates the current URL search parameters, returning a
   * {@link UrlSearchState} with safe defaults for any missing or invalid values.
   *
   * @returns {UrlSearchState}
   */
  #readStateFromUrl() {
    const urlSearchParams = new URLSearchParams(window.location.search);

    const rawSortOrder = urlSearchParams.get(URL_PARAM_KEYS.SORT_ORDER) ?? '';
    const rawViewMode = urlSearchParams.get(URL_PARAM_KEYS.VIEW_MODE) ?? '';

    return {
      searchQuery: urlSearchParams.get(URL_PARAM_KEYS.SEARCH_QUERY) ?? '',
      sortOrder: this.#isValidSortOrder(rawSortOrder) ? rawSortOrder : SortOrder.RELEVANCE,
      viewMode: this.#isValidViewMode(rawViewMode) ? rawViewMode : ViewMode.GRID,
    };
  }

  /**
   * Returns true if the value is a valid {@link SortOrder} constant.
   *
   * @param {string} value - The raw URL parameter value.
   * @returns {boolean}
   */
  #isValidSortOrder(value) {
    return Object.values(SortOrder).includes(value);
  }

  /**
   * Returns true if the value is a valid {@link ViewMode} constant.
   *
   * @param {string} value - The raw URL parameter value.
   * @returns {boolean}
   */
  #isValidViewMode(value) {
    return Object.values(ViewMode).includes(value);
  }
}
