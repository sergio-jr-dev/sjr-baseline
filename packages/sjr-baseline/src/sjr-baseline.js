import {
  BASELINE_ICONS_RAW,
  BROWSERS,
  UNKNOWN_VERSION_ICON_RAW,
  CHECK_VERSION_ICON_RAW,
} from './baseline-icons.js';
import { createCardTooltip, dismissCardTooltip, getBrowserTooltipText } from './card-tooltip.js';
import { BASELINE_MESSAGES } from './messages.js';
import { fetchFeature, getBrowserVersion, toFeatureView } from './webstatus.js';

const LINK_DESCRIPTION_ID = 'sr-description';

class SjrBaseline extends HTMLElement {
  #connected = false;
  #content;
  #controller = null;
  #view = { name: '', feedback: 'withoutId' };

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
    this.loadFeature();
  }

  disconnectedCallback() {
    this.#connected = false;
    dismissCardTooltip(this.shadowRoot);

    if (this.#controller) {
      this.#controller.abort();
    }
  }

  static get observedAttributes() {
    return ['feature-id', 'lang', 'variant', 'browser-version'];
  }

  attributeChangedCallback(nameAttribute, oldValue, newValue) {
    if (oldValue === newValue || !this.#connected) return;

    if (nameAttribute === 'feature-id') {
      this.loadFeature();
    } else if (
      nameAttribute === 'lang' ||
      nameAttribute === 'variant' ||
      nameAttribute === 'browser-version'
    ) {
      this.render();
    }
  }

  get locale() {
    return this.getAttribute('lang') || document.documentElement.lang || 'es-ES';
  }

  get language() {
    const [language] = this.locale.toLowerCase().split('-');
    return language === 'en' ? 'en' : 'es';
  }

  get messages() {
    return BASELINE_MESSAGES[this.language];
  }

  async loadFeature() {
    if (this.#controller) {
      this.#controller.abort();
    }

    const abortController = new AbortController();
    this.#controller = abortController;

    this.#view = { name: '', feedback: 'loading' };
    this.render();

    const featureId = this.getAttribute('feature-id');

    if (!featureId) {
      this.#view = { name: '', feedback: 'withoutId' };
      return this.render();
    }

    try {
      const feature = await fetchFeature(featureId, { signal: abortController.signal });

      if (abortController.signal.aborted) return;

      this.#view = toFeatureView(feature, featureId);
    } catch (error) {
      if (abortController.signal.aborted) return;

      if (error.name === 'AbortError') {
        console.log('Fetch aborted');
      } else {
        console.error('Error fetching feature:', error);
        this.#view = { name: '', feedback: 'error' };
      }
    }

    this.render();
  }

  // Reusable DOM parts for component variants
  createStatusDot() {
    const $dotStatus = document.createElement('span');
    $dotStatus.setAttribute('part', 'indicator');
    $dotStatus.setAttribute('class', 'indicator');
    $dotStatus.setAttribute('aria-hidden', 'true');

    return $dotStatus;
  }

  createFeatureName(name) {
    const $featureName = document.createElement('span');
    $featureName.setAttribute('part', 'label');
    $featureName.setAttribute('class', 'label');
    $featureName.textContent = name;

    return $featureName;
  }

  createSvgIcon(svg) {
    const $template = document.createElement('template');
    $template.innerHTML = svg;

    const $icon = $template.content.firstElementChild;

    return $icon;
  }

  createBrowserList(browserImplementations, link, messages) {
    const versionType = this.getAttribute('browser-version');
    const supportMessages = messages.browserSupport;

    const $browserList = document.createElement('ul');
    $browserList.setAttribute('role', 'list');
    $browserList.setAttribute('part', 'browser-list');
    $browserList.setAttribute('aria-label', messages.browserVersions);

    for (const [browserId, browser] of Object.entries(BROWSERS)) {
      const desktop = browserImplementations?.[browserId];
      const version = getBrowserVersion(desktop);
      const $browserChip = document.createElement('a');
      $browserChip.setAttribute('part', 'browser-chip');
      $browserChip.setAttribute(
        'aria-label',
        `${browser.name} · ${version || messages.unknownBrowserVersion}`,
      );
      this.configureFeatureLink($browserChip, link);

      const $browserVersion = document.createElement('span');
      $browserVersion.setAttribute('part', 'browser-version');

      if (version && versionType === 'icon') {
        $browserVersion.append(this.createSvgIcon(CHECK_VERSION_ICON_RAW));
      } else if (!version) {
        $browserVersion.append(this.createSvgIcon(UNKNOWN_VERSION_ICON_RAW));
      } else {
        $browserVersion.textContent = version;
      }

      const $browserItem = document.createElement('li');
      $browserChip.append(this.createSvgIcon(browser.icon), $browserVersion);

      const $tooltip = createCardTooltip(
        $browserChip,
        `tooltip-${browserId}`,
        getBrowserTooltipText(browserId, browser, browserImplementations, supportMessages),
      );
      $browserItem.append($browserChip, $tooltip);
      $browserList.append($browserItem);
    }

    return $browserList;
  }

  configureFeatureLink($link, href) {
    $link.setAttribute('href', href);
    $link.setAttribute('target', '_blank');
    $link.setAttribute('rel', 'noopener noreferrer');
    $link.setAttribute('aria-describedby', LINK_DESCRIPTION_ID);
  }

  createLinkDescription(description) {
    const $srDescription = document.createElement('span');
    $srDescription.hidden = true;
    $srDescription.id = LINK_DESCRIPTION_ID;
    $srDescription.textContent = description;

    return $srDescription;
  }

  render() {
    dismissCardTooltip(this.shadowRoot);
    const componentVariant = this.getAttribute('variant');

    // Reusable codes for components variants
    const { name, link, statusCode, feedback, baselineAge, browserImplementations } = this.#view;
    const messages = this.messages;
    const fallback =
      feedback === 'error' || feedback === 'unknown' ? [document.createElement('slot')] : [];
    let children;

    const statusText = statusCode ? messages.status[statusCode] : messages.feedback[feedback];

    const $featureStatus = document.createElement('span');
    $featureStatus.setAttribute('part', 'status');
    $featureStatus.className = 'status';
    $featureStatus.textContent = statusText;

    // Component variants
    if (componentVariant === 'card') {
      const $article = document.createElement('article');
      $article.setAttribute('part', 'container');
      $article.setAttribute('class', 'full-card');

      if (statusCode) {
        $article.dataset.baselineStatus = statusCode;
      }

      if (baselineAge) {
        const [year] = baselineAge.split('-');
        $featureStatus.textContent = `${statusText} · Baseline\u00a0${year}`;
      }

      const $heading = document.createElement('div');
      $heading.className = 'card-heading';
      $heading.append(
        this.createSvgIcon(BASELINE_ICONS_RAW[statusCode] ?? BASELINE_ICONS_RAW.noData),
      );
      if (name) $heading.append(this.createFeatureName(name));

      const $details = document.createElement('div');
      $details.className = 'card-details';

      const $baselineBadge = document.createElement(link ? 'a' : 'span');
      $baselineBadge.setAttribute('part', 'baseline-badge');
      $baselineBadge.append(this.createStatusDot(), $featureStatus);
      $details.append($baselineBadge, ...fallback);

      if (link) {
        this.configureFeatureLink($baselineBadge, link);
        $details.append(
          createCardTooltip($baselineBadge, 'tooltip-status', messages.linkDetails),
          this.createBrowserList(browserImplementations, link, messages),
          this.createLinkDescription(messages.linkNewTab),
        );
      }

      $article.append($heading, $details);
      return this.#content.replaceChildren($article);
    }

    if (componentVariant == 'badge') {
      const $span = document.createElement('span');
      $span.setAttribute('part', 'container');
      $span.setAttribute('class', 'badge-card');

      if (statusCode) {
        $span.dataset.baselineStatus = statusCode;
      }

      children = [$span];

      $span.append(this.createSvgIcon(BASELINE_ICONS_RAW[statusCode] ?? BASELINE_ICONS_RAW.noData));
      $span.append($featureStatus, ...fallback);

      return this.#content.replaceChildren(...children);
    }

    const $link = document.createElement(link ? 'a' : 'span');
    $link.setAttribute('part', 'container');
    $link.setAttribute('class', 'inline-card');

    children = [$link];

    if (link) {
      this.configureFeatureLink($link, link);
      $link.dataset.baselineStatus = statusCode;
      children.push(this.createLinkDescription(messages.linkDescription));
    }

    $link.append(this.createStatusDot());
    if (name) $link.append(this.createFeatureName(name));
    $link.append($featureStatus, ...fallback);

    this.#content.replaceChildren(...children);
  }
}

const TAG_NAME = 'sjr-baseline';

if (!customElements.get(TAG_NAME)) {
  customElements.define(TAG_NAME, SjrBaseline);
}
