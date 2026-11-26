import { LitElement, html } from 'lit';

import { BASELINE_MESSAGES } from './messages.js';

const cssLink = new URL('./inline.css', import.meta.url).href;

class SjrBaseline extends LitElement {
  static properties = {
    _componentLang: { type: String, attribute: 'lang' },
  };

  get locale() {
    return this._componentLang || document.documentElement.lang || 'es-ES';
  }

  get language() {
    const [language] = this.locale.toLowerCase().split('-');
    return language === 'en' ? 'en' : 'es';
  }

  get messages() {
    return BASELINE_MESSAGES[this.language];
  }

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
          <span part="status" class="status">${this.messages.status.limited}</span>
        </a>
        <span hidden="" id="sr-description">${this.messages.linkDescription}</span>
      </div>
    `;
  }
}

const TAG_NAME = 'sjr-baseline';

if (!customElements.get(TAG_NAME)) {
  customElements.define(TAG_NAME, SjrBaseline);
}
