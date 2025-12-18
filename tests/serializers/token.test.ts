import { describe, it, expect } from "vitest";
import { toApiResponse } from "../../src/serializers/token.js";
import type { Token } from "../../src/db/schema.js";

describe("toApiResponse", () => {
  it("transforms camelCase to snake_case", () => {
    const token: Token = {
      id: 1,
      symbol: "BTC",
      name: "Bitcoin",
      priceUsd: 9000000000000,
      createdAt: new Date("2024-01-01T00:00:00Z"),
      updatedAt: new Date("2024-01-01T00:00:00Z"),
    };

    const result = toApiResponse(token);

    expect(result).toEqual({
      id: 1,
      symbol: "BTC",
      name: "Bitcoin",
      price_usd: 9000000000000,
      created_at: new Date("2024-01-01T00:00:00Z"),
      updated_at: new Date("2024-01-01T00:00:00Z"),
    });
  });

  it("preserves all fields", () => {
    const token: Token = {
      id: 42,
      symbol: "ETH",
      name: "Ethereum",
      priceUsd: 300000000000,
      createdAt: new Date("2024-06-15T12:30:00Z"),
      updatedAt: new Date("2024-06-15T14:45:00Z"),
    };

    const result = toApiResponse(token);

    expect(result.id).toBe(42);
    expect(result.symbol).toBe("ETH");
    expect(result.name).toBe("Ethereum");
    expect(result.price_usd).toBe(300000000000);
  });
});
