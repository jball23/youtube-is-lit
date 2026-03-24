// @ts-check

import { createContext } from "@lit/context";
import { AppTheme } from "../types/app.types.js";

/**
 * @typedef {Object} ThemeContextValue
 * @property {string} currentTheme - The active theme value (a {@link AppTheme} constant).
 * @property {boolean} isDarkTheme  - Convenience boolean; true when dark theme is active.
 * @property {function(): void} toggleTheme - Toggles between light and dark theme.
 */

/**
 * Context key for the theme state shared across the component tree.
 *
 * The context value shape is {@link ThemeContextValue}:
 *  - `currentTheme` — the active theme string (`'light'` or `'dark'`)
 *  - `isDarkTheme`  — convenience boolean flag
 *  - `toggleTheme`  — callback to flip the theme
 *
 * Provider: `yt-app` (owns a `ThemeController` and provides its state)
 * Consumers: `yt-theme-toggle` (reads `isDarkTheme`, calls `toggleTheme`)
 *
 * @type {import('@lit/context').Context<symbol, ThemeContextValue>}
 */
export const themeContext = createContext(Symbol("yt-theme-context"));

/**
 * Returns a well-typed initial / fallback value for the theme context.
 * Defaults to the light theme so the UI is always in a known state.
 *
 * @returns {ThemeContextValue}
 */
export function createInitialThemeContextValue() {
  return {
    currentTheme: AppTheme.LIGHT,
    isDarkTheme: false,
    toggleTheme: () => {},
  };
}
