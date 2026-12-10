import {
  BASELINE_ICONS_RAW,
  BROWSERS,
  UNKNOWN_VERSION_ICON_RAW,
  CHECK_VERSION_ICON_RAW,
} from './baseline-icons.js';
import { createCardTooltip, dismissCardTooltip, getBrowserTooltipText } from './card-tooltip.js';
import { BASELINE_MESSAGES } from './messages.js';
import {
  createTableRows,
  fetchTableRow,
  getTableBrowserLabel,
  getTableStatus,
  hasTableFallback,
} from './table.js';
import { fetchFeature, getBrowserVersion, toFeatureView } from './webstatus.js';

const LINK_DESCRIPTION_ID = 'sr-description';

class SjrBaseline extends HTMLElement {
  #connected = false;
  #content;
  #controller = null;
  #view = { name: '', feedback: 'withoutId' };
  #tableRows = [];

  static get observedAttributes() {
    return ['feature-id', 'feature-ids', 'lang', 'variant', 'browser-version'];
  }

  constructor() {
    super();
    const shadowRoot = this.attachShadow({ mode: 'open' });

    const $stylesheet = document.createElement('link');
    $stylesheet.rel = 'stylesheet';
    $stylesheet.href = new URL('./styles/inline.css', import.meta.url).href;

    this.#content = document.createElement('div');
    shadowRoot.append($stylesheet, this.#content);
  }

  connectedCallback() {
    this.#connected = true;
    this.#loadFeature();
  }

  disconnectedCallback() {
    this.#connected = false;
    dismissCardTooltip(this.shadowRoot);

    if (this.#controller) {
      this.#controller.abort();
    }
  }

  attributeChangedCallback(nameAttribute, oldValue, newValue) {
    if (oldValue === newValue || !this.#connected) return;

    const isTable = this.getAttribute('variant') === 'table';
    const featureAttribute = isTable ? 'feature-ids' : 'feature-id';
    if (
      nameAttribute === featureAttribute ||
      (nameAttribute === 'variant' && (isTable || oldValue === 'table'))
    ) {
      this.#loadFeature();
    } else if (
      nameAttribute === 'lang' ||
      nameAttribute === 'variant' ||
      nameAttribute === 'browser-version'
    ) {
      this.#render();
    }
  }

  get #messages() {
    const locale = this.getAttribute('lang') || document.documentElement.lang || 'es-ES';
    const [language] = locale.toLowerCase().split('-');
    return BASELINE_MESSAGES[language === 'en' ? 'en' : 'es'];
  }

  async #loadFeature() {
    if (this.#controller) {
      this.#controller.abort();
    }

    const abortController = new AbortController();
    this.#controller = abortController;
    const { signal } = abortController;

    if (this.getAttribute('variant') === 'table') {
      this.#loadTable(signal);
      return;
    }

    this.#view = { name: '', feedback: 'loading' };
    this.#render();

    const featureId = this.getAttribute('feature-id');

    if (!featureId) {
      this.#view = { name: '', feedback: 'withoutId' };
      return this.#render();
    }

    try {
      const feature = await fetchFeature(featureId, { signal });

      if (signal.aborted) return;

      this.#view = toFeatureView(feature, featureId);
    } catch (error) {
      if (signal.aborted) return;

      if (error.name === 'AbortError') {
        console.log('Fetch aborted');
      } else {
        console.error('Error fetching feature:', error);
        this.#view = { name: '', feedback: 'error' };
      }
    }

    this.#render();
  }

  #loadTable(signal) {
    this.#tableRows = createTableRows(this.getAttribute('feature-ids'));
    this.#render();

    this.#tableRows.forEach(async ({ id }, index) => {
      const row = await fetchTableRow(id, signal);
      if (signal.aborted) return;

