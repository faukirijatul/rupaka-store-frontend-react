import { defineConfig } from "vitest/config";
import { loadEnv } from "vite";
import react from "@vitejs/plugin-react";

const DEFAULT_SITE_URL = "https://tokobaju-nine.vercel.app";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "");
  const siteUrl = (env.VITE_SITE_URL || DEFAULT_SITE_URL).replace(/\/$/, "");

  return {
    plugins: [
      react(),
      {
        // Keeps the static SEO tags in index.html in sync with the deployment
        // domain: `__SITE_URL__` is replaced with VITE_SITE_URL at build time.
        name: "rupaka-site-url",
        transformIndexHtml(html: string) {
          return html.replace(/__SITE_URL__/g, siteUrl);
        },
      },
    ],
    define: {
      __SITE_URL__: JSON.stringify(siteUrl),
    },
    build: {
      target: "es2020",
      cssCodeSplit: true,
      sourcemap: false,
      chunkSizeWarningLimit: 900,
    },
    test: {
      environment: "jsdom",
      setupFiles: ["./src/setupTests.ts"],
      css: false,
      clearMocks: true,
      include: ["src/**/*.{test,spec}.{ts,tsx}"],
    },
  };
});
