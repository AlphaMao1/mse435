import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://example.org",
  output: "static",
  trailingSlash: "ignore",
  build: {
    inlineStylesheets: "auto",
  },
});
