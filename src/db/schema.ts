import { pgTable, text, bigint, timestamp, serial } from "drizzle-orm/pg-core";

// This is like defining a Rust struct that maps to a DB table
// Drizzle will use this to:
// 1. Generate migrations (CREATE TABLE statements)
// 2. Provide type-safe queries

export const tokens = pgTable("tokens", {
  // serial = auto-incrementing integer (like SERIAL in Postgres)
  id: serial("id").primaryKey(),

  // text = VARCHAR/TEXT, notNull = NOT NULL constraint
  symbol: text("symbol").notNull().unique(), // e.g., "BTC"
  name: text("name").notNull(), // e.g., "Bitcoin"

  // bigint for price with 8 decimals (avoid floating point issues)
  // 8 decimals: $90,000.00 = 9000000000000 (price * 10^8)
  // mode: "number" tells Drizzle to return as JS number, not string
  priceUsd: bigint("price_usd", { mode: "number" }).notNull().default(0),

  // timestamps for auditing
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// TypeScript type inferred from the schema
// Use for inserting new records
export type NewToken = typeof tokens.$inferInsert;

// Use for selecting/reading records
export type Token = typeof tokens.$inferSelect;
