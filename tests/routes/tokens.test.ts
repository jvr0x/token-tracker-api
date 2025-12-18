import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { createApp } from "../../src/app.js";
import { testDb, cleanDatabase, closeDatabase } from "../setup.js";
import { tokens as tokensTable } from "../../src/db/schema.js";

// Create fresh app instance for tests
const app = createApp();

// Helper to make requests to the app
async function request(method: string, path: string, body?: unknown) {
  const options: RequestInit = {
    method,
    headers: { "Content-Type": "application/json" },
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  // app.request() simulates HTTP requests without starting a server
  return app.request(path, options);
}

// Clean database before each test (applies to all describes)
beforeEach(async () => {
  await cleanDatabase();
});

// Close connection after ALL tests in this file
afterAll(async () => {
  await closeDatabase();
});

describe("GET /api/tokens", () => {
  it("returns empty array when no tokens exist", async () => {
    const res = await request("GET", "/api/tokens");
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data).toEqual([]);
  });

  it("returns all tokens", async () => {
    // Arrange: Insert test data directly into DB
    await testDb.insert(tokensTable).values([
      { symbol: "BTC", name: "Bitcoin", priceUsd: 9000000000000 },
      { symbol: "ETH", name: "Ethereum", priceUsd: 300000000000 },
    ]);

    // Act: Make request
    const res = await request("GET", "/api/tokens");
    const data = await res.json();

    // Assert: Check response
    expect(res.status).toBe(200);
    expect(data).toHaveLength(2);
    expect(data[0].symbol).toBe("BTC");
    expect(data[1].symbol).toBe("ETH");
    // Verify snake_case in response
    expect(data[0].price_usd).toBe(9000000000000);
  });
});

describe("GET /api/tokens/:id", () => {
  it("returns a token by id", async () => {
    // Insert and get the ID
    const [inserted] = await testDb
      .insert(tokensTable)
      .values({ symbol: "BTC", name: "Bitcoin", priceUsd: 9000000000000 })
      .returning();

    const res = await request("GET", `/api/tokens/${inserted.id}`);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.symbol).toBe("BTC");
    expect(data.price_usd).toBe(9000000000000);
  });

  it("returns 404 for non-existent token", async () => {
    const res = await request("GET", "/api/tokens/99999");
    const data = await res.json();

    expect(res.status).toBe(404);
    expect(data.error).toBe("token not found");
  });

  it("returns 400 for invalid id", async () => {
    const res = await request("GET", "/api/tokens/abc");
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.error).toBe("invalid id");
  });
});

describe("POST /api/tokens", () => {
  it("creates a new token", async () => {
    const res = await request("POST", "/api/tokens", {
      symbol: "btc",
      name: "Bitcoin",
      price_usd: 9000000000000,
    });
    const data = await res.json();

    expect(res.status).toBe(201);
    expect(data.id).toBeDefined();
    expect(data.symbol).toBe("BTC"); // Should be uppercased
    expect(data.price_usd).toBe(9000000000000);

    // Verify it's actually in the database
    const [dbToken] = await testDb.select().from(tokensTable);
    expect(dbToken.symbol).toBe("BTC");
  });

  it("returns 400 when symbol is missing", async () => {
    const res = await request("POST", "/api/tokens", {
      name: "Bitcoin",
    });

    expect(res.status).toBe(400);
  });

  it("defaults price_usd to 0", async () => {
    const res = await request("POST", "/api/tokens", {
      symbol: "btc",
      name: "Bitcoin",
    });
    const data = await res.json();

    expect(res.status).toBe(201);
    expect(data.price_usd).toBe(0);
  });
});

describe("DELETE /api/tokens/:id", () => {
  it("deletes an existing token", async () => {
    // Create a token first
    const [inserted] = await testDb
      .insert(tokensTable)
      .values({ symbol: "BTC", name: "Bitcoin", priceUsd: 0 })
      .returning();

    const res = await request("DELETE", `/api/tokens/${inserted.id}`);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.message).toBe("token deleted");

    // Verify it's gone
    const remaining = await testDb.select().from(tokensTable);
    expect(remaining).toHaveLength(0);
  });

  it("returns 404 for non-existent token", async () => {
    const res = await request("DELETE", "/api/tokens/99999");

    expect(res.status).toBe(404);
  });
});
