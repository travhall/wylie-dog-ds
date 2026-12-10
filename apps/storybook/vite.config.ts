/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";
const dirname = import.meta.dirname;

// More info at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon
export default defineConfig({
  plugins: [react()],
  build: {
    sourcemap: true,
    reportCompressedSize: false,
    chunkSizeWarningLimit: 1500, // Increased to accommodate axe-core (1.2MB)
    rollupOptions: {
      output: {
        chunkFileNames: "assets/[name]-[hash].js",
        entryFileNames: "assets/[name]-[hash].js",
        assetFileNames: "assets/[name]-[hash][ext]",
      },
    },
    target: "esnext",
    minify: "esbuild",
  },
  resolve: {
    dedupe: ["react", "react-dom"],
  },
  optimizeDeps: {
    // Base UI is imported by subpath; list each one so Vite does not discover it mid-run, re-bundle
    // and reload the browser tests (plan 226). Add a line when a migrated component adds a part.
    include: [
      "react",
      "react-dom",
      "@base-ui/react/autocomplete",
      "@base-ui/react/combobox",
      "@base-ui/react/field",
      "@base-ui/react/fieldset",
      "@base-ui/react/form",
      "@base-ui/react/input",
      "@base-ui/react/meter",
      "@base-ui/react/number-field",
      "@base-ui/react/otp-field",
      "@base-ui/react/toolbar",
      "@base-ui/react/accordion",
      "@base-ui/react/avatar",
      "@base-ui/react/checkbox",
      "@base-ui/react/collapsible",
      "@base-ui/react/alert-dialog",
      "@base-ui/react/context-menu",
      "@base-ui/react/dialog",
      "@base-ui/react/drawer",
      "@base-ui/react/menu",
      "@base-ui/react/menubar",
      "@base-ui/react/merge-props",
      "@base-ui/react/navigation-menu",
      "@base-ui/react/popover",
      "@base-ui/react/preview-card",
      "@base-ui/react/radio",
      "@base-ui/react/radio-group",
      "@base-ui/react/scroll-area",
      "@base-ui/react/select",
      "@base-ui/react/separator",
      "@base-ui/react/slider",
      "@base-ui/react/switch",
      "@base-ui/react/tabs",
      "@base-ui/react/toggle",
      "@base-ui/react/toggle-group",
      "@base-ui/react/tooltip",
      "@base-ui/react/use-render",
    ],
  },
  test: {
    coverage: {
      // Use istanbul instead of v8. v8 collects coverage by dumping raw CDP
      // data from the browser for every JS file Chromium executed (Storybook
      // internals, axe-core, Radix, Lucide, etc.) and piping it back over the
      // addon WebSocket — tens of MB that reliably times out the dev server.
      // Istanbul instruments source files at build time; coverage is just
      // in-memory counters that flush instantly with no large browser→Node
      // transfer. The Coverage checkbox in the Storybook panel works correctly.
      provider: "istanbul",
      // Instrument only the two .storybook helpers that actually execute during
      // tests (theme bootstrap + decorator). main.ts only runs at server startup
      // so it's excluded — including it would add a 0% file and drag the number
      // down. The meaningful component coverage lives in packages/ui:
      //   pnpm --filter @wyliedog/ui test:coverage
      include: [".storybook/preview.tsx", ".storybook/theme-sync.ts"],
    },
    projects: [
      {
        // Plain unit tests for the manager theme (no browser needed).
        extends: true,
        test: {
          name: "unit",
          environment: "node",
          include: [".storybook/**/*.test.ts"],
        },
      },
      {
        extends: true,
        plugins: [
          // The plugin will run tests for the stories defined in your Storybook config
          // See options at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon#storybooktest
          storybookTest({
            configDir: path.join(dirname, ".storybook"),
          }),
        ],
        test: {
          name: "storybook",
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({}),
            // Light and dark are two INSTANCES of a single project, not two
            // separate projects. @storybook/addon-vitest 10.4+ forces every
            // project's name to `storybook:<configDir>`, so two projects that
            // share this configDir collapse to the same name and Vitest 4
            // aborts with a duplicate-project-name error (which also crashes
            // `storybook dev`, since the Vitest addon runs in-process). Browser
            // instances, by contrast, are always uniquely suffixed by their
            // `name`, and each may override the provider — here the dark
            // instance sets Playwright's colorScheme to drive
            // prefers-color-scheme the same way theme-sync.ts listens to it.
            instances: [
              // Both run with reduced motion on, so every animation in the UI
              // package finishes in a frame and the suite exercises the
              // reduced-motion path. An overlay still unmounts a frame after it
              // closes (Radix waits for animationend), so a story that closes
              // one waits for it to leave before it asserts focus or runs axe.
              {
                browser: "chromium",
                name: "light",
                provider: playwright({
                  contextOptions: { reducedMotion: "reduce" },
                }),
              },
              {
                browser: "chromium",
                name: "dark",
                provider: playwright({
                  contextOptions: {
                    colorScheme: "dark",
                    reducedMotion: "reduce",
                  },
                }),
              },
            ],
          },
          // No setupFiles: @storybook/addon-vitest 10.3+ applies setProjectAnnotations
          // (including addon-a11y) automatically and more efficiently than the
          // manual vitest.setup.ts we previously had. The setup file was causing
          // axe-core to run as a blocking in-process hook on every story, which
          // combined with 409 interaction tests and coverage collection was
          // exceeding the Storybook addon WebSocket timeout.
        },
      },
    ],
  },
});
