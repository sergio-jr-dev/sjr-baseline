import { BASELINE_ICONS_RAW } from './baseline-icons.js';
import { BASELINE_MESSAGES } from './messages.js';
import { fetchFeature } from './webstatus.js';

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

    if (this.#controller) {
      this.#controller.abort();
    }
  }

  static get observedAttributes() {
    return ['feature-id', 'lang', 'variant'];
  }

  attributeChangedCallback(nameAttribute, oldValue, newValue) {
    if (oldValue === newValue || !this.#connected) return;

    if (nameAttribute === 'feature-id') {
      this.loadFeature();
    } else if (nameAttribute === 'lang' || nameAttribute === 'variant') {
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

  render() {
    const componentVariant = this.getAttribute('variant');

    const { name, link, statusCode, feedback } = this.#view;
    const messages = this.messages;
    let children;

    if (componentVariant !== 'badge') {
      const $link = document.createElement(link ? 'a' : 'span');
      $link.setAttribute('part', 'container');
      $link.setAttribute('class', 'inline-card');

      children = [$link];

      if (link) {
        $link.setAttribute('href', link);
        $link.setAttribute('target', '_blank');
        $link.setAttribute('rel', 'noopener noreferrer');
        $link.setAttribute('aria-describedby', 'sr-description');
        $link.dataset.baselineStatus = statusCode;

        const $srDescription = document.createElement('span');
        $srDescription.setAttribute('hidden', '');
        $srDescription.setAttribute('id', 'sr-description');
        $srDescription.textContent = messages.linkDescription;

        children.push($srDescription);
      }

      const $dotStatus = document.createElement('span');
      $dotStatus.setAttribute('part', 'indicator');
      $dotStatus.setAttribute('class', 'indicator');
      $dotStatus.setAttribute('aria-hidden', 'true');
      $link.append($dotStatus);

      if (name !== '') {
        const $featureName = document.createElement('span');
        $featureName.setAttribute('part', 'label');
        $featureName.setAttribute('class', 'label');
        $featureName.textContent = name;
        $link.append($featureName);
      }

      const $featureStatus = document.createElement('span');
      $featureStatus.setAttribute('part', 'status');
      $featureStatus.setAttribute('class', 'status');
      $featureStatus.textContent = link ? messages.status[statusCode] : messages.feedback[feedback];
      $link.append($featureStatus);
    } else {
      const $span = document.createElement('span');
      $span.setAttribute('part', 'container');
      $span.setAttribute('class', 'badge-card');

      if (statusCode) {
        $span.dataset.baselineStatus = statusCode;
      }

      children = [$span];

      const $template = document.createElement('template');
      $template.innerHTML = BASELINE_ICONS_RAW[statusCode] ?? BASELINE_ICONS_RAW.noData;

      const $baselineIcon = $template.content.firstElementChild;
      $baselineIcon.setAttribute('aria-hidden', 'true');
      $baselineIcon.setAttribute('part', 'indicator');
      $span.append($baselineIcon);

      const $featureStatus = document.createElement('span');
      $featureStatus.setAttribute('part', 'status');
      $featureStatus.setAttribute('class', 'status');
      $featureStatus.textContent = link ? messages.status[statusCode] : messages.feedback[feedback];
      $span.append($featureStatus);
    }

    this.#content.replaceChildren(...children);
  }
}

const TAG_NAME = 'sjr-baseline';

if (!customElements.get(TAG_NAME)) {
  customElements.define(TAG_NAME, SjrBaseline);
}
