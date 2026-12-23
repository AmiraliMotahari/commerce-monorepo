import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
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
    environment: "node",
    restoreMocks: true,
    clearMocks: true,
    include: ["src/**/*.test.ts"],
    passWithNoTests: false,
    testTimeout: 10_000,
    hookTimeout: 10_000,
  },
});
