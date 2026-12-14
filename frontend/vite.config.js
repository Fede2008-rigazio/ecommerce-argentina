import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    watch: {
      // Evita errores EBUSY cuando el proyecto está dentro de OneDrive en Windows
      usePolling: true,
      interval: 1000,
    },
  },
});
