const examples = new Map([
  ['borders', { name: 'Bordes', status: 'Disponible' }],
  ['anchor-positioning', { name: 'CSS Anchor Positioning', status: 'Limitado' }],
]);

class SjrBaseline extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this.render();
  }

  static get observedAttributes() {
    return ['feature-id'];
  }

  attributeChangedCallback(nameAttribute, oldValue, newValue) {
    if (nameAttribute === 'feature-id' && oldValue !== newValue && this.isConnected) {
      this.render();
    }
  }

  render() {
    const featureId = this.getAttribute('feature-id');
    const example = examples.get(featureId);
    const article = document.createElement('article');

    if (example) {
      const name = document.createElement('p');
      name.textContent = example.name;
      article.append(name);
    }

    const status = document.createElement('p');
    status.setAttribute('part', 'status');
    status.textContent = example?.status ?? 'Sin datos de ejemplo';
    article.append(status);

    this.shadowRoot.replaceChildren(article);
  }
}

const tagName = 'sjr-baseline';

if (!customElements.get(tagName)) {
  customElements.define(tagName, SjrBaseline);
}
