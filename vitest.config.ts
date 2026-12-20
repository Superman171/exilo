import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  resolve: {
    alias: {
      "@exilo/shared": path.resolve(__dirname, "packages/shared/src/index.ts"),
      "@exilo/simulation-engine": path.resolve(__dirname, "packages/simulation-engine/src/index.ts")
    }
  },
  test: {
    globals: true,
    environment: "node",
    include: ["packages/**/*.test.ts", "apps/**/*.test.ts", "tests/**/*.test.ts"]
  }
});
