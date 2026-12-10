import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const __dirname = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  root: resolve(__dirname, "src"),
  envDir: __dirname,
  build: {
    outDir: resolve(__dirname, "dist"),
    emptyOutDir: true,
    rollupOptions: {
      input: {
        home: resolve(__dirname, "src/index.html"),
        listing: resolve(__dirname, "src/games/index.html"),
        detail: resolve(__dirname, "src/games/detail.html"),
        wishlist: resolve(__dirname, "src/wishlist/index.html"),
        notFound: resolve(__dirname, "src/404.html"),
      },
    },
  },
});
