// @ts-check

/**
 * @fileoverview JSDoc type definitions mirroring the YouTube Data API v3 response shapes.
 *
 * These types are never executed — the file exists purely for editor type checking.
 * Reference: https://developers.google.com/youtube/v3/docs
 */

// ---------------------------------------------------------------------------
// Shared primitives
// ---------------------------------------------------------------------------

/**
 * A single thumbnail image at one resolution.
 *
 * @typedef {Object} YouTubeThumbnail
 * @property {string} url         - Absolute URL to the thumbnail image.
 * @property {number} width       - Width in pixels.
 * @property {number} height      - Height in pixels.
 */

/**
 * The full set of thumbnail resolutions returned by the API.
 * Not all resolutions are present for every video.
 *
 * @typedef {Object} YouTubeThumbnailSet
 * @property {YouTubeThumbnail} [default]   - 120×90 px.
 * @property {YouTubeThumbnail} [medium]    - 320×180 px.
 * @property {YouTubeThumbnail} [high]      - 480×360 px.
 * @property {YouTubeThumbnail} [standard]  - 640×480 px.
 * @property {YouTubeThumbnail} [maxres]    - 1280×720 px.
 */

// ---------------------------------------------------------------------------
// search.list response
// ---------------------------------------------------------------------------

/**
 * The `id` object returned for each item in a `search.list` response.
 * For video results, `kind` is `"youtube#video"` and `videoId` is populated.
 *
 * @typedef {Object} YouTubeSearchItemId
 * @property {string} kind      - Resource kind, e.g. `"youtube#video"`.
 * @property {string} videoId   - The YouTube video identifier.
 */

/**
 * Snippet data attached to each search result.
 *
 * @typedef {Object} YouTubeSearchItemSnippet
 * @property {string}               publishedAt   - ISO 8601 publish date.
 * @property {string}               channelId     - The channel's unique identifier.
 * @property {string}               title         - Video title (HTML-entity-encoded by API).
 * @property {string}               description   - Short description excerpt.
 * @property {YouTubeThumbnailSet}  thumbnails    - Available thumbnail resolutions.
 * @property {string}               channelTitle  - Display name of the channel.
 */

/**
 * A single item in the `search.list` response.
 *
 * @typedef {Object} YouTubeSearchItem
 * @property {string}                   kind     - `"youtube#searchResult"`.
 * @property {string}                   etag     - Response ETag for caching.
 * @property {YouTubeSearchItemId}      id       - Resource identifier.
 * @property {YouTubeSearchItemSnippet} snippet  - Metadata snippet.
 */

/**
 * Top-level response from `GET /youtube/v3/search`.
 *
 * @typedef {Object} YouTubeSearchListResponse
 * @property {string}               kind            - `"youtube#searchListResponse"`.
 * @property {string}               etag            - Response ETag.
 * @property {string}               [nextPageToken] - Token for the next page of results.
 * @property {string}               [prevPageToken] - Token for the previous page.
 * @property {Object}               pageInfo        - Pagination metadata.
 * @property {number}               pageInfo.totalResults      - Total matching results.
 * @property {number}               pageInfo.resultsPerPage    - Items per page.
 * @property {YouTubeSearchItem[]}  items           - The result items.
 */

// ---------------------------------------------------------------------------
// videos.list response (for statistics)
// ---------------------------------------------------------------------------

/**
 * Statistics for a single video, returned by `videos.list?part=statistics`.
 *
 * @typedef {Object} YouTubeVideoStatistics
 * @property {string} viewCount     - Total view count as a string.
 * @property {string} likeCount     - Total like count as a string.
 * @property {string} commentCount  - Total comment count as a string.
 */

/**
 * Snippet data returned by `videos.list?part=snippet`.
 *
 * @typedef {Object} YouTubeVideoSnippet
 * @property {string}              title        - Full video title.
 * @property {string}              description  - Full video description.
 * @property {YouTubeThumbnailSet} thumbnails   - Available thumbnail resolutions.
 * @property {string}              channelTitle - Channel display name.
 * @property {string}              publishedAt  - ISO 8601 publish date.
 */

/**
 * A single item in the `videos.list` response.
 *
 * @typedef {Object} YouTubeVideoItem
 * @property {string}                kind        - `"youtube#video"`.
 * @property {string}                etag        - Resource ETag.
 * @property {string}                id          - The video identifier.
 * @property {YouTubeVideoSnippet}   [snippet]   - Full snippet (when requested).
 * @property {YouTubeVideoStatistics} [statistics] - Statistics (when requested).
 */

/**
 * Top-level response from `GET /youtube/v3/videos`.
 *
 * @typedef {Object} YouTubeVideoListResponse
 * @property {string}              kind   - `"youtube#videoListResponse"`.
 * @property {string}              etag   - Response ETag.
 * @property {YouTubeVideoItem[]}  items  - The video items.
 */

export {};
