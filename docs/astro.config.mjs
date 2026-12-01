// @ts-check
import starlight from '@astrojs/starlight';
import { defineConfig } from 'astro/config';
import starlightThemeGalaxy from 'starlight-theme-galaxy';

// https://astro.build/config
export default defineConfig({
  experimental: {
    contentIntellisense: true,
  },
  integrations: [
    starlight({
      expressiveCode: {
        styleOverrides: { borderRadius: '0.5rem' },
      },
      plugins: [starlightThemeGalaxy()],
      title: 'sjr-baseline',
      locales: {
        root: {
          label: 'English',
          lang: 'en',
        },
        es: {
          label: 'Español',
          lang: 'es',
        },
      },
      social: [
        { icon: 'github', label: 'GitHub', href: 'https://github.com/sergio-jr-dev/sjr-baseline' },
        {
          icon: 'linkedin',
          label: 'Linkedin',
          href: 'https://www.linkedin.com/in/sergio-jim%C3%A9nez-rubio/',
        },
        {
          icon: 'external',
          label: 'Portfolio de',
          href: 'https://sergiojimenez.vercel.app/',
        },
      ],
      sidebar: [
        {
          label: 'Getting started',
          translations: { es: 'Primeros pasos' },
          items: [
            // Each item here is one entry in the navigation menu.
            {
              label: 'Quick start',
              translations: { es: 'Inicio  rápido' },
              slug: 'started/quick-start',
            },
            { label: 'Live demo', translations: { es: 'Demo' }, slug: 'started/live-demo' },
          ],
        },
        {
          label: 'Variants',
          translations: { es: 'Variantes' },
          items: [
            { label: 'inline', slug: 'variants/inline' },
            { label: 'badge', slug: 'variants/badge' },
            { label: 'card', slug: 'variants/card' },
          ],
        },
        {
          label: 'Reference',
          translations: { es: 'Referencia' },
          items: [
            {
              label: 'Attributes',
              translations: { es: 'Atributos' },
              slug: 'reference/attributes',
            },
            {
              label: 'Styling',
              translations: { es: 'Personalización' },
              slug: 'reference/styling',
            },
          ],
        },
      ],
    }),
  ],
});
