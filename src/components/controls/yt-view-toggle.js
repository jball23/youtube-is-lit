// @ts-check
import { LitElement, html, css } from 'lit';
import { ViewMode } from '../../types/app.types.js';

/**
 * A two-button toggle for switching between grid and list display modes.
 *
 * Each button uses `aria-pressed` to indicate the active mode.
 *
 * @element yt-view-toggle
 *
 * @fires {CustomEvent<{ viewMode: string }>} yt-view-change - Fires when the mode changes.
 *
 * @attr {string} active-view - The currently active view mode value.
 */
export class YtViewToggle extends LitElement {
  static styles = css`
    :host {
      display: inline-flex;
    }

    .toggle-group {
      display: inline-flex;
      border: 1px solid var(--yt-color-border);
      border-radius: var(--yt-radius-md);
      overflow: hidden;
      background-color: var(--yt-color-surface);
    }

    .toggle-button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 36px;
      height: 36px;
      background: none;
      border: none;
      color: var(--yt-color-text-tertiary);
      cursor: pointer;
      transition:
        background-color var(--yt-transition-fast),
        color var(--yt-transition-fast);
    }

    .toggle-button:hover {
      background-color: var(--yt-color-surface-overlay);
      color: var(--yt-color-text-primary);
    }

    .toggle-button[aria-pressed='true'] {
      background-color: var(--yt-color-surface-overlay);
      color: var(--yt-color-accent-primary);
    }

    .toggle-button:focus-visible {
      outline: 2px solid var(--yt-color-border-focus);
      outline-offset: -2px;
    }

    svg {
      width: 18px;
      height: 18px;
      fill: currentColor;
      pointer-events: none;
    }
  `;

  static properties = {
    activeView: { type: String, attribute: 'active-view' },
  };

  constructor() {
    super();
    this.activeView = ViewMode.GRID;
  }

  render() {
    const isGrid = this.activeView === ViewMode.GRID;
    const isList = this.activeView === ViewMode.LIST;

    return html`
      <div class="toggle-group" aria-label="Display mode">
        <button
          class="toggle-button"
          type="button"
          aria-label="Grid view"
          aria-pressed=${isGrid}
          @click=${() => this.#selectView(ViewMode.GRID)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 3h7v7H3V3zm0 11h7v7H3v-7zm11-11h7v7h-7V3zm0 11h7v7h-7v-7z"/>
          </svg>
        </button>
        <button
          class="toggle-button"
          type="button"
          aria-label="List view"
          aria-pressed=${isList}
          @click=${() => this.#selectView(ViewMode.LIST)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 13h2v-2H3v2zm0 4h2v-2H3v2zm0-8h2V7H3v2zm4 4h14v-2H7v2zm0 4h14v-2H7v2zM7 7v2h14V7H7z"/>
          </svg>
        </button>
      </div>
    `;
  }

  /**
   * @param {string} viewModeValue
   * @returns {void}
   */
  #selectView(viewModeValue) {
    if (viewModeValue === this.activeView) return;
    this.dispatchEvent(
      new CustomEvent('yt-view-change', {
        bubbles: true,
        composed: true,
        detail: { viewMode: viewModeValue },
      }),
    );
  }
}

customElements.define('yt-view-toggle', YtViewToggle);
