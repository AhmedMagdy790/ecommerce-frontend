import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import svgr from "vite-plugin-svgr";
import { visualizer } from "rollup-plugin-visualizer";
import type { Plugin } from "vite";

const buildVersion = `${process.env.VERCEL_GIT_COMMIT_SHA ?? "local"}-${Date.now()}`;

const appVersionPlugin: Plugin = {
  name: "app-version",
  generateBundle() {
    this.emitFile({
      type: "asset",
      fileName: "version.json",
      source: JSON.stringify({
        version: buildVersion,
      }),
    });
  },
};

export default defineConfig({
  base: "/",

  define: {
    __APP_VERSION__: JSON.stringify(buildVersion),
  },

  plugins: [
    react(),
    svgr(),
    tailwindcss(),
    appVersionPlugin,
    visualizer({
      filename: "dist/stats.html",
      open: true,
      gzipSize: true,
      brotliSize: true,
    }),
  ],

  test: {
    environment: "jsdom",
    globals: true,
    clearMocks: true,
  },

  server: {
    host: true,
    allowedHosts: true,
  },

  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});