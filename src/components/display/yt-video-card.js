// @ts-check
import { LitElement, html, css } from 'lit';
import '../primitives/yt-bookmark-button.js';

/**
 * Displays a single video in grid card layout.
 *
 * Performance:
 *  - Thumbnail is lazy-loaded via IntersectionObserver. The `<img>` has no
 *    `src` until the card enters the viewport (+ 100px root margin), so
 *    50 off-screen cards produce zero image requests on initial render.
 *
 * Security:
 *  - All API-derived strings are interpolated inside Lit's `html` template
 *    literal, which auto-escapes values. No `innerHTML` or `unsafeHTML` used.
 *  - The video URL is constructed from a validated ID, not taken raw from the API.
 *
 * @element yt-video-card
 *
 * @attr {string}  video-id      - YouTube video identifier.
 * @attr {string}  title         - Video title (plain text, already decoded).
 * @attr {string}  description   - Description excerpt.
 * @attr {string}  thumbnail-url - Thumbnail image URL.
 * @attr {string}  channel-title - Channel display name.
 * @attr {string}  published-at  - ISO 8601 publish date.
 * @attr {string}  comment-count - Total comment count string from API.
 * @attr {boolean} is-bookmarked - Whether this video is currently bookmarked.
 */
export class YtVideoCard extends LitElement {
  static styles = css`
    :host {
      display: block;
      height: 100%;
    }

    .card {
      display: flex;
      flex-direction: column;
      background-color: var(--yt-color-surface);
      border-radius: var(--yt-radius-md);
      overflow: hidden;
      box-shadow: var(--yt-shadow-card);
      transition: box-shadow var(--yt-transition-base), transform var(--yt-transition-base);
      height: 100%;
    }

    .card:hover {
      box-shadow: var(--yt-shadow-card-hover);
      transform: translateY(-2px);
    }

    /* --- Thumbnail --- */
    .thumbnail-wrapper {
      position: relative;
      width: 100%;
      aspect-ratio: 16 / 9;
      background-color: var(--yt-skeleton-base);
      overflow: hidden;
    }

    .thumbnail-image {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      transition: opacity var(--yt-transition-base);
      opacity: 0;
    }

    .thumbnail-image.is-loaded {
      opacity: 1;
    }

    /* --- Body --- */
    .card-body {
      display: flex;
      flex-direction: column;
      flex: 1;
      padding: var(--yt-space-sm);
      gap: var(--yt-space-xs);
    }

    .video-title-link {
      font-size: var(--yt-font-size-sm);
      font-weight: var(--yt-font-weight-bold);
      color: var(--yt-color-text-primary);
      text-decoration: none;
      line-height: var(--yt-line-height-tight);
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .video-title-link:hover {
      color: var(--yt-color-text-link);
    }

    .video-title-link:focus-visible {
      outline: 2px solid var(--yt-color-border-focus);
      outline-offset: 2px;
      border-radius: var(--yt-radius-sm);
    }

    .channel-title {
      font-size: var(--yt-font-size-xs);
      color: var(--yt-color-text-secondary);
      margin: 0;
    }

    .video-description {
      font-size: var(--yt-font-size-xs);
      color: var(--yt-color-text-secondary);
      line-height: var(--yt-line-height-base);
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      flex: 1;
      margin: 0;
    }

    .card-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--yt-space-xs);
      padding-top: var(--yt-space-xs);
      border-top: 1px solid var(--yt-color-border);
      margin-top: auto;
    }

    .video-meta {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .meta-item {
      font-size: var(--yt-font-size-xs);
      color: var(--yt-color-text-tertiary);
    }
  `;

  static properties = {
    videoId:      { type: String,  attribute: 'video-id' },
    title:        { type: String },
    description:  { type: String },
    thumbnailUrl: { type: String,  attribute: 'thumbnail-url' },
    channelTitle: { type: String,  attribute: 'channel-title' },
    publishedAt:  { type: String,  attribute: 'published-at' },
    commentCount: { type: String,  attribute: 'comment-count' },
    isBookmarked: { type: Boolean, attribute: 'is-bookmarked' },
  };

  constructor() {
    super();
    this.videoId = '';
    this.title = '';
    this.description = '';
    this.thumbnailUrl = '';
    this.channelTitle = '';
    this.publishedAt = '';
    this.commentCount = '0';
    this.isBookmarked = false;
  }

  /** @type {IntersectionObserver | null} */
  #thumbnailObserver = null;

  /** @type {HTMLImageElement | null} */
  #thumbnailImageElement = null;

