import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "prompt",
      manifest: {
        name: "Oud Al Sur - Perfumería Árabe",
        short_name: "Oud Al Sur",
        lang: "es",
        start_url: "/",
        display: "standalone",
        theme_color: "#0c0a09",
        background_color: "#0c0a09",
        icons: [
          {
            src: "pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
          },
          {
            src: "maskable-icon-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        runtimeCaching: [
          {
            urlPattern: ({ url, sameOrigin }) =>
              !sameOrigin &&
              (url.pathname.startsWith("/demo/") ||
                url.pathname.startsWith("/static/")),
            handler: "CacheFirst",
            options: {
              cacheName: "imagenes",
              cacheableResponse: { statuses: [0, 200] },
              expiration: {
                maxEntries: 60,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
            },
          },
          {
            urlPattern: ({ url, sameOrigin, request }) =>
              !sameOrigin &&
              request.method === "GET" &&
              url.pathname.startsWith("/productos"),
            handler: "NetworkFirst",
            options: {
              cacheName: "catalogo",
              networkTimeoutSeconds: 4,
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 60 * 60 * 24,
              },
            },
          },
        ],
      },
    }),
  ],
  server: {
    port: 5173,
    watch: {
      // Evita errores EBUSY cuando el proyecto está dentro de OneDrive en Windows
      usePolling: true,
      interval: 1000,
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: "./src/test/setup.js",
  },
});
