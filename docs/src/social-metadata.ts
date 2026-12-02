import { defineRouteMiddleware } from '@astrojs/starlight/route-data';

const previews = {
  en: {
    locale: 'en_US',
    image: 'images/baseline-preview-en-light.webp',
    alt: 'The Borders card with browser versions, an inline alpha() status, and a limited availability badge.',
  },
  es: {
    locale: 'es_ES',
    image: 'images/baseline-preview-es-light.webp',
    alt: 'Tarjeta de Borders con versiones por navegador, estado de alpha() en línea e insignia de disponibilidad limitada.',
  },
};

export const onRequest = defineRouteMiddleware(({ locals, site }) => {
  const { head, id, lang } = locals.starlightRoute;
  if (!site || id === '404') return;

  const preview = lang === 'es' ? previews.es : previews.en;
  const findMeta = (key: string) =>
    head.find(({ tag, attrs }) => tag === 'meta' && (attrs?.property === key || attrs?.name === key))
      ?.attrs;
  const addMeta = (attribute: 'property' | 'name', key: string, value: unknown) => {
    if (typeof value === 'string' && value && !findMeta(key)) {
      head.push({ tag: 'meta', attrs: { [attribute]: key, content: value } });
    }
  };

  // Open Graph uses a language and region. Starlight's hreflang values use the content language.
  const locale = findMeta('og:locale');
  if (locale) locale.content = preview.locale;

  if (!findMeta('og:image')) {
    addMeta('property', 'og:image', new URL(preview.image, site).href);
    addMeta('property', 'og:image:type', 'image/webp');
    addMeta('property', 'og:image:width', '1296');
    addMeta('property', 'og:image:height', '936');
    addMeta('property', 'og:image:alt', preview.alt);
  }

  addMeta('name', 'twitter:title', findMeta('og:title')?.content);
  addMeta('name', 'twitter:description', findMeta('og:description')?.content);
  addMeta('name', 'twitter:image', findMeta('og:image')?.content);
  addMeta('name', 'twitter:image:alt', findMeta('og:image:alt')?.content);
});
