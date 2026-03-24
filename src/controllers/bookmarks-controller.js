// @ts-check

/** @import { ReactiveController, ReactiveControllerHost } from 'lit' */
/** @import { BookmarkedVideo, NormalizedVideo } from '../types/app.types.js' */

import {
  readFromLocalStorage,
  writeToLocalStorage,
} from '../services/local-storage-service.js';

/** localStorage key for the bookmarks array. */
const BOOKMARKS_STORAGE_KEY = 'yt-bookmarks';

/**
 * Reactive controller that manages the user's bookmarked videos.
 *
 * Responsibilities:
 *  - Reads initial bookmarks from localStorage on construction
 *  - Provides CRUD methods for adding and removing bookmarks
 *  - Persists every change back to localStorage
 *  - Triggers host re-renders on every mutation
 *
 * The controller is instantiated on `yt-app` (the context provider). Other
 * components interact with bookmarks through BookmarksContext, not by holding
 * a direct reference to this controller.
 *
 * @implements {ReactiveController}
 */
export class BookmarksController {
  /** @type {ReactiveControllerHost} */
  #host;

  /** @type {BookmarkedVideo[]} */
  #bookmarkedVideos;

  /**
   * @param {ReactiveControllerHost} host - The Lit element that owns this controller.
   */
  constructor(host) {
    this.#host = host;
    host.addController(this);
    this.#bookmarkedVideos = readFromLocalStorage(BOOKMARKS_STORAGE_KEY) ?? [];
  }

  // ---------------------------------------------------------------------------
  // ReactiveController lifecycle
  // ---------------------------------------------------------------------------

  hostConnected() {}
  hostDisconnected() {}

  // ---------------------------------------------------------------------------
  // Public read-only state
  // ---------------------------------------------------------------------------

  /** @returns {BookmarkedVideo[]} A shallow copy of the current bookmarks array. */
  get bookmarkedVideos() {
    return [...this.#bookmarkedVideos];
  }

  // ---------------------------------------------------------------------------
  // Public actions
  // ---------------------------------------------------------------------------

  /**
   * Adds a video to bookmarks. No-ops if the video is already bookmarked.
   *
   * @param {NormalizedVideo} normalizedVideo - The video to bookmark.
   * @returns {void}
   */
  addBookmark(normalizedVideo) {
    if (this.isVideoBookmarked(normalizedVideo.videoId)) return;

    /** @type {BookmarkedVideo} */
    const bookmarkedVideo = {
      videoId: normalizedVideo.videoId,
      title: normalizedVideo.title,
      description: normalizedVideo.description,
      thumbnailUrl: normalizedVideo.thumbnailUrl,
      channelTitle: normalizedVideo.channelTitle,
      publishedAt: normalizedVideo.publishedAt,
      commentCount: normalizedVideo.commentCount,
      bookmarkedAt: Date.now(),
    };

    this.#bookmarkedVideos = [bookmarkedVideo, ...this.#bookmarkedVideos];
    this.#persistAndUpdate();
  }

  /**
   * Removes a bookmarked video by its YouTube video ID.
   * No-ops if the video is not currently bookmarked.
   *
   * @param {string} videoId - The YouTube video identifier to remove.
   * @returns {void}
   */
  removeBookmark(videoId) {
    const filteredBookmarks = this.#bookmarkedVideos.filter(
      (bookmark) => bookmark.videoId !== videoId,
    );

    if (filteredBookmarks.length === this.#bookmarkedVideos.length) return;

    this.#bookmarkedVideos = filteredBookmarks;
    this.#persistAndUpdate();
  }

  /**
   * Checks whether a video is currently in the bookmarks list.
   *
   * @param {string} videoId - The YouTube video identifier to check.
   * @returns {boolean}
   */
  isVideoBookmarked(videoId) {
    return this.#bookmarkedVideos.some((bookmark) => bookmark.videoId === videoId);
  }

  /**
   * Removes all bookmarks. Prompts no confirmation — callers are responsible
   * for any confirmation UI before invoking this.
   *
   * @returns {void}
   */
  clearAllBookmarks() {
    this.#bookmarkedVideos = [];
    this.#persistAndUpdate();
  }

  // ---------------------------------------------------------------------------
  // Private helpers
  // ---------------------------------------------------------------------------

  /**
   * Persists the current bookmarks array to localStorage and triggers a host
   * re-render so the context value propagates to all consumers.
   *
   * @returns {void}
   */
  #persistAndUpdate() {
    writeToLocalStorage(BOOKMARKS_STORAGE_KEY, this.#bookmarkedVideos);
    this.#host.requestUpdate();
  }
}