  connectedCallback() {
    super.connectedCallback();
    this.#setupThumbnailObserver();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.#thumbnailObserver?.disconnect();
    this.#thumbnailObserver = null;
  }

  firstUpdated() {
    this.#thumbnailImageElement = this.renderRoot.querySelector('.thumbnail-image');
    this.#setupThumbnailObserver();
  }

  render() {
    const videoUrl = `https://www.youtube.com/watch?v=${encodeURIComponent(this.videoId)}`;

    return html`
      <article class="card" aria-label=${this.title}>
        <div class="thumbnail-wrapper">
          <img
            class="thumbnail-image"
            alt=${this.title}
            width="320"
            height="180"
            loading="lazy"
            decoding="async"
          />
        </div>

        <div class="card-body">
          <a
            class="video-title-link"
            href=${videoUrl}
            target="_blank"
            rel="noopener noreferrer"
          >${this.title}</a>

          <p class="channel-title">${this.channelTitle}</p>
          <p class="video-description">${this.description}</p>

          <div class="card-footer">
            <div class="video-meta">
              <span class="meta-item">${formatCommentCount(this.commentCount)} comments</span>
              <span class="meta-item">${formatRelativeDate(this.publishedAt)}</span>
            </div>
            <yt-bookmark-button
              video-id=${this.videoId}
              ?is-bookmarked=${this.isBookmarked}
            ></yt-bookmark-button>
          </div>
        </div>
      </article>
    `;
  }

  /**
   * Creates an IntersectionObserver that sets the thumbnail `src` the first
   * time this card scrolls into view, then immediately disconnects.
   *
   * @returns {void}
   */
  #setupThumbnailObserver() {
    if (this.#thumbnailObserver || !this.thumbnailUrl) return;

    this.#thumbnailObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            this.#loadThumbnail();
            this.#thumbnailObserver?.disconnect();
            this.#thumbnailObserver = null;
          }
        });
      },
      { rootMargin: '100px' },
    );

    this.#thumbnailObserver.observe(this);
  }

  /**
   * Sets the thumbnail `src` and wires up the load event to fade it in.
   *
   * @returns {void}
   */
  #loadThumbnail() {
    if (!this.#thumbnailImageElement || !this.thumbnailUrl) return;

    this.#thumbnailImageElement.addEventListener(
      'load',
      () => this.#thumbnailImageElement?.classList.add('is-loaded'),
      { once: true },
    );
    this.#thumbnailImageElement.src = this.thumbnailUrl;
  }
}

// ---------------------------------------------------------------------------
// Module-level formatting helpers (pure functions, no side effects)
// ---------------------------------------------------------------------------

/**
 * Formats a raw comment count string from the API into a compact display
 * string, e.g. `"1234567"` → `"1.2M"`.
 *
 * @param {string} rawCount - The count string from the YouTube API.
 * @returns {string}
 */
function formatCommentCount(rawCount) {
  const count = parseInt(rawCount, 10);
  if (Number.isNaN(count)) return '0';
  return new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(count);
}

/**
 * Formats an ISO 8601 date string as a human-readable relative time,
 * e.g. `"2 years ago"`, using the native `Intl.RelativeTimeFormat` API.
 *
 * @param {string} isoDateString - ISO 8601 date string from the API.
 * @returns {string}
 */
function formatRelativeDate(isoDateString) {
  if (!isoDateString) return '';
  const publishedDate = new Date(isoDateString);
  if (Number.isNaN(publishedDate.getTime())) return '';

  const secondsElapsed = (Date.now() - publishedDate.getTime()) / 1000;
  const formatter = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

  const MINUTE = 60;
  const HOUR = MINUTE * 60;
  const DAY = HOUR * 24;
  const WEEK = DAY * 7;
  const MONTH = DAY * 30;
  const YEAR = DAY * 365;

  if (secondsElapsed < MINUTE) return formatter.format(-Math.round(secondsElapsed), 'second');
  if (secondsElapsed < HOUR)   return formatter.format(-Math.round(secondsElapsed / MINUTE), 'minute');
  if (secondsElapsed < DAY)    return formatter.format(-Math.round(secondsElapsed / HOUR), 'hour');
  if (secondsElapsed < WEEK)   return formatter.format(-Math.round(secondsElapsed / DAY), 'day');
  if (secondsElapsed < MONTH)  return formatter.format(-Math.round(secondsElapsed / WEEK), 'week');
  if (secondsElapsed < YEAR)   return formatter.format(-Math.round(secondsElapsed / MONTH), 'month');
  return formatter.format(-Math.round(secondsElapsed / YEAR), 'year');
}

customElements.define('yt-video-card', YtVideoCard);
