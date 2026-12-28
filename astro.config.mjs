// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

// Site URL and base path.
// The repo is named `portfolio`, so GitHub Pages serves it as a project
// site under `/portfolio/`. If the repo is later renamed to
// `guilhermemorais23.github.io`, change `base` back to `"/"`.
export default defineConfig({
  site: "https://guilhermemorais23.github.io",
  base: "/portfolio/",
  trailingSlash: "ignore",
  integrations: [sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
});
