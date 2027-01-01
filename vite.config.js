import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

// Group PWA setup — 2410376
export default defineConfig({
  plugins: [
    react(),

    VitePWA({
      registerType: "autoUpdate",

      includeAssets: [
        "favicon.svg",
        "icons/apple-touch-icon.png",
      ],

      manifest: {
        name: "CampusEats · s3-team-cookies",
        short_name: "CampusEats",
        description: "Order food from IIUM campus cafés.",
        start_url: "/",
        scope: "/",
        display: "standalone",
        theme_color: "#006b60",
        background_color: "#f7f8fa",

        icons: [
          {
            src: "/icons/pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "/icons/pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
          },
          {
            src: "/icons/maskable-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },

      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png,webmanifest}"],

        cleanupOutdatedCaches: true,
        navigateFallback: "/index.html",

        // Firebase's authentication pages need the network.
        navigateFallbackDenylist: [/^\/__\//],

        runtimeCaching: [
          // Feature: queue-estimator · owner 2417740
          // Ratings and Reviews — owner 2410376
          {
            urlPattern: ({ url, sameOrigin }) =>
              sameOrigin && url.pathname === "/data/ratings-guide.json",
            handler: "StaleWhileRevalidate",
            options: {
              cacheName: "ratings-guide-2410376",
              cacheableResponse: {
                statuses: [200],
              },
              expiration: {
                maxEntries: 1,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
            },
          },

          // Favourites — owner 2413672
          {
            urlPattern: ({ url, sameOrigin }) =>
              sameOrigin && url.pathname === "/data/favourites.json",
            handler: "StaleWhileRevalidate",
            options: {
              cacheName: "favourites-data",
              cacheableResponse: { statuses: [200] },
            },
          },

          {
            urlPattern: ({ url }) =>
              url.pathname === '/data/halal-allergens.json',
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'halal-allergens-2415644',
            },
          },

          // Halal and Allergens — owner 2415644
          // Feature route will be added by its owner.

          // Vendor Insights — owner 2415896
          // Feature route will be added by its owner.
          {
            urlPattern: ({ url }) => url.pathname === '/data/vendor-insights.json',
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'vendor-insights-data' },
          },

          // Queue Estimator — owner 2417740
          // Preserve the existing asset-caching route.
          {
            urlPattern: ({ url }) =>
              url.pathname === "/data/queue-estimator.json",
            handler: "StaleWhileRevalidate",
            options: { cacheName: "queue-estimator-data" },
          },

          // Shared menu images — setup lead 2410376
          {
            urlPattern: ({ request }) =>
              request.destination === "image",
            handler: "CacheFirst",
            options: {
              cacheName: "menu-images",
              expiration: {
                maxEntries: 60,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
    }),
  ],
});