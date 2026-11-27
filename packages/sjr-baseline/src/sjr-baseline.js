import {
  BASELINE_ICONS_RAW,
  BROWSERS,
  UNKNOWN_VERSION_ICON_RAW,
  CHECK_VERSION_ICON_RAW,
} from './baseline-icons.js';
import { createCardTooltip, dismissCardTooltip } from './card-tooltip.js';
import { BASELINE_MESSAGES } from './messages.js';
import { fetchFeature } from './webstatus.js';

const LINK_DESCRIPTION_ID = 'sr-description';

function getBrowserVersion(implementation) {
  return implementation?.status !== 'unavailable' && typeof implementation?.version === 'string'
    ? implementation.version.trim()
    : '';
}

function describeBrowserSupport(platform, implementation, version, messages) {
  if (version) return `${platform} ${messages.since} ${version}`;

  const status = implementation?.status;
  if (status === 'unavailable') return `${platform} ${messages.unavailable}`;
  if (status === 'available') return `${platform} ${messages.available}`;
  return `${platform} ${messages.noData}`;
}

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
    $stylesheet.href = new URL('./inline.css', import.meta.url).href;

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

      if (feature === null) {
        this.#view = { name: '', feedback: 'unknown' };
      } else {
        const baselineStatus = feature.baseline?.status;
        const statusCode = Object.hasOwn(this.messages.status, baselineStatus)
          ? baselineStatus
          : 'unknown';
        const baselineLink = `https://webstatus.dev/features/${encodeURIComponent(featureId)}`;

        this.#view = {
          name: feature.name,
          browserImplementations: feature.browser_implementations,
          baselineAge: feature.baseline?.low_date,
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
        this.#view = { name: '', feedback: 'error' };
      }
    }

    this.render();
  }

  // Reusable DOM parts for component variants
  createBaselineIcon(statusCode) {
    const $template = document.createElement('template');
    $template.innerHTML = BASELINE_ICONS_RAW[statusCode] ?? BASELINE_ICONS_RAW.noData;

    const $baselineIcon = $template.content.firstElementChild;
    $baselineIcon.setAttribute('aria-hidden', 'true');
    $baselineIcon.setAttribute('part', 'indicator');

    return $baselineIcon;
  }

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

  createBrowserIcon(browser) {
    const $template = document.createElement('template');
    $template.innerHTML = browser.icon;

    const $browserIcon = $template.content.firstElementChild;
    $browserIcon.setAttribute('aria-hidden', 'true');
    $browserIcon.setAttribute('part', 'browser-icon');

    return $browserIcon;
  }

  createUnknownIcon() {
    const $template = document.createElement('template');
    $template.innerHTML = UNKNOWN_VERSION_ICON_RAW;

    const $unknownIcon = $template.content.firstElementChild;
    $unknownIcon.setAttribute('aria-hidden', 'true');
    $unknownIcon.setAttribute('part', 'unknown-icon');

    return $unknownIcon;
  }

  createVersionIcon() {
    const $template = document.createElement('template');
    $template.innerHTML = CHECK_VERSION_ICON_RAW;

    const $versionIcon = $template.content.firstElementChild;
    $versionIcon.setAttribute('aria-hidden', 'true');
    $versionIcon.setAttribute('part', 'version-icon');

    return $versionIcon;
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
        $browserVersion.append(this.createVersionIcon());
      } else if (!version) {
        $browserVersion.append(this.createUnknownIcon());
      } else {
        $browserVersion.textContent = version;
      }

      const $browserItem = document.createElement('li');
      $browserChip.append(this.createBrowserIcon(browser), $browserVersion);

      const details = [
        describeBrowserSupport(supportMessages.desktop, desktop, version, supportMessages),
      ];
      if (browser.mobile) {
        const mobile = browserImplementations?.[browser.mobile.id];
        details.push(
          describeBrowserSupport(
            browser.mobile.platform,
            mobile,
            getBrowserVersion(mobile),
            supportMessages,
          ),
        );
      }
      const $tooltip = createCardTooltip(
        $browserChip,
        `tooltip-${browserId}`,
        `${browser.name}: ${details.join(', ')}`,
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
      $heading.append(this.createBaselineIcon(statusCode));
      if (name) $heading.append(this.createFeatureName(name));

      const $details = document.createElement('div');
      $details.className = 'card-details';

      const $baselineBadge = document.createElement(link ? 'a' : 'span');
      $baselineBadge.setAttribute('part', 'baseline-badge');
      $baselineBadge.append(this.createStatusDot(), $featureStatus);
      $details.append($baselineBadge);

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

      $span.append(this.createBaselineIcon(statusCode));
      $span.append(this.createStatusDot(), $featureStatus);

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
    $link.append($featureStatus);

    this.#content.replaceChildren(...children);
  }
}

const TAG_NAME = 'sjr-baseline';

if (!customElements.get(TAG_NAME)) {
  customElements.define(TAG_NAME, SjrBaseline);
}
