// @ts-check
import { LitElement, html, css } from 'lit';

/**
 * Icon button that switches between light and dark theme.
 *
 * Displays a sun icon in dark mode (click to go light) and a moon icon in
 * light mode (click to go dark). The `aria-label` describes the action
 * that will happen on click, not the current state.
 *
 * @element yt-theme-toggle
 *
 * @fires {CustomEvent<void>} yt-theme-change - Fires when the user clicks the button.
 *
 * @attr {boolean} is-dark-theme - Whether the dark theme is currently active.
 */
export class YtThemeToggle extends LitElement {
  static styles = css`
    :host {
      display: inline-flex;
    }

    .theme-button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 36px;
      height: 36px;
      border: 1px solid var(--yt-color-border);
      border-radius: var(--yt-radius-full);
      background-color: var(--yt-color-surface);
      color: var(--yt-color-text-secondary);
      cursor: pointer;
      transition:
        background-color var(--yt-transition-fast),
        color var(--yt-transition-fast),
        border-color var(--yt-transition-fast);
    }

    .theme-button:hover {
      background-color: var(--yt-color-surface-overlay);
      color: var(--yt-color-text-primary);
    }

    .theme-button:focus-visible {
      outline: 2px solid var(--yt-color-border-focus);
      outline-offset: 2px;
    }

    svg {
      width: 18px;
      height: 18px;
      fill: currentColor;
      pointer-events: none;
    }
  `;

  static properties = {
    isDarkTheme: { type: Boolean, attribute: 'is-dark-theme' },
  };

  constructor() {
    super();
    this.isDarkTheme = false;
  }

  render() {
    const actionLabel = this.isDarkTheme ? 'Switch to light mode' : 'Switch to dark mode';

    return html`
      <button
        class="theme-button"
        type="button"
        aria-label=${actionLabel}
        @click=${this.#handleClick}
      >
        ${this.isDarkTheme ? this.#renderSunIcon() : this.#renderMoonIcon()}
      </button>
    `;
  }

  /** @returns {import('lit').TemplateResult} */
  #renderMoonIcon() {
    return html`
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 0 1-4.4 2.26 5.403 5.403 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1z"/>
      </svg>
    `;
  }

  /** @returns {import('lit').TemplateResult} */
  #renderSunIcon() {
    return html`
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1zM5.99 4.58a.996.996 0 0 0-1.41 0 .996.996 0 0 0 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41L5.99 4.58zm12.37 12.37a.996.996 0 0 0-1.41 0 .996.996 0 0 0 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0a.996.996 0 0 0 0-1.41l-1.06-1.06zm1.06-10.96a.996.996 0 0 0 0-1.41.996.996 0 0 0-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06zM7.05 18.36a.996.996 0 0 0 0-1.41.996.996 0 0 0-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06z"/>
      </svg>
    `;
  }

  #handleClick() {
    this.dispatchEvent(
      new CustomEvent('yt-theme-change', {
        bubbles: true,
        composed: true,
      }),
    );
  }
}

customElements.define('yt-theme-toggle', YtThemeToggle);
