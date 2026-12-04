import { LitElement, html, nothing } from 'lit';
import { unsafeSVG } from 'lit/directives/unsafe-svg.js';

import {
  BASELINE_ICONS_RAW,
  BROWSERS,
  UNKNOWN_VERSION_ICON_RAW,
  CHECK_VERSION_ICON_RAW,
} from './baseline-icons.js';
import { connectCardTooltip, dismissCardTooltip, getBrowserTooltipText } from './card-tooltip.js';
import { BASELINE_MESSAGES } from './messages.js';
import { fetchFeature, getBrowserVersion, toFeatureView } from './webstatus.js';

const cssLink = new URL('./styles/inline.css', import.meta.url).href;
const statusDot = html`<span part="indicator" class="indicator" aria-hidden="true"></span>`;

class SjrBaseline extends LitElement {
  connected = false;
  controller = null;

  static properties = {
    _componentLang: { type: String, attribute: 'lang' },
    _componentFeatureId: { type: String, attribute: 'feature-id' },
    _componentVariant: { type: String, attribute: 'variant' },
    _componentBrowserVersion: { type: String, attribute: 'browser-version' },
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
    dismissCardTooltip(this.renderRoot);

    if (this.controller) {
      this.controller.abort();
    }
  }

  willUpdate() {
    dismissCardTooltip(this.renderRoot);
  }

  updated() {
    for (const tooltip of this.renderRoot.querySelectorAll('[part="tooltip"]')) {
      connectCardTooltip(tooltip.previousElementSibling, tooltip);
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

      this.view = toFeatureView(feature, featureId);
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

  linkCssStyles() {
    return html`<link rel="stylesheet" href=${cssLink} />`;
  }

  renderTooltip(id, text) {
    return html`<span id=${id} part="tooltip" role="tooltip">${text}</span>`;
  }

  createBrowserList() {
    const { link, browserImplementations } = this.view;
    const messages = this.messages;
    const browsers = Object.entries(BROWSERS);
    const versionType = this._componentBrowserVersion;

    return html`
      <ul role="list" part="browser-list" aria-label=${messages.browserVersions}>
        ${browsers.map(([browserId, browser]) => {
          const desktop = browserImplementations?.[browserId];
          const version = getBrowserVersion(desktop);
          const tooltipId = `tooltip-${browserId}`;
          const tooltipText = getBrowserTooltipText(
            browserId,
            browser,
            browserImplementations,
            messages.browserSupport,
          );
          let versionContent = version;

          if (!version) {
            versionContent = unsafeSVG(UNKNOWN_VERSION_ICON_RAW);
          } else if (versionType === 'icon') {
            versionContent = unsafeSVG(CHECK_VERSION_ICON_RAW);
          }

          return html`
            <li>
              <a
                part="browser-chip"
                aria-label=${`${browser.name} · ${version || messages.unknownBrowserVersion}`}
                href=${link}
                target="_blank"
                rel="noopener noreferrer"
                aria-describedby=${`${tooltipId} sr-description`}
              >
                ${unsafeSVG(browser.icon)}
                <span part="browser-version">${versionContent}</span>
              </a>
              ${this.renderTooltip(tooltipId, tooltipText)}
            </li>
          `;
        })}
      </ul>
    `;
  }

  renderCard(statusLabel, icon, fallback) {
    const { name, link, statusCode, baselineAge } = this.view;
    const messages = this.messages;
    const year = baselineAge?.split('-')[0];
    const cardStatus = year ? `${statusLabel} · Baseline\u00a0${year}` : statusLabel;
    const badgeContent = html`${statusDot}<span part="status" class="status">${cardStatus}</span>`;

    return html`
      ${this.linkCssStyles()}
      <article part="container" class="full-card" data-baseline-status=${statusCode ?? nothing}>
        <div class="card-heading">
          ${unsafeSVG(icon)}
          ${name ? html`<span part="label" class="label">${name}</span>` : nothing}
        </div>
        <div class="card-details">
          ${
            link
              ? html`
                  <a
                    part="baseline-badge"
                    href=${link}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-describedby="tooltip-status sr-description"
                  >
                    ${badgeContent}
                  </a>
                  ${this.renderTooltip('tooltip-status', messages.linkDetails)}
                  ${this.createBrowserList()}
                  <span hidden id="sr-description">${messages.linkNewTab}</span>
                `
              : html`<span part="baseline-badge">${badgeContent}</span>${fallback}`
          }
        </div>
      </article>
    `;
  }

  renderBadge(statusLabel, icon, fallback) {
    const { statusCode } = this.view;

    return html`
      ${this.linkCssStyles()}
      <span part="container" class="badge-card" data-baseline-status=${statusCode ?? nothing}>
        ${unsafeSVG(icon)}
        <span part="status" class="status">${statusLabel}</span>
        ${fallback}
      </span>
    `;
  }

  renderInline(statusLabel, fallback) {
    const { name, link, statusCode } = this.view;
    const linkDescription = this.messages.linkDescription;

    const content = html`
      ${statusDot} ${name ? html`<span part="label" class="label">${name}</span>` : ''}
      <span part="status" class="status"> ${statusLabel} </span>
    `;

    return html`
      ${this.linkCssStyles()}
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
                >
                  ${content}
                </a>
                <span hidden id="sr-description">${linkDescription}</span>
              `
            : html`<span part="container" class="inline-card">${content}${fallback}</span>`
        }
      </div>
    `;
  }

  render() {
    // Reusable codes for components variants
    const { link, statusCode, feedback } = this.view;
    const messages = this.messages;

    const statusLabel = link ? messages.status[statusCode] : messages.feedback[feedback];
    const icon = BASELINE_ICONS_RAW[statusCode] ?? BASELINE_ICONS_RAW.noData;
    const fallback = feedback === 'error' || feedback === 'unknown' ? html`<slot></slot>` : nothing;

    // Component variants
    if (this._componentVariant === 'card') {
      return this.renderCard(statusLabel, icon, fallback);
    }

    if (this._componentVariant === 'badge') return this.renderBadge(statusLabel, icon, fallback);

    return this.renderInline(statusLabel, fallback);
  }
}

const TAG_NAME = 'sjr-baseline';

if (!customElements.get(TAG_NAME)) {
  customElements.define(TAG_NAME, SjrBaseline);
}