      this.#tableRows[index] = row;
      const $body = this.#content.querySelector('tbody');
      $body.rows[index].replaceWith(this.#renderTableRow(row, index, this.#messages));
      this.#content.querySelector('slot').hidden = !hasTableFallback(this.#tableRows);
    });
  }

  #createStatusDot() {
    const $dotStatus = document.createElement('span');
    $dotStatus.setAttribute('part', 'indicator');
    $dotStatus.setAttribute('class', 'indicator');
    $dotStatus.setAttribute('aria-hidden', 'true');

    return $dotStatus;
  }

  #createStatus(text) {
    const $status = document.createElement('span');
    $status.setAttribute('part', 'status');
    $status.className = 'status';
    $status.textContent = text;
    return $status;
  }

  #createFeatureName(name) {
    const $featureName = document.createElement('span');
    $featureName.setAttribute('part', 'label');
    $featureName.setAttribute('class', 'label');
    $featureName.textContent = name;

    return $featureName;
  }

  #createSvgIcon(svg) {
    const $template = document.createElement('template');
    $template.innerHTML = svg;

    const $icon = $template.content.firstElementChild;

    return $icon;
  }

  #createBrowserChip(browserId, browser, feature, messages, rowIndex) {
    const { browserImplementations, link } = feature;
    const desktop = browserImplementations?.[browserId];
    const version = getBrowserVersion(desktop);
    const isTable = rowIndex !== undefined;
    const label = version || (isTable
      ? getTableBrowserLabel(desktop, messages.browserSupport)
      : messages.unknownBrowserVersion);
    const accessibleName = `${browser.name} · ${label}`;
    const $chip = document.createElement(link ? 'a' : 'span');
    $chip.setAttribute('part', 'browser-chip');

    const $version = document.createElement('span');
    $version.setAttribute('part', 'browser-version');
    if (!version) {
      $version.append(this.#createSvgIcon(UNKNOWN_VERSION_ICON_RAW));
    } else if (!isTable && this.getAttribute('browser-version') === 'icon') {
      $version.append(this.#createSvgIcon(CHECK_VERSION_ICON_RAW));
    } else {
      $version.textContent = version;
    }

    $chip.append(this.#createSvgIcon(browser.icon), $version);
    if (!link) {
      const $description = document.createElement('span');
      $description.className = 'sr-only';
      $description.textContent = accessibleName;
      $chip.append($description);
      return [$chip];
    }

    this.#configureFeatureLink($chip, link);
    $chip.setAttribute('aria-label', accessibleName);
    const tooltipId = isTable ? `tooltip-row-${rowIndex}-${browserId}` : `tooltip-${browserId}`;
    const $tooltip = createCardTooltip(
      $chip,
      tooltipId,
      getBrowserTooltipText(browserId, browser, browserImplementations, messages.browserSupport),
    );
    return [$chip, $tooltip];
  }

  #createBrowserList(messages) {
    const $browserList = document.createElement('ul');
    $browserList.setAttribute('role', 'list');
    $browserList.setAttribute('part', 'browser-list');
    $browserList.setAttribute('aria-label', messages.browserVersions);

    for (const [browserId, browser] of Object.entries(BROWSERS)) {
      const $browserItem = document.createElement('li');
      $browserItem.append(...this.#createBrowserChip(browserId, browser, this.#view, messages));
      $browserList.append($browserItem);
    }

    return $browserList;
  }

  #configureFeatureLink($link, href) {
    $link.setAttribute('href', href);
    $link.setAttribute('target', '_blank');
    $link.setAttribute('rel', 'noopener noreferrer');
    $link.setAttribute('aria-describedby', LINK_DESCRIPTION_ID);
  }

  #createLinkDescription(description) {
    const $srDescription = document.createElement('span');
    $srDescription.hidden = true;
    $srDescription.id = LINK_DESCRIPTION_ID;
    $srDescription.textContent = description;

    return $srDescription;
  }

  #createFallback() {
    const { feedback } = this.#view;
    return feedback === 'error' || feedback === 'unknown' ? [document.createElement('slot')] : [];
  }

  #renderTableRow(row, index, messages) {
    const $row = document.createElement('tr');
    if (row.statusCode) $row.dataset.baselineStatus = row.statusCode;

    const $feature = document.createElement('th');
    $feature.scope = 'row';
    const $label = this.#createFeatureName(row.name || row.id);
    if (row.link) {
      const $link = document.createElement('a');
      this.#configureFeatureLink($link, row.link);
      $link.append($label);
      $feature.append($link);
    } else {
      $feature.append($label);
    }

    $row.append($feature);
    const $baselineBadge = document.createElement(row.link ? 'a' : 'span');
    $baselineBadge.setAttribute('part', 'baseline-badge');
    $baselineBadge.append(
      this.#createSvgIcon(BASELINE_ICONS_RAW[row.statusCode] ?? BASELINE_ICONS_RAW.noData),
      this.#createStatus(getTableStatus(row, messages)),
    );
    const $baselineCell = $row.insertCell();
    $baselineCell.append($baselineBadge);
    if (row.link) {
      this.#configureFeatureLink($baselineBadge, row.link);
      $baselineCell.append(
        createCardTooltip($baselineBadge, `tooltip-row-${index}-status`, messages.linkDetails),
      );
    }

    for (const [id, browser] of Object.entries(BROWSERS)) {
      const $cell = $row.insertCell();
      if (row.feedback === 'loading') {
        $cell.textContent = '—';
        continue;
      }

      $cell.append(...this.#createBrowserChip(id, browser, row, messages, index));
    }

    return $row;
  }

  #renderTable(messages) {
    if (this.#tableRows.length === 0) {
      const $message = document.createElement('p');
      $message.setAttribute('part', 'container');
      $message.className = 'table-message';
      $message.append(this.#createStatus(messages.table.withoutIds));
      this.#content.replaceChildren($message);
      return;
    }

    const $container = document.createElement('div');
    $container.className = 'table-scroll';
    $container.setAttribute('part', 'container');
    $container.setAttribute('role', 'region');
    $container.setAttribute('aria-labelledby', 'table-caption');
    $container.tabIndex = 0;

    const $table = document.createElement('table');
    const $caption = $table.createCaption();
    $caption.id = 'table-caption';
    $caption.textContent = messages.table.caption;
    const $head = $table.createTHead().insertRow();
    const browsers = Object.values(BROWSERS).map(({ name }) => name);
    for (const label of [messages.table.feature, 'Baseline', ...browsers]) {
      const $heading = document.createElement('th');
      $heading.scope = 'col';
      $heading.textContent = label;
      $head.append($heading);
    }

    $table.createTBody().append(
      ...this.#tableRows.map((row, index) => this.#renderTableRow(row, index, messages)),
    );
    $container.append($table);
    const $fallback = document.createElement('slot');
    $fallback.hidden = !hasTableFallback(this.#tableRows);
    this.#content.replaceChildren(
      $container,
      this.#createLinkDescription(messages.linkNewTab),
      $fallback,
    );
  }

  #renderCard(statusText, messages) {
    const { name, link, statusCode, baselineAge } = this.#view;
    const $article = document.createElement('article');
    $article.setAttribute('part', 'container');
    $article.className = 'full-card';
    if (statusCode) $article.dataset.baselineStatus = statusCode;

    const $heading = document.createElement('div');
    $heading.className = 'card-heading';
    $heading.append(
      this.#createSvgIcon(BASELINE_ICONS_RAW[statusCode] ?? BASELINE_ICONS_RAW.noData),
    );
    if (name) $heading.append(this.#createFeatureName(name));

    const $details = document.createElement('div');
    $details.className = 'card-details';
    const year = baselineAge?.split('-')[0];
    const cardStatus = year ? `${statusText} · Baseline\u00a0${year}` : statusText;
    const $baselineBadge = document.createElement(link ? 'a' : 'span');
    $baselineBadge.setAttribute('part', 'baseline-badge');
    $baselineBadge.append(this.#createStatusDot(), this.#createStatus(cardStatus));
    $details.append($baselineBadge, ...this.#createFallback());

    if (link) {
      this.#configureFeatureLink($baselineBadge, link);
      $details.append(
        createCardTooltip($baselineBadge, 'tooltip-status', messages.linkDetails),
        this.#createBrowserList(messages),
        this.#createLinkDescription(messages.linkNewTab),
      );
    }

    $article.append($heading, $details);
    this.#content.replaceChildren($article);
  }

  #renderBadge(statusText) {
    const { statusCode } = this.#view;
    const $badge = document.createElement('span');
    $badge.setAttribute('part', 'container');
    $badge.className = 'badge-card';
    if (statusCode) $badge.dataset.baselineStatus = statusCode;
    $badge.append(
      this.#createSvgIcon(BASELINE_ICONS_RAW[statusCode] ?? BASELINE_ICONS_RAW.noData),
      this.#createStatus(statusText),
      ...this.#createFallback(),
    );
    this.#content.replaceChildren($badge);
  }

  #renderInline(statusText, messages) {
    const { name, link, statusCode } = this.#view;
    const $link = document.createElement(link ? 'a' : 'span');
    $link.setAttribute('part', 'container');
    $link.className = 'inline-card';

    const children = [$link];
    if (link) {
      this.#configureFeatureLink($link, link);
      $link.dataset.baselineStatus = statusCode;
      children.push(this.#createLinkDescription(messages.linkDescription));
    }

    $link.append(this.#createStatusDot());
    if (name) $link.append(this.#createFeatureName(name));
    $link.append(this.#createStatus(statusText), ...this.#createFallback());
    this.#content.replaceChildren(...children);
  }

  #render() {
    dismissCardTooltip(this.shadowRoot);
    const variant = this.getAttribute('variant');
    const { statusCode, feedback } = this.#view;
    const messages = this.#messages;
    const statusText = statusCode ? messages.status[statusCode] : messages.feedback[feedback];

    if (variant === 'table') return this.#renderTable(messages);
    if (variant === 'card') return this.#renderCard(statusText, messages);
    if (variant === 'badge') return this.#renderBadge(statusText);
    return this.#renderInline(statusText, messages);
  }
}

const TAG_NAME = 'sjr-baseline';

if (!customElements.get(TAG_NAME)) {
  customElements.define(TAG_NAME, SjrBaseline);
}
