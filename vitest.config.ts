import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Set environment variables for tests
    env: {
      DATABASE_URL: "postgres://dev:dev@localhost:5433/token_tracker_test",
    },
  },
});
