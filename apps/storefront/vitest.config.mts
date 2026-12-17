import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    tsconfigPaths: true,
    alias: [
      {
        find: /^server-only$/,
        replacement: fileURLToPath(
          new URL("./src/test/mocks/server-only.ts", import.meta.url),
        ),
      },
    ],
  },
  test: {
    environment: "jsdom",
    globals: true,
    restoreMocks: true,
    clearMocks: true,
    include: ["src/**/*.test.{ts,tsx}"],
    setupFiles: ["./vitest.setup.ts"],

    // A hung test must not consume the whole CI job.
    testTimeout: 10_000,
    hookTimeout: 10_000,

    // A bad include glob should fail loudly, not report a green "0 tests".
    passWithNoTests: false,

    coverage: {
      provider: "v8",
      reporter: ["text", "html", "json-summary", "lcov"],
      reportsDirectory: "./coverage",
      include: ["src/**/*.{ts,tsx,js,jsx}"],
      exclude: [
        "src/**/*.test.{ts,tsx}",
        "src/**/__tests__/**",
        "src/**/*.d.ts",
        "src/**/*.stories.{ts,tsx}",
        // Type-only modules compile to nothing at runtime, so there is no
        // statement to cover and reporting them as 0% is just noise.
        "src/lib/types.ts",
        "src/lib/dal/types.ts",
      ],
      // Emit a report even when a test fails, so CI always uploads one.
      reportOnFailure: true,
      // Floors sit just under the suite's measured numbers so they act as a
      // ratchet: a regression fails the build, an improvement raises the bar.
      thresholds: {
        statements: 95,
        branches: 95,
        functions: 95,
        lines: 95,
      },
    },
  },
});
