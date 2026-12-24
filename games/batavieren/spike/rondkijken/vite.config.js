// Bouwt de spike als één los bestand: npx vite build --config games/batavieren/spike/rondkijken/vite.config.js
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL(".", import.meta.url));
const eenBestand = { name: "een-bestand", enforce: "post", generateBundle(_, b) { const js = Object.values(b).find((x) => x.type === "chunk"), h = b["index.html"]; h.source = h.source.replace(/<script type="module"[^>]*><\/script>/, "").replace("</body>", () => `<script type="module">${js.code.replaceAll("</script", "<\\/script")}</script></body>`); delete b[js.fileName]; } };
export default { root, publicDir: false, plugins: [eenBestand], build: { outDir: "dist", emptyOutDir: true, assetsInlineLimit: 1e7, chunkSizeWarningLimit: 9999, modulePreload: false } };
