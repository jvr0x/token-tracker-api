import { defineConfig } from "drizzle-kit";

export default defineConfig({
  // Where your schema is defined
  schema: "./src/db/schema.ts",

  // Where to output migration files
  out: "./drizzle",

  // Database driver
  dialect: "postgresql",

  // Connection details
  dbCredentials: {
    url:
      process.env.DATABASE_URL ||
      "postgres://dev:dev@localhost:5433/token_tracker",
  },
});
