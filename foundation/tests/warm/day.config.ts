import { defineConfig, mergeConfig } from "vitest/config";
import standard from "../vitest.config.ts";

// Explicit daytime runs only. The lock runner continues to load the standard config.
export default mergeConfig(standard, defineConfig({
  test: { provide: { foundationDay: true } },
}));
