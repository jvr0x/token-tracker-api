import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../src/db/schema.js";

// Connect to the TEST database (not the dev one!)
const TEST_DATABASE_URL =
  "postgres://dev:dev@localhost:5433/token_tracker_test";

const client = postgres(TEST_DATABASE_URL);
export const testDb = drizzle(client, { schema });

/// Clears all data from the tokens table.
/// Call this before each test to ensure clean state.
export async function cleanDatabase() {
  await testDb.delete(schema.tokens);
}

/// Closes the database connection.
/// Call this after all tests are done.
export async function closeDatabase() {
  await client.end();
}
