// @ts-check
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://cescox.github.io",
  base: "/gestures",
  devToolbar: { enabled: false },
  vite: {
    // Small files too are loaded only by the demo that uses them, instead of with all the code.
    build: { assetsInlineLimit: 0 },
  },
});
