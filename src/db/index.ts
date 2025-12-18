import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema.js";

// Connection string format: postgres://user:password@host:port/database
const connectionString =
  process.env.DATABASE_URL || "postgres://dev:dev@localhost:5433/token_tracker";

// Create the postgres.js client
// This is the low-level driver that talks to PostgreSQL
const client = postgres(connectionString);

// Create the Drizzle instance
// This wraps the client and gives us type-safe query methods
// Passing schema enables the relational query API
export const db = drizzle(client, { schema });
