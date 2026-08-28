import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    include: [
      "src/**/*.test.{ts,tsx}",
      "tests/a11y/**/*.test.{ts,tsx}",
      "tests/privacy/**/*.test.{ts,tsx}",
      "tests/release/**/*.test.{ts,tsx}",
    ],
    css: false,
  },
});
