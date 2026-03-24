// @ts-check

/** @import { ReactiveController, ReactiveControllerHost } from 'lit' */

import { AppTheme } from '../types/app.types.js';
import {
  readFromLocalStorage,
  writeToLocalStorage,
} from '../services/local-storage-service.js';

/** localStorage key for the user's theme preference. */
const THEME_STORAGE_KEY = 'yt-theme';

/** The HTML attribute set on <html> to activate theming. */
const THEME_DATA_ATTRIBUTE = 'data-theme';

/**
 * Reactive controller that manages the application's color theme.
 *
 * On construction, reads the user's saved preference from localStorage.
 * If no preference is saved, checks the OS-level preference via
 * `prefers-color-scheme`. Falls back to light theme.
 *
 * Applies the active theme by setting a `data-theme` attribute on
 * `document.documentElement` so that CSS custom properties defined in
 * `tokens.css` cascade to every element including Shadow DOM roots.
 *
 * @implements {ReactiveController}
 */
export class ThemeController {
  /** @type {ReactiveControllerHost} */
  #host;

  /** @type {string} */
  #currentTheme;

  /** @type {MediaQueryList | null} */
  #systemThemeMediaQuery = null;

  /** Bound reference kept for clean removeEventListener in hostDisconnected. */
  #handleSystemThemeChange = /** @param {MediaQueryListEvent} event */ (event) => {
    if (readFromLocalStorage(THEME_STORAGE_KEY) !== null) return;
    this.#applyTheme(event.matches ? AppTheme.DARK : AppTheme.LIGHT);
  };

  /**
   * @param {ReactiveControllerHost} host - The Lit element that owns this controller.
   */
  constructor(host) {
    this.#host = host;
    host.addController(this);

    const savedTheme = readFromLocalStorage(THEME_STORAGE_KEY);
    if (savedTheme === AppTheme.DARK || savedTheme === AppTheme.LIGHT) {
      this.#currentTheme = savedTheme;
    } else {
      this.#currentTheme = this.#detectSystemTheme();
    }
  }

  // ---------------------------------------------------------------------------
  // ReactiveController lifecycle
  // ---------------------------------------------------------------------------

  hostConnected() {
    this.#applyTheme(this.#currentTheme);

    this.#systemThemeMediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    this.#systemThemeMediaQuery.addEventListener('change', this.#handleSystemThemeChange);
  }

  hostDisconnected() {
    this.#systemThemeMediaQuery?.removeEventListener('change', this.#handleSystemThemeChange);
    this.#systemThemeMediaQuery = null;
  }

  // ---------------------------------------------------------------------------
  // Public read-only state
  // ---------------------------------------------------------------------------

  /** @returns {string} The currently active theme value. */
  get currentTheme() {
    return this.#currentTheme;
  }

  /** @returns {boolean} Whether the dark theme is currently active. */
  get isDarkTheme() {
    return this.#currentTheme === AppTheme.DARK;
  }

  // ---------------------------------------------------------------------------
  // Public actions
  // ---------------------------------------------------------------------------

  /**
   * Toggles between light and dark theme and persists the preference.
   *
   * @returns {void}
   */
  toggleTheme() {
    const nextTheme = this.#currentTheme === AppTheme.DARK ? AppTheme.LIGHT : AppTheme.DARK;
    this.setTheme(nextTheme);
  }

  /**
   * Sets a specific theme and persists the preference to localStorage.
   *
   * @param {string} theme - A value from {@link AppTheme}.
   * @returns {void}
   */
  setTheme(theme) {
    writeToLocalStorage(THEME_STORAGE_KEY, theme);
    this.#applyTheme(theme);
  }

  // ---------------------------------------------------------------------------
  // Private helpers
  // ---------------------------------------------------------------------------

  /**
   * Applies the theme to the document root and triggers a host re-render.
   *
   * @param {string} theme - A value from {@link AppTheme}.
   * @returns {void}
   */
  #applyTheme(theme) {
    this.#currentTheme = theme;
    document.documentElement.setAttribute(THEME_DATA_ATTRIBUTE, theme);
    this.#host.requestUpdate();
  }

  /**
   * Detects the OS-level color scheme preference.
   *
   * @returns {string} `AppTheme.DARK` or `AppTheme.LIGHT`.
   */
  #detectSystemTheme() {
    return window.matchMedia('(prefers-color-scheme: dark)').matches
      ? AppTheme.DARK
      : AppTheme.LIGHT;
  }
}
