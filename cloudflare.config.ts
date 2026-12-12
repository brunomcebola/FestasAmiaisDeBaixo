import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "festas-amiais-de-baixo",
    compatibilityDate: "2026-12-01",
    entrypoint: "./worker/index.ts",
    assets: {
      htmlHandling: "auto-trailing-slash",
      notFoundHandling: "404-page",
      runWorkerFirst: ["/api/*"],
    },
    env: {
      ASSETS: bindings.assets(),
    },
  },
});
