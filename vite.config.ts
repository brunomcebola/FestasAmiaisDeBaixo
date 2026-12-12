import { cloudflare } from "@cloudflare/vite-plugin";
import { defineConfig } from "vite";

// Packages the static Next.js export in out/ with the Worker in worker/.
export default defineConfig({
  publicDir: "out",
  plugins: [cloudflare()],
});
