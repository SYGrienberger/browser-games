import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";

// Bouwt games/batavieren naar games/batavieren/dist (dat deployt wrangler als statische site).
export default defineConfig({
  root: fileURLToPath(new URL(".", import.meta.url)),
  build: { outDir: "dist", emptyOutDir: true, chunkSizeWarningLimit: 900 },
});
