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
  #controller = null;
  #view = { name: '', status: 'Indica una funcionalidad' };

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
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
        this.#view = {
          name: feature.name,
          status: BASELINE_STATUS[baselineStatus]?.title ?? BASELINE_STATUS.unknown.title,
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
    const $article = document.createElement('article');

    if (this.#view.name !== '') {
      const $featureName = document.createElement('p');
      $featureName.textContent = this.#view.name;
      $article.append($featureName);
    }

    const $featureStatus = document.createElement('p');
    $featureStatus.setAttribute('part', 'status');
    $featureStatus.textContent = this.#view.status;
    $article.append($featureStatus);

    this.shadowRoot.replaceChildren($article);
  }
}

const TAG_NAME = 'sjr-baseline';

if (!customElements.get(TAG_NAME)) {
  customElements.define(TAG_NAME, SjrBaseline);
}
