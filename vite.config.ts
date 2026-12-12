import { cloudflare } from "@cloudflare/vite-plugin";
import { defineConfig } from "vite";

// Packages the static Next.js export in out/ for Cloudflare Workers Static Assets.
export default defineConfig({
  publicDir: "out",
  plugins: [cloudflare()],
});
