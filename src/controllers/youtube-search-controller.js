// @ts-check

/** @import { ReactiveController, ReactiveControllerHost } from 'lit' */
/** @import { NormalizedVideo, YouTubeSearchOptions } from '../types/app.types.js' */
/** @import { YouTubeSearchItem, YouTubeVideoItem } from '../types/youtube.types.js' */

import {
  searchVideos,
  fetchVideoStatistics,
  decodeHtmlEntities,
  YouTubeApiError,
} from "../services/youtube-api-service.js";

/**
 * Reactive controller that manages YouTube search state for a host element.
 *
 * Responsibilities:
 *  - Executes searches via the YouTube API service
 *  - Cancels in-flight requests when a new search begins (AbortController)
 *  - Normalizes raw API responses into {@link NormalizedVideo} objects
 *  - Tracks loading, error, and pagination state
 *  - Triggers host re-renders on every state change
 *
 * Usage:
 *  ```js
 *  class MyElement extends LitElement {
 *    searchController = new YouTubeSearchController(this);
 *  }
 *  ```
 *
 * @implements {ReactiveController}
 */
export class YouTubeSearchController {
  /** @type {ReactiveControllerHost} */
  #host;

  /** @type {AbortController | null} */
  #activeAbortController = null;

  /** @type {NormalizedVideo[]} */
  #normalizedResults = [];

  /** @type {boolean} */
  #isLoading = false;

  /** @type {string} */
  #errorMessage = "";

  /** @type {string} */
  #currentSearchQuery = "";

  /** @type {string} */
  #nextPageToken = "";

  /** @type {string} */
  #previousPageToken = "";

  /** @type {YouTubeSearchOptions} */
  #currentOptions = {};

  /**
   * @param {ReactiveControllerHost} host - The Lit element that owns this controller.
   */
  constructor(host) {
    this.#host = host;
    host.addController(this);
  }

  // ---------------------------------------------------------------------------
  // ReactiveController lifecycle
  // ---------------------------------------------------------------------------

  hostConnected() {
    // Nothing to set up on connect — searches are triggered explicitly.
  }

  hostDisconnected() {
    // Cancel any in-flight request when the host is removed from the DOM.
    this.#cancelActiveRequest();
  }

  // ---------------------------------------------------------------------------
  // Public read-only state
  // ---------------------------------------------------------------------------

  /** @returns {NormalizedVideo[]} The current page of normalized search results. */
  get normalizedResults() {
    return this.#normalizedResults;
  }

  /** @returns {boolean} Whether a search request is currently in flight. */
  get isLoading() {
    return this.#isLoading;
  }

  /** @returns {string} The most recent error message, or empty string if none. */
  get errorMessage() {
    return this.#errorMessage;
  }

  /** @returns {string} The query string used for the current results. */
  get currentSearchQuery() {
    return this.#currentSearchQuery;
  }

  /** @returns {string} Page token for the next page, or empty string if on the last page. */
  get nextPageToken() {
    return this.#nextPageToken;
  }

  /** @returns {string} Page token for the previous page, or empty string if on the first page. */
  get previousPageToken() {
    return this.#previousPageToken;
  }

  /** @returns {boolean} Whether there is a next page of results available. */
  get hasNextPage() {
    return this.#nextPageToken !== "";
  }

  /** @returns {boolean} Whether there is a previous page of results available. */
  get hasPreviousPage() {
    return this.#previousPageToken !== "";
  }

  // ---------------------------------------------------------------------------
  // Public actions
  // ---------------------------------------------------------------------------

  /**
   * Executes a new search. Cancels any in-flight request first.
   * Resets pagination to the first page.
   *
   * @param {string} searchQuery - The keyword string to search for.
   * @param {YouTubeSearchOptions} options - Sort order and max results.
   * @returns {Promise<void>}
   */
  async search(searchQuery, options = {}) {
    this.#currentSearchQuery = searchQuery;
    this.#currentOptions = options;
    await this.#executeSearch(searchQuery, options);
  }

