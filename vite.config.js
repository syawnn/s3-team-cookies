import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      manifest: {
        name: "CampusEats",
        short_name: "CampusEats",
        description: "Order food from IIUM campus vendors",
        theme_color: "#ff6b6b",
        background_color: "#ffffff",
        display: "standalone",
        icons: [
          {
            src: "/pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "/pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png,webmanifest,json}"],
        navigateFallback: "/index.html",
        runtimeCaching: [
          // Feature: queue-estimator · owner 2417740
          {
            urlPattern: ({ url }) =>
              url.pathname === "/data/queue-estimator.json",
            handler: "StaleWhileRevalidate",
            options: { cacheName: "queue-estimator-data" },
          },
        ],
      },
    }),
  ],
});
