import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// La build scrive index.html e assets/ nella radice del repository,
// accanto a dati/ e foto/, che la pagina legge all'avvio.
// GitHub Pages pubblica la radice di main cosi com'e: nessun passaggio in piu.
export default defineConfig({
  plugins: [react()],
  base: "./",
  publicDir: false,
  build: {
    outDir: "../",
    emptyOutDir: false,
    assetsDir: "assets",
    sourcemap: false,
    target: "es2019"
  }
});
