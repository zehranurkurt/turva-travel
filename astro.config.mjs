import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://turvatravel.com",
  trailingSlash: "always",
  build: {
    format: "directory",
    inlineStylesheets: "always",
  },
});
