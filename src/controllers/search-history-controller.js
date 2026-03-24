// @ts-check

/** @import { ReactiveController, ReactiveControllerHost } from 'lit' */
/** @import { SearchHistoryEntry } from '../types/app.types.js' */

import {
  readFromLocalStorage,
  writeToLocalStorage,
} from '../services/local-storage-service.js';

/** localStorage key for the search history array. */
const SEARCH_HISTORY_STORAGE_KEY = 'yt-search-history';

/** Maximum number of history entries to retain. */
const MAXIMUM_HISTORY_ENTRIES = 10;

/**
 * Reactive controller that manages the user's recent search history.
 *
 * Stores up to {@link MAXIMUM_HISTORY_ENTRIES} entries in localStorage.
 * When a query is added that already exists, it is moved to the top rather
 * than duplicated. The most recent query is always at index 0.
 *
 * @implements {ReactiveController}
 */
export class SearchHistoryController {
  /** @type {ReactiveControllerHost} */
  #host;

  /** @type {SearchHistoryEntry[]} */
  #historyEntries;

  /**
   * @param {ReactiveControllerHost} host - The Lit element that owns this controller.
   */
  constructor(host) {
    this.#host = host;
    host.addController(this);
    this.#historyEntries = readFromLocalStorage(SEARCH_HISTORY_STORAGE_KEY) ?? [];
  }

  // ---------------------------------------------------------------------------
  // ReactiveController lifecycle
  // ---------------------------------------------------------------------------

  hostConnected() {}
  hostDisconnected() {}

  // ---------------------------------------------------------------------------
  // Public read-only state
  // ---------------------------------------------------------------------------

  /**
   * Returns a shallow copy of the history entries, most recent first.
   *
   * @returns {SearchHistoryEntry[]}
   */
  get historyEntries() {
    return [...this.#historyEntries];
  }

  // ---------------------------------------------------------------------------
  // Public actions
  // ---------------------------------------------------------------------------

  /**
   * Adds a query to the top of the history list. If the query already exists
   * it is moved to the top. Trims to {@link MAXIMUM_HISTORY_ENTRIES}.
   * Ignores empty or whitespace-only strings.
   *
   * @param {string} searchQuery - The query string to record.
   * @returns {void}
   */
  addHistoryEntry(searchQuery) {
    const trimmedQuery = searchQuery.trim();
    if (!trimmedQuery) return;

    const deduplicatedEntries = this.#historyEntries.filter(
      (entry) => entry.query !== trimmedQuery,
    );

    /** @type {SearchHistoryEntry} */
    const newEntry = { query: trimmedQuery, searchedAt: Date.now() };

    this.#historyEntries = [newEntry, ...deduplicatedEntries].slice(
      0,
      MAXIMUM_HISTORY_ENTRIES,
    );

    writeToLocalStorage(SEARCH_HISTORY_STORAGE_KEY, this.#historyEntries);
    this.#host.requestUpdate();
  }

  /**
   * Removes a specific query from the history list.
   *
   * @param {string} searchQuery - The query string to remove.
   * @returns {void}
   */
  removeHistoryEntry(searchQuery) {
    this.#historyEntries = this.#historyEntries.filter(
      (entry) => entry.query !== searchQuery,
    );
    writeToLocalStorage(SEARCH_HISTORY_STORAGE_KEY, this.#historyEntries);
    this.#host.requestUpdate();
  }

  /**
   * Removes all history entries.
   *
   * @returns {void}
   */
  clearHistory() {
    this.#historyEntries = [];
    writeToLocalStorage(SEARCH_HISTORY_STORAGE_KEY, this.#historyEntries);
    this.#host.requestUpdate();
  }
}
