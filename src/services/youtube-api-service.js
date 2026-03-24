// @ts-check

/**
 * @fileoverview YouTube Data API v3 service functions.
 *
 * Pure functions — no Lit dependency, no side effects beyond fetch().
 * Every function accepts an AbortSignal so callers can cancel in-flight
 * requests when a new search supersedes the previous one.
 *
 * API key is read from the Vite environment variable VITE_YOUTUBE_API_KEY.
 * Never embed the key directly in source code.
 */

/** @import { YouTubeSearchListResponse, YouTubeVideoListResponse } from '../types/youtube.types.js' */
/** @import { YouTubeSearchOptions } from '../types/app.types.js' */

const YOUTUBE_API_BASE_URL = 'https://www.googleapis.com/youtube/v3';

/**
 * The API key injected at build time by Vite from the .env file.
 * Will be an empty string in development if .env is not present.
 *
 * @type {string}
 */
const apiKey = import.meta.env.VITE_YOUTUBE_API_KEY ?? '';

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Searches YouTube for videos matching the given query.
 * Only returns items where `id.kind === "youtube#video"` to exclude
 * channel and playlist results.
 *
 * @param {string}               searchQuery  - The keyword string to search for.
 * @param {YouTubeSearchOptions} options      - Pagination, sort order, max results.
 * @param {AbortSignal}          abortSignal  - Signal to cancel the request mid-flight.
 * @returns {Promise<YouTubeSearchListResponse>}
 * @throws {YouTubeApiError} On non-2xx HTTP responses or network failures.
 */
export async function searchVideos(searchQuery, options, abortSignal) {
  const searchParams = new URLSearchParams({
    part: 'snippet',
    type: 'video',
    q: searchQuery,
    order: options.sortOrder ?? 'relevance',
    maxResults: String(options.maxResults ?? 12),
    key: apiKey,
  });

  if (options.pageToken) {
    searchParams.set('pageToken', options.pageToken);
  }

  const requestUrl = `${YOUTUBE_API_BASE_URL}/search?${searchParams.toString()}`;
  const response = await safeFetch(requestUrl, abortSignal);
  return /** @type {YouTubeSearchListResponse} */ (await response.json());
}

/**
 * Fetches statistics (view count, like count, comment count) for a batch of
 * video IDs. The YouTube API accepts up to 50 IDs per request.
 *
 * @param {string[]}    videoIds    - Array of YouTube video ID strings.
 * @param {AbortSignal} abortSignal - Signal to cancel the request mid-flight.
 * @returns {Promise<YouTubeVideoListResponse>}
 * @throws {YouTubeApiError} On non-2xx HTTP responses or network failures.
 */
export async function fetchVideoStatistics(videoIds, abortSignal) {
  const searchParams = new URLSearchParams({
    part: 'statistics',
    id: videoIds.join(','),
    key: apiKey,
  });

  const requestUrl = `${YOUTUBE_API_BASE_URL}/videos?${searchParams.toString()}`;
  const response = await safeFetch(requestUrl, abortSignal);
  return /** @type {YouTubeVideoListResponse} */ (await response.json());
}

/**
 * Normalizes a raw API title string by decoding HTML entities.
 * YouTube's API returns titles like "Rock &amp; Roll" — this converts
 * them to "Rock & Roll" for safe display via textContent.
 *
 * This approach is XSS-safe: we create a detached element that never enters
 * the live DOM, and we read `.textContent` (not `.innerHTML`) from it.
 *
 * @param {string} rawTitle - The HTML-entity-encoded title from the API.
 * @returns {string} The decoded plain-text title.
 */
export function decodeHtmlEntities(rawTitle) {
  const detachedElement = document.createElement('textarea');
  detachedElement.innerHTML = rawTitle;
  return detachedElement.value;
}

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

/**
 * Wrapper around `fetch` that throws a typed {@link YouTubeApiError} on
 * non-2xx responses instead of resolving with an error body.
 *
 * @param {string}      requestUrl  - The fully-qualified URL to fetch.
 * @param {AbortSignal} abortSignal - Signal to cancel the request.
 * @returns {Promise<Response>}
 * @throws {YouTubeApiError}
 */
async function safeFetch(requestUrl, abortSignal) {
  const response = await fetch(requestUrl, { signal: abortSignal });

  if (!response.ok) {
    let errorMessage = `YouTube API error: ${response.status} ${response.statusText}`;
    try {
      const errorBody = await response.json();
      const apiErrorMessage = errorBody?.error?.message;
      if (typeof apiErrorMessage === 'string') {
        errorMessage = apiErrorMessage;
      }
    } catch {
      // Body was not JSON — use the status text message constructed above.
    }
    throw new YouTubeApiError(errorMessage, response.status);
  }

  return response;
}

// ---------------------------------------------------------------------------
// Error class
// ---------------------------------------------------------------------------

/**
 * Typed error thrown by YouTube API service functions.
 * Carries the HTTP status code alongside the message so callers can
 * distinguish rate-limit errors (429) from auth errors (403), etc.
 */
export class YouTubeApiError extends Error {
  /**
   * @param {string} message    - Human-readable error description.
   * @param {number} statusCode - HTTP status code from the API response.
   */
  constructor(message, statusCode) {
    super(message);
    this.name = 'YouTubeApiError';

    /** @type {number} HTTP status code from the API response. */
    this.statusCode = statusCode;
  }
}
