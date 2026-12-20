import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  resolve: {
    alias: {
      "@skillforge/shared": path.resolve(__dirname, "packages/shared/src/index.ts"),
      "@skillforge/simulation-engine": path.resolve(__dirname, "packages/simulation-engine/src/index.ts")
    }
  },
  test: {
    globals: true,
    environment: "node",
    include: ["packages/**/*.test.ts", "apps/**/*.test.ts", "tests/**/*.test.ts"]
  }
});
