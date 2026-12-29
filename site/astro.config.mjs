// @ts-check
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";
import { allLanguages, DEFAULT_LANGUAGE } from "./src/languages.ts";

export default defineConfig({
  site: "https://cescox.github.io",
  base: "/gestures",
  // As GitHub Pages has them.
  trailingSlash: "always",
  i18n: { locales: allLanguages, defaultLocale: DEFAULT_LANGUAGE },
  integrations: [sitemap()],
  devToolbar: { enabled: false },
  vite: {
    // Small files too are loaded only by the demo that uses them, instead of with all the code.
    build: { assetsInlineLimit: 0 },
  },
});
