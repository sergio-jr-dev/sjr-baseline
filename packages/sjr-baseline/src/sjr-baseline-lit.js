import { LitElement, html } from 'lit';

const cssLink = new URL('./inline.css', import.meta.url).href;

class SjrBaseline extends LitElement {
  render() {
    return html`
      <link rel="stylesheet" href=${cssLink} />
      <div>
        <a
          part="container"
          class="inline-card"
          href="https://webstatus.dev/features/container-anchor-position-queries"
          target="_blank"
          rel="noopener noreferrer"
          aria-describedby="sr-description"
          data-baseline-status="limited"
        >
          <span part="indicator" class="indicator" aria-hidden="true"></span>
          <span part="label" class="label">Anchor position container queries</span>
          <span part="status" class="status">Limited availability</span>
        </a>
        <span hidden="" id="sr-description">
          View details on webstatus.dev. Opens in a new tab.
        </span>
      </div>
    `;
  }
}

const TAG_NAME = 'sjr-baseline';

if (!customElements.get(TAG_NAME)) {
  customElements.define(TAG_NAME, SjrBaseline);
}
