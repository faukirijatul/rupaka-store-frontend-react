import { fileURLToPath } from 'url';
import { defineConfig } from 'vitest/config';
import { loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

import { DEFAULT_SITE_URL, STATIC_ROUTES } from './src/lib/seoContent';

const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  const siteUrl = (env.VITE_SITE_URL || DEFAULT_SITE_URL).replace(/\/$/, '');

  return {
    resolve: {
      alias: [
        {
          find: /^@\//,
          replacement: fileURLToPath(new URL('./src', import.meta.url)) + '/',
        },
      ],
    },
    plugins: [
      react(),
      {
        // Keeps the static SEO tags in index.html in sync with the deployment
        // domain: `__SITE_URL__` is replaced with VITE_SITE_URL at build time.
        name: 'rupaka-site-url',
        transformIndexHtml(html: string) {
          return html.replace(/__SITE_URL__/g, siteUrl);
        },
      },
      {
        name: 'rupaka-static-page-metadata',
        apply: (config, { command }) => command === 'build' && !config.build?.ssr,
        enforce: 'post',
        generateBundle(_, bundle) {
          const index = bundle['index.html'];
          if (!index || index.type !== 'asset' || typeof index.source !== 'string') {
            this.error('Built index.html is missing');
          }
          const shell = index.source;

          for (const [path, page] of Object.entries(STATIC_ROUTES)) {
            if (path === '/') continue;
            const url = escapeHtml(`${siteUrl}${path}`);
            const title = escapeHtml(page.title);
            const description = escapeHtml(page.description);
            const html = shell
              .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
              .replace(/(<meta\s+name="description"\s+content=")[^"]*"/, `$1${description}"`)
              .replace(/(<link rel="canonical" href=")[^"]*"/, `$1${url}"`)
              .replace(/(<meta\s+property="og:title"\s+content=")[^"]*"/, `$1${title}"`)
              .replace(/(<meta\s+property="og:description"\s+content=")[^"]*"/, `$1${description}"`)
              .replace(/(<meta property="og:url" content=")[^"]*"/, `$1${url}"`)
              .replace(/(<meta\s+name="twitter:title"\s+content=")[^"]*"/, `$1${title}"`)
              .replace(/(<meta\s+name="twitter:description"\s+content=")[^"]*"/, `$1${description}"`);

            this.emitFile({ type: 'asset', fileName: `${path.slice(1)}.html`, source: html });
          }
        },
      },
    ],
    define: {
      __SITE_URL__: JSON.stringify(siteUrl),
    },
    ssr: {
      noExternal: true,
    },
    build: {
      target: 'es2020',
      cssCodeSplit: true,
      sourcemap: false,
      chunkSizeWarningLimit: 900,
    },
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/setupTests.ts'],
      css: false,
      clearMocks: true,
      include: ['tests/**/*.{test,spec}.{ts,tsx}'],
    },
  };
});
