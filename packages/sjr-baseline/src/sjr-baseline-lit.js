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
import {
  createTableRows,
  fetchTableRow,
  getTableBrowserLabel,
  getTableStatus,
  hasTableFallback,
} from './table.js';
import { fetchFeature, getBrowserVersion, toFeatureView } from './webstatus.js';

const cssLink = new URL('./styles/inline.css', import.meta.url).href;
const stylesheet = html`<link rel="stylesheet" href=${cssLink} />`;
const statusDot = html`<span part="indicator" class="indicator" aria-hidden="true"></span>`;

class SjrBaseline extends LitElement {
  connected = false;
  controller = null;
  tableRows = [];

  static properties = {
    _componentLang: { type: String, attribute: 'lang' },
    _componentFeatureId: { type: String, attribute: 'feature-id' },
    _componentFeatureIds: { type: String, attribute: 'feature-ids' },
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

  willUpdate(changedProperties) {
    if (this._componentVariant !== 'table' || changedProperties.size > 0) {
      dismissCardTooltip(this.renderRoot);
    }
  }

  updated() {
    for (const tooltip of this.renderRoot.querySelectorAll('[part="tooltip"]')) {
      connectCardTooltip(tooltip.previousElementSibling, tooltip);
    }
  }

  attributeChangedCallback(nameAttribute, oldValue, newValue) {
    super.attributeChangedCallback(nameAttribute, oldValue, newValue);
    if (!this.connected || oldValue === newValue) return;

    const isTable = this._componentVariant === 'table';
    const featureAttribute = isTable ? 'feature-ids' : 'feature-id';
    if (
      nameAttribute === featureAttribute ||
      (nameAttribute === 'variant' && (isTable || oldValue === 'table'))
    ) {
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
    const { signal } = abortController;

    if (this._componentVariant === 'table') {
      this.loadTable(signal);
      return;
    }

    this.view = { name: '', feedback: 'loading' };

    const featureId = this._componentFeatureId;

    if (!featureId) {
      this.view = { name: '', feedback: 'withoutId' };
      return;
    }

    try {
      const feature = await fetchFeature(featureId, { signal });

      if (signal.aborted) return;

      this.view = toFeatureView(feature, featureId);
    } catch (error) {
      if (signal.aborted) return;

      if (error.name === 'AbortError') {
        console.log('Fetch aborted');
      } else {
        console.error('Error fetching feature:', error);
        this.view = { name: '', feedback: 'error' };
      }
    }
  }

  loadTable(signal) {
    this.tableRows = createTableRows(this._componentFeatureIds);
    this.requestUpdate();

    this.tableRows.forEach(async ({ id }, index) => {
      const row = await fetchTableRow(id, signal);
      if (signal.aborted) return;

      this.tableRows[index] = row;
      this.requestUpdate();
    });
  }

  renderTooltip(id, text) {
    return html`<span id=${id} part="tooltip" role="tooltip">${text}</span>`;
  }

  renderBrowserChip(browserId, browser, feature, messages, rowIndex) {
    const { link, browserImplementations } = feature;
    const desktop = browserImplementations?.[browserId];
    const version = getBrowserVersion(desktop);
    const isTable = rowIndex !== undefined;
    const label = version || (isTable
      ? getTableBrowserLabel(desktop, messages.browserSupport)
      : messages.unknownBrowserVersion);
    const accessibleName = `${browser.name} · ${label}`;
    let versionContent = version;
    if (!version) {
      versionContent = unsafeSVG(UNKNOWN_VERSION_ICON_RAW);
    } else if (!isTable && this._componentBrowserVersion === 'icon') {
      versionContent = unsafeSVG(CHECK_VERSION_ICON_RAW);
    }

    const content = html`
      ${unsafeSVG(browser.icon)}
      <span part="browser-version">${versionContent}</span>
    `;
    if (!link) {
      return html`
        <span part="browser-chip">
          ${content}
          <span class="sr-only">${accessibleName}</span>
        </span>
      `;
    }

    const tooltipId = isTable ? `tooltip-row-${rowIndex}-${browserId}` : `tooltip-${browserId}`;
    const tooltipText = getBrowserTooltipText(
      browserId,
      browser,
      browserImplementations,
      messages.browserSupport,
    );
    return html`
      <a
        part="browser-chip"
        aria-label=${accessibleName}
        href=${link}
        target="_blank"
        rel="noopener noreferrer"
        aria-describedby=${`${tooltipId} sr-description`}
      >${content}</a>
      ${this.renderTooltip(tooltipId, tooltipText)}
    `;
  }

  createBrowserList(messages) {
    return html`
      <ul role="list" part="browser-list" aria-label=${messages.browserVersions}>
        ${Object.entries(BROWSERS).map(([id, browser]) => html`
          <li>${this.renderBrowserChip(id, browser, this.view, messages)}</li>
        `)}
      </ul>
    `;
  }

  renderTableRow(row, index, messages) {
    const label = html`<span part="label" class="label">${row.name || row.id}</span>`;
    const icon = BASELINE_ICONS_RAW[row.statusCode] ?? BASELINE_ICONS_RAW.noData;
    const status = html`
      ${unsafeSVG(icon)} <span part="status" class="status">${getTableStatus(row, messages)}</span>
    `;
    const statusTooltipId = `tooltip-row-${index}-status`;
    return html`
      <tr data-baseline-status=${row.statusCode ?? nothing}>
        <th scope="row">
          ${
            row.link
              ? html`
                  <a
                    href=${row.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-describedby="sr-description"
                  >${label}</a>
                `
              : label
          }
        </th>
        <td>
          ${
            row.link
              ? html`
                  <a
                    part="baseline-badge"
                    href=${row.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-describedby=${`${statusTooltipId} sr-description`}
                  >${status}</a>
                  ${this.renderTooltip(statusTooltipId, messages.linkDetails)}
                `
              : html`<span part="baseline-badge">${status}</span>`
          }
        </td>
        ${Object.entries(BROWSERS).map(([id, browser]) => html`
          <td>
            ${
              row.feedback === 'loading'
                ? '—'
                : this.renderBrowserChip(id, browser, row, messages, index)
            }
          </td>
        `)}
      </tr>
    `;
  }

  renderTable(messages) {
    if (this.tableRows.length === 0) {
      return html`
        <p part="container" class="table-message">
          <span part="status" class="status">${messages.table.withoutIds}</span>
        </p>
      `;
    }

    return html`
      <div part="container" class="table-scroll" role="region" aria-labelledby="table-caption" tabindex="0">
        <table>
          <caption id="table-caption">${messages.table.caption}</caption>
          <thead>
            <tr>
              <th scope="col">${messages.table.feature}</th>
              <th scope="col">Baseline</th>
              ${Object.values(BROWSERS).map(({ name }) => html`<th scope="col">${name}</th>`)}
            </tr>
          </thead>
          <tbody>
            ${this.tableRows.map((row, index) => this.renderTableRow(row, index, messages))}
          </tbody>
        </table>
      </div>
      <span hidden id="sr-description">${messages.linkNewTab}</span>
      <slot ?hidden=${!hasTableFallback(this.tableRows)}></slot>
    `;
  }

  renderCard(statusLabel, icon, fallback) {
    const { name, link, statusCode, baselineAge } = this.view;
    const messages = this.messages;
    const year = baselineAge?.split('-')[0];
    const cardStatus = year ? `${statusLabel} · Baseline\u00a0${year}` : statusLabel;
    const badgeContent = html`${statusDot}<span part="status" class="status">${cardStatus}</span>`;

    return html`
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
                  ${this.createBrowserList(messages)}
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
    const variant = this._componentVariant;
    const { link, statusCode, feedback } = this.view;
    const messages = this.messages;
    const statusLabel = link ? messages.status[statusCode] : messages.feedback[feedback];
    const icon = BASELINE_ICONS_RAW[statusCode] ?? BASELINE_ICONS_RAW.noData;
    const fallback = feedback === 'error' || feedback === 'unknown' ? html`<slot></slot>` : nothing;

    let content;
    if (variant === 'table') {
      content = this.renderTable(messages);
    } else if (variant === 'card') {
      content = this.renderCard(statusLabel, icon, fallback);
    } else if (variant === 'badge') {
      content = this.renderBadge(statusLabel, icon, fallback);
    } else {
      content = this.renderInline(statusLabel, fallback);
    }
    return html`${stylesheet}${content}`;
  }
}

const TAG_NAME = 'sjr-baseline';

if (!customElements.get(TAG_NAME)) {
  customElements.define(TAG_NAME, SjrBaseline);
}
