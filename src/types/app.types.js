// @ts-check

/**
 * @fileoverview Application domain types and enum-style constants.
 *
 * Import types in other files via the inline import syntax, e.g.:
 *   at-type {import('../types/app.types.js').BookmarkedVideo}
 *
 * Import runtime constants with a normal ESM import:
 *   import { SortOrder, ViewMode, AppTheme } from '../types/app.types.js'
 */

// ---------------------------------------------------------------------------
// Enum-style constants
// ---------------------------------------------------------------------------

/**
 * Valid sort order values for YouTube search.
 * Maps directly to the `order` parameter in the YouTube Data API v3.
 *
 * @readonly
 * @enum {string}
 */
export const SortOrder = {
  RELEVANCE: 'relevance',
  DATE: 'date',
  RATING: 'rating',
};

/**
 * Display mode for the video results list.
 *
 * @readonly
 * @enum {string}
 */
export const ViewMode = {
  GRID: 'grid',
  LIST: 'list',
};

/**
 * Application color theme.
 *
 * @readonly
 * @enum {string}
 */
export const AppTheme = {
  LIGHT: 'light',
  DARK: 'dark',
};

// ---------------------------------------------------------------------------
// Domain types
// ---------------------------------------------------------------------------

/**
 * A video that has been bookmarked by the user.
 * We store everything needed to render the card so bookmarks work fully
 * offline — no re-fetch required when viewing the bookmarks tab.
 *
 * @typedef {Object} BookmarkedVideo
 * @property {string} videoId           - YouTube video identifier.
 * @property {string} title             - Video title.
 * @property {string} description       - Video description excerpt.
 * @property {string} thumbnailUrl      - URL of the best available thumbnail.
 * @property {string} channelTitle      - Channel display name.
 * @property {string} publishedAt       - ISO 8601 publish date.
 * @property {string} commentCount      - Total comment count (string from API).
 * @property {number} bookmarkedAt      - `Date.now()` timestamp when bookmarked.
 */

/**
 * A normalized view of a video used throughout the UI. Both search results
 * and bookmarked videos are normalized into this shape before being passed
 * to display components.
 *
 * @typedef {Object} NormalizedVideo
 * @property {string}  videoId       - YouTube video identifier.
 * @property {string}  title         - Video title (decoded, plain text).
 * @property {string}  description   - Description excerpt (plain text).
 * @property {string}  thumbnailUrl  - URL of the best available thumbnail.
 * @property {string}  channelTitle  - Channel display name.
 * @property {string}  publishedAt   - ISO 8601 publish date.
 * @property {string}  commentCount  - Total comment count as a display string.
 * @property {boolean} isBookmarked  - Whether the current user has bookmarked this video.
 */

/**
 * A single entry in the user's recent search history.
 *
 * @typedef {Object} SearchHistoryEntry
 * @property {string} query        - The search query string.
 * @property {number} searchedAt   - `Date.now()` timestamp of the search.
 */

/**
 * The value stored in BookmarksContext and passed to consumers.
 *
 * @typedef {Object} BookmarksContextValue
 * @property {BookmarkedVideo[]}                    bookmarkedVideos  - Current list of bookmarks.
 * @property {function(NormalizedVideo): void}       addBookmark       - Add a video to bookmarks.
 * @property {function(string): void}               removeBookmark    - Remove by videoId.
 * @property {function(string): boolean}            isVideoBookmarked - Check if videoId is bookmarked.
 */

/**
 * Options passed to the YouTube search service function.
 *
 * @typedef {Object} YouTubeSearchOptions
 * @property {string} [sortOrder]  - How to order results. Use a SortOrder constant. Defaults to 'relevance'.
 * @property {number}                     [maxResults] - Max results to return (1–50). Defaults to 12.
 * @property {string}                     [pageToken]  - Token for pagination.
 */
