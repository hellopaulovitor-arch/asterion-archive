import { defineConfig } from "astro/config";

const site = process.env.SITE_URL || "https://hellopaulovitor-arch.github.io";
const base = process.env.SITE_BASE || "/";

export default defineConfig({
  output: "static",
  site,
  base,
  trailingSlash: "never",
  build: {
    format: "directory",
  },
});
