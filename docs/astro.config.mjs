// @ts-check
import { fileURLToPath } from 'node:url';
import starlight from '@astrojs/starlight';
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://sjr-baseline.vercel.app',
  experimental: {
    contentIntellisense: true,
  },
  vite: {
    resolve: {
      alias: [
        {
          // Use the workspace source so component changes are visible during docs development.
          find: /^sjr-baseline$/,
          replacement: fileURLToPath(
            new URL('../packages/sjr-baseline/src/sjr-baseline.js', import.meta.url),
          ),
        },
        {
          find: /^sjr-baseline\/lit$/,
          replacement: fileURLToPath(
            new URL('../packages/sjr-baseline/src/sjr-baseline-lit.js', import.meta.url),
          ),
        },
      ],
    },
  },
  integrations: [
    starlight({
      customCss: ['./src/styles/theme.css'],
      expressiveCode: {
        styleOverrides: { borderRadius: '0.5rem' },
      },
      title: 'sjr-baseline',
      routeMiddleware: './src/social-metadata.ts',
      components: {
        Footer: './src/components/MetricsFooter.astro',
      },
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
            { label: 'table', slug: 'variants/table' },
          ],
        },
        {
          label: 'Reference',
          translations: { es: 'Referencia' },
          items: [
            {
              label: 'Compatibility',
              translations: { es: 'Compatibilidad' },
              slug: 'reference/compatibility',
            },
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
        {
          label: 'Changelog',
          translations: { es: 'Historial de cambios' },
          slug: 'changelog',
        },
      ],
    }),
  ],
});
