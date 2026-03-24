// @ts-check
import { LitElement, html, css } from 'lit';

/**
 * Root application shell.
 *
 * Responsibilities (fully implemented in Phase 10):
 *  - Provide BookmarksContext and ThemeContext to the component tree
 *  - Compose yt-nav-tabs, yt-theme-toggle, yt-search-view, yt-bookmarks-view
 *  - Register global keyboard shortcuts
 *
 * Phase 0 stub: renders a heading to confirm the dev server is wired up correctly.
 *
 * @element yt-app
 */
export class YtApp extends LitElement {
  static styles = css`
    :host {
      display: block;
      min-height: 100dvh;
      font-family: var(--yt-font-family-base, sans-serif);
      background-color: var(--yt-color-background, #f9f9f9);
      color: var(--yt-color-text-primary, #0f0f0f);
    }

    .app-stub {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 100dvh;
      flex-direction: column;
      gap: 0.5rem;
    }

    h1 {
      font-size: 1.5rem;
      margin: 0;
    }

    p {
      font-size: 0.875rem;
      color: #606060;
      margin: 0;
    }
  `;

  render() {
    return html`
      <div class="app-stub">
        <h1>YouTube Search</h1>
        <p>Phase 0 — dev server running ✓</p>
      </div>
    `;
  }
}

customElements.define('yt-app', YtApp);
