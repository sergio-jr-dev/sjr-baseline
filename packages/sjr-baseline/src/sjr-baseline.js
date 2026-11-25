import { fetchFeature } from './webstatus.js';

const BASELINE_STATUS = {
  widely: {
    title: 'Ampliamente disponible',
  },
  newly: {
    title: 'Recientemente disponible',
  },
  limited: {
    title: 'Disponibilidad limitada',
  },
  unknown: {
    title: 'Estado desconocido',
  },
};

class SjrBaseline extends HTMLElement {
  #connected = false;
  #content;
  #controller = null;
  #view = { name: '', status: 'Indica una funcionalidad', statusCode: 'unknown', link: '' };

  constructor() {
    super();
    const shadowRoot = this.attachShadow({ mode: 'open' });

    const $stylesheet = document.createElement('link');
    $stylesheet.rel = 'stylesheet';
    $stylesheet.href = new URL('./inline.css', import.meta.url).href;

    this.#content = document.createElement('span');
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
    return ['feature-id'];
  }

  attributeChangedCallback(nameAttribute, oldValue, newValue) {
    if (nameAttribute === 'feature-id' && oldValue !== newValue && this.#connected) {
      this.loadFeature();
    }
  }

  async loadFeature() {
    if (this.#controller) {
      this.#controller.abort();
    }

    const abortController = new AbortController();
    this.#controller = abortController;

    this.#view = { name: '', status: 'Cargando...' };
    this.render();

    const featureId = this.getAttribute('feature-id');

    if (!featureId) {
      this.#view = { name: '', status: 'Indica una funcionalidad' };
      return this.render();
    }

    try {
      const feature = await fetchFeature(featureId, { signal: abortController.signal });

      if (abortController.signal.aborted) return;

      if (feature === null) {
        this.#view = { name: '', status: 'Funcionalidad desconocida' };
      } else {
        const baselineStatus = feature.baseline?.status;
        const statusCode = Object.hasOwn(BASELINE_STATUS, baselineStatus)
          ? baselineStatus
          : 'unknown';
        const baselineLink = `https://webstatus.dev/features/${encodeURIComponent(featureId)}`;

        this.#view = {
          name: feature.name,
          status: BASELINE_STATUS[statusCode].title,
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
        this.#view = { name: '', status: 'No se pudo cargar el estado' };
      }
    }

    this.render();
  }

  render() {
    const $link = document.createElement(this.#view.link ? 'a' : 'span');
    $link.setAttribute('part', 'container');
    $link.setAttribute('class', 'inline-card');

    if (this.#view.link) {
      $link.setAttribute('href', this.#view.link);
      $link.setAttribute('target', '_blank');
      $link.setAttribute('rel', 'noopener noreferrer');
      $link.setAttribute('title', 'Ver detalle en webstatus.dev. Se abrirá en una pestaña nueva.');
      $link.dataset.baselineStatus = this.#view.statusCode;
    }

    const $dotStatus = document.createElement('span');
    $link.append($dotStatus);
    $dotStatus.setAttribute('part', 'indicator');
    $dotStatus.setAttribute('class', 'indicator');
    $dotStatus.setAttribute('aria-hidden', 'true');

    if (this.#view.name !== '') {
      const $featureName = document.createElement('span');
      $featureName.setAttribute('part', 'label');
      $featureName.setAttribute('class', 'label');
      $featureName.textContent = this.#view.name;
      $link.append($featureName);
    }

    const $featureStatus = document.createElement('span');
    $featureStatus.setAttribute('part', 'status');
    $featureStatus.setAttribute('class', 'status');
    $featureStatus.textContent = this.#view.status;
    $link.append($featureStatus);

    this.#content.replaceChildren($link);
  }
}

const TAG_NAME = 'sjr-baseline';

if (!customElements.get(TAG_NAME)) {
  customElements.define(TAG_NAME, SjrBaseline);
}
