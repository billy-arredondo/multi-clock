import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "./", // rutas relativas: Electron carga dist/index.html desde el disco
  server: { port: 5173 },
  // La app carga desde disco (Electron), así que el tamaño del bundle no importa tanto como en la web.
  build: { chunkSizeWarningLimit: 1000 },
});