  /**
   * Loads the next page of results for the current query and options.
   * No-ops if there is no next page.
   *
   * @returns {Promise<void>}
   */
  async loadNextPage() {
    if (!this.hasNextPage) return;
    await this.#executeSearch(this.#currentSearchQuery, {
      ...this.#currentOptions,
      pageToken: this.#nextPageToken,
    });
  }

  /**
   * Loads the previous page of results for the current query and options.
   * No-ops if there is no previous page.
   *
   * @returns {Promise<void>}
   */
  async loadPreviousPage() {
    if (!this.hasPreviousPage) return;
    await this.#executeSearch(this.#currentSearchQuery, {
      ...this.#currentOptions,
      pageToken: this.#previousPageToken,
    });
  }

  /**
   * Clears all results and resets state to the initial empty condition.
   *
   * @returns {void}
   */
  clearResults() {
    this.#cancelActiveRequest();
    this.#normalizedResults = [];
    this.#errorMessage = "";
    this.#isLoading = false;
    this.#nextPageToken = "";
    this.#previousPageToken = "";
    this.#currentSearchQuery = "";
    this.#host.requestUpdate();
  }

  // ---------------------------------------------------------------------------
  // Private helpers
  // ---------------------------------------------------------------------------

  /**
   * Core search execution. Cancels any previous request, sets loading state,
   * fetches search results and statistics, then normalizes into NormalizedVideo[].
   *
   * @param {string}               searchQuery - Keyword string.
   * @param {YouTubeSearchOptions} options     - API options including optional pageToken.
   * @returns {Promise<void>}
   */
  async #executeSearch(searchQuery, options) {
    this.#cancelActiveRequest();
    this.#activeAbortController = new AbortController();
    const abortSignal = this.#activeAbortController.signal;

    this.#isLoading = true;
    this.#errorMessage = "";
    this.#host.requestUpdate();

    try {
      const searchResponse = await searchVideos(
        searchQuery,
        options,
        abortSignal,
      );

      const videoIds = searchResponse.items
        .filter((item) => item.id.kind === "youtube#video")
        .map((item) => item.id.videoId);

      const statisticsResponse =
        videoIds.length > 0
          ? await fetchVideoStatistics(videoIds, abortSignal)
          : { items: [] };

      this.#normalizedResults = this.#normalizeResults(
        searchResponse.items,
        statisticsResponse.items,
      );
      this.#nextPageToken = searchResponse.nextPageToken ?? "";
      this.#previousPageToken = searchResponse.prevPageToken ?? "";
      this.#errorMessage = "";
    } catch (error) {
      // AbortError is expected when a newer search cancels this one — not an error.
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }
      if (error instanceof YouTubeApiError) {
        this.#errorMessage = error.message;
      } else {
        this.#errorMessage = "An unexpected error occurred. Please try again.";
        console.error("[YouTubeSearchController] Unexpected error:", error);
      }
      this.#normalizedResults = [];
    } finally {
      this.#isLoading = false;
      this.#host.requestUpdate();
    }
  }

  /**
   * Merges search result items with their corresponding statistics and
   * normalizes both into the {@link NormalizedVideo} shape used by UI components.
   *
   * @param {YouTubeSearchItem[]} searchItems     - Items from search.list response.
   * @param {YouTubeVideoItem[]}  statisticsItems - Items from videos.list response.
   * @returns {NormalizedVideo[]}
   */
  #normalizeResults(searchItems, statisticsItems) {
    const statisticsMap = new Map(
      statisticsItems.map((item) => [item.id, item.statistics]),
    );

    return searchItems
      .filter((item) => item.id.kind === "youtube#video")
      .map((item) => {
        const statistics = statisticsMap.get(item.id.videoId);
        const thumbnailUrl =
          item.snippet.thumbnails.high?.url ??
          item.snippet.thumbnails.medium?.url ??
          item.snippet.thumbnails.default?.url ??
          "";

        return {
          videoId: item.id.videoId,
          title: decodeHtmlEntities(item.snippet.title),
          description: item.snippet.description,
          thumbnailUrl,
          channelTitle: item.snippet.channelTitle,
          publishedAt: item.snippet.publishedAt,
          commentCount: statistics?.commentCount ?? "0",
          isBookmarked: false, // Enriched by the view layer via BookmarksContext.
        };
      });
  }

  /**
   * Aborts the active fetch request, if any.
   *
   * @returns {void}
   */
  #cancelActiveRequest() {
    if (this.#activeAbortController !== null) {
      this.#activeAbortController.abort();
      this.#activeAbortController = null;
    }
  }
}
