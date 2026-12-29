// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";

// Fully prerendered static site — no adapter needed. Deployed as a
// Cloudflare assets-only worker on explained.probir.dev (see wrangler.jsonc).
export default defineConfig({
  site: "https://explained.probir.dev",
  integrations: [sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
});
