import { defineConfig } from "vite";
import path from "node:path";

import electron from "vite-plugin-electron/simple";

import react from "@vitejs/plugin-react";

import tailwindcss from "@tailwindcss/vite";

export default defineConfig({

  plugins: [

    react(),

    electron({

      /**
       * =====================================================
       * MAIN PROCESS
       * =====================================================
       */

      main: {

        entry: "electron/main.ts",

        vite: {

          build: {

            outDir: "dist-electron",

            sourcemap: false,

            rollupOptions: {

              /**
               * IMPORTANT
               * Prevent bundling electron-updater
               */

              external: [

                "electron",

                "electron-updater",

                "electron-log",

                "fs",

                "path",

                "os",

                "crypto",

                "stream",

                "url",

                "http",

                "https"

              ]

            }

          }

        }

      },

      /**
       * =====================================================
       * PRELOAD
       * =====================================================
       */

      preload: {

        input: path.join(__dirname, "electron/preload.ts"),

        vite: {
          build: {
            outDir: "dist-electron",
            rollupOptions: {
              output: {
                entryFileNames: "preload.cjs"
              }
            }
          }
        }

      },

      /**
       * =====================================================
       * RENDERER
       * =====================================================
       */

      renderer:
        process.env.NODE_ENV === "test"
          ? undefined
          : {}

    }),

    tailwindcss()

  ],

  /**
   * =========================================================
   * REACT BUILD
   * =========================================================
   */

  base: "./",

  build: {

    outDir: "dist",

    emptyOutDir: true

  },

  /**
   * =========================================================
   * PATH ALIAS
   * =========================================================
   */

  resolve: {

    alias: {

      "@": path.resolve(
        __dirname,
        "./src"
      )

    }

  }

});