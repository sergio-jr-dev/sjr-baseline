import { LitElement, html } from 'lit';

import { BASELINE_MESSAGES } from './messages.js';
import { fetchFeature } from './webstatus.js';

const cssLink = new URL('./inline.css', import.meta.url).href;

class SjrBaseline extends LitElement {
  connected = false;
  controller = null;

  static properties = {
    _componentLang: { type: String, attribute: 'lang' },
    _componentFeatureId: { type: String, attribute: 'feature-id' },
    view: { attribute: false },
  };

  constructor() {
    super();
    this.view = {
      name: '',
      feedback: 'withoutId',
    };
  }

  connectedCallback() {
    super.connectedCallback();
    this.connected = true;
    this.loadFeature();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.connected = false;

    if (this.controller) {
      this.controller.abort();
    }
  }

  attributeChangedCallback(nameAttribute, oldValue, newValue) {
    super.attributeChangedCallback(nameAttribute, oldValue, newValue);

    if (this.connected && nameAttribute === 'feature-id' && oldValue !== newValue) {
      this.loadFeature();
    }
  }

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

  async loadFeature() {
    if (this.controller) {
      this.controller.abort();
    }

    const abortController = new AbortController();
    this.controller = abortController;

    this.view = { name: '', feedback: 'loading' };

    const featureId = this._componentFeatureId;

    if (!featureId) {
      this.view = { name: '', feedback: 'withoutId' };
      return;
    }

    try {
      const feature = await fetchFeature(featureId, { signal: abortController.signal });

      if (abortController.signal.aborted) return;

      if (feature === null) {
        this.view = { name: '', feedback: 'unknown' };
      } else {
        const baselineStatus = feature.baseline?.status;
        const statusCode = Object.hasOwn(this.messages.status, baselineStatus)
          ? baselineStatus
          : 'unknown';
        const baselineLink = `https://webstatus.dev/features/${encodeURIComponent(featureId)}`;

        this.view = {
          name: feature.name,
          statusCode,
          link: baselineLink,
        };
      }
    } catch (error) {
      if (abortController.signal.aborted) return;

      if (error.name === 'AbortError') {
        console.log('Fetch aborted');
      } else {
        console.error('Error fetching feature:', error);
        this.view = { name: '', feedback: 'error' };
      }
    }
  }

  render() {
    const { name, link, statusCode, feedback } = this.view;
    const messages = this.messages;

    const content = html`
      <span part="indicator" class="indicator" aria-hidden="true"></span>
      ${name ? html`<span part="label" class="label">${name}</span>` : ''}
      <span part="status" class="status">
        ${link ? messages.status[statusCode] : messages.feedback[feedback]}
      </span>
    `;

    return html`
      <link rel="stylesheet" href=${cssLink} />
      <div>
        ${
          link
            ? html`
                <a
                  part="container"
                  class="inline-card"
                  href=${link}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-describedby="sr-description"
                  data-baseline-status=${statusCode}
                  >${content}</a
                >
                <span hidden id="sr-description">${messages.linkDescription}</span>
              `
            : html`<span part="container" class="inline-card">${content}</span>`
        }
      </div>
    `;
  }
}

const TAG_NAME = 'sjr-baseline';

if (!customElements.get(TAG_NAME)) {
  customElements.define(TAG_NAME, SjrBaseline);
}
