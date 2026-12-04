/// <reference types="vitest/config" />

import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import { loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));
const fallbackApiTarget = "http://localhost:3000";

function getPort(value: string | undefined, fallback: number): number {
  if (!value?.trim()) {
    return fallback;
  }

  const port = Number(value);

  if (!Number.isInteger(port) || port < 1 || port > 65_535) {
    console.warn(
      `[vite] Invalid port "${value}". Using fallback port ${fallback}.`,
    );
    return fallback;
  }

  return port;
}

function getApiProxyTarget(value: string | undefined): string {
  const target = value?.trim() || fallbackApiTarget;

  try {
    const url = new URL(target);

    if (!["http:", "https:"].includes(url.protocol)) {
      throw new Error("Only HTTP and HTTPS proxy targets are supported.");
    }

    return url.toString().replace(/\/$/, "");
  } catch {
    console.warn(
      `[vite] Invalid VITE_API_PROXY_TARGET "${target}". ` +
        `Using ${fallbackApiTarget}.`,
    );

    return fallbackApiTarget;
  }
}

function getNormalizedId(id: string): string {
  return id.split(path.sep).join("/");
}

function getManualChunk(id: string): string | undefined {
  const normalizedId = getNormalizedId(id);

  if (!normalizedId.includes("/node_modules/")) {
    return undefined;
  }

  if (
    normalizedId.includes("/react/") ||
    normalizedId.includes("/react-dom/") ||
    normalizedId.includes("/scheduler/")
  ) {
    return "react-vendor";
  }

  if (normalizedId.includes("/lucide-react/")) {
    return "icons";
  }

  return undefined;
}

function createApiProxy(target: string) {
  return {
    target,
    changeOrigin: true,
    secure: false,
    timeout: 30_000,
    proxyTimeout: 30_000,
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, projectRoot, "");

  const devPort = getPort(env.VITE_PORT, 5173);
  const previewPort = getPort(env.VITE_PREVIEW_PORT, 4173);
  const apiProxyTarget = getApiProxyTarget(env.VITE_API_PROXY_TARGET);

  return {
    root: projectRoot,
    appType: "spa",
    clearScreen: false,

    plugins: [react(), tailwindcss()],

    resolve: {
      alias: {
        "@": path.resolve(projectRoot, "src"),
      },
      dedupe: ["react", "react-dom"],
    },

    server: {
      host: "0.0.0.0",
      port: devPort,
      strictPort: false,
      open: false,
      proxy: {
        "/api": createApiProxy(apiProxyTarget),
      },
    },

    preview: {
      host: "0.0.0.0",
      port: previewPort,
      strictPort: false,
      open: false,
      proxy: {
        "/api": createApiProxy(apiProxyTarget),
      },
    },

    esbuild: {
      legalComments: "none",
    },

    build: {
      target: "es2020",
      outDir: path.resolve(projectRoot, "dist"),
      assetsDir: "assets",
      emptyOutDir: true,
      sourcemap: false,
      cssCodeSplit: true,
      cssMinify: true,
      minify: "esbuild",
      reportCompressedSize: true,
      chunkSizeWarningLimit: 800,
      assetsInlineLimit: 4_096,

      rollupOptions: {
        output: {
          entryFileNames: "assets/[name]-[hash].js",
          chunkFileNames: "assets/[name]-[hash].js",
          assetFileNames: "assets/[name]-[hash][extname]",
          manualChunks: getManualChunk,
        },
      },
    },

    optimizeDeps: {
      include: ["react", "react-dom", "lucide-react"],
    },

    test: {
      name: "careeros",
      environment: "jsdom",
      globals: true,
      setupFiles: ["./src/test/setup.ts"],

      testTimeout: 20_000,
      hookTimeout: 20_000,

      clearMocks: true,
      mockReset: true,
      restoreMocks: true,

      include: ["src/**/*.{test,spec}.{ts,tsx}"],
      exclude: [
        "node_modules",
        "dist",
        "coverage",
        "e2e",
        "**/*.d.ts",
      ],

      css: true,
      passWithNoTests: false,

      coverage: {
        provider: "v8",
        reporter: ["text", "html", "lcov"],
        reportsDirectory: "./coverage",

        include: ["src/**/*.{ts,tsx}"],

        exclude: [
          "src/test/**",
          "src/main.tsx",
          "src/vite-env.d.ts",
          "**/*.d.ts",
          "**/*.config.{ts,js,mjs}",
          "**/index.{ts,tsx}",
          "**/types/**",
        ],

        thresholds: {
          lines: 90,
          functions: 90,
          statements: 90,
          branches: 85,
        },
      },
    },
  };
});
