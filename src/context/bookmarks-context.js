// @ts-check

/** @import { BookmarksContextValue } from '../types/app.types.js' */

import { createContext } from '@lit/context';

/**
 * Context key for the bookmarks state shared across the component tree.
 *
 * The context value shape is {@link BookmarksContextValue}:
 *  - `bookmarkedVideos`  — the current array of saved videos
 *  - `addBookmark`       — adds a video to the list
 *  - `removeBookmark`    — removes a video by ID
 *  - `isVideoBookmarked` — checks whether a video ID is saved
 *
 * Provider: `yt-app` (owns a `BookmarksController` and provides its state)
 * Consumers: `yt-search-view`, `yt-bookmarks-view`
 *
 * Neither consumer imports the other — they are decoupled through this context.
 *
 * @type {import('@lit/context').Context<symbol, BookmarksContextValue>}
 */
export const bookmarksContext = createContext(Symbol('yt-bookmarks-context'));

/**
 * Returns a well-typed initial / fallback value for the bookmarks context.
 * Used as the `initialValue` when constructing a `ContextProvider` so that
 * consumers always receive a safe default even before the provider connects.
 *
 * @returns {BookmarksContextValue}
 */
export function createInitialBookmarksContextValue() {
  return {
    bookmarkedVideos: [],
    addBookmark: () => {},
    removeBookmark: () => {},
    isVideoBookmarked: () => false,
  };
}
