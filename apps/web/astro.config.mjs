import { defineConfig } from "astro/config";

const base = process.env.PAGES_BASE_PATH || "/";
const site = process.env.SITE_URL || "https://example.org";

export default defineConfig({
  site,
  base,
  output: "static",
  trailingSlash: "ignore",
  build: {
    inlineStylesheets: "auto",
  },
});
