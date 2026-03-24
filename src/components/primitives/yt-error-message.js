// @ts-check
import { LitElement, html, css } from 'lit';

/**
 * Displays an accessible error banner.
 *
 * Renders nothing when `message` is empty so it can safely live in the DOM
 * at all times without taking up space.
 *
 * Accessibility:
 *  - `role="alert"` causes screen readers to announce the message immediately
 *    when it appears, without requiring focus.
 *  - `aria-live="assertive"` reinforces the urgency for AT that don't fully
 *    support `role="alert"`.
 *
 * @element yt-error-message
 *
 * @attr {string} message - The error text to display. Component is hidden when empty.
 */
export class YtErrorMessage extends LitElement {
  static styles = css`
    :host {
      display: block;
    }

    :host(:empty-message) {
      display: none;
    }

    .error-container {
      display: flex;
      align-items: flex-start;
      gap: var(--yt-space-sm);
      padding: var(--yt-space-md);
      background-color: color-mix(in srgb, var(--yt-color-accent-danger) 10%, transparent);
      border: 1px solid color-mix(in srgb, var(--yt-color-accent-danger) 30%, transparent);
      border-radius: var(--yt-radius-md);
      color: var(--yt-color-text-primary);
    }

    .error-icon {
      flex-shrink: 0;
      width: 20px;
      height: 20px;
      color: var(--yt-color-accent-danger);
      margin-top: 1px;
    }

    .error-icon svg {
      width: 100%;
      height: 100%;
      fill: currentColor;
    }

    .error-text {
      flex: 1;
    }

    .error-heading {
      font-weight: var(--yt-font-weight-bold);
      font-size: var(--yt-font-size-sm);
      margin: 0 0 var(--yt-space-2xs);
    }

    .error-message {
      font-size: var(--yt-font-size-sm);
      color: var(--yt-color-text-secondary);
      margin: 0;
    }
  `;

  static properties = {
    message: { type: String },
  };

  constructor() {
    super();
    this.message = '';
  }

  render() {
    if (!this.message) return html``;

    return html`
      <div
        role="alert"
        aria-live="assertive"
        class="error-container"
      >
        <span class="error-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
          </svg>
        </span>
        <div class="error-text">
          <p class="error-heading">Something went wrong</p>
          <p class="error-message">${this.message}</p>
        </div>
      </div>
    `;
  }
}

customElements.define('yt-error-message', YtErrorMessage);
