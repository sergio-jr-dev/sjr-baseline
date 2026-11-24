class SjrBaseline extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this.render();
  }

  render() {
    this.shadowRoot.setHTMLUnsafe(/*html*/ `
      <p>border</p>
      <p part="status">Disponible</p>
    `);
  }
}

const tagName = 'sjr-baseline';

if (!customElements.get(tagName)) {
  customElements.define(tagName, SjrBaseline);
}
