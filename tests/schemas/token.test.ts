import { describe, it, expect } from "vitest";
import { CreateTokenInput } from "../../src/schemas/token.js";

describe("CreateTokenInput", () => {
  it("validates and transforms valid input", () => {
    const input = {
      symbol: "btc",
      name: "Bitcoin",
      price_usd: 9000000000000,
    };

    const result = CreateTokenInput.safeParse(input);

    expect(result.success).toBe(true);
    if (result.success) {
      // Symbol should be uppercased
      expect(result.data.symbol).toBe("BTC");
      expect(result.data.name).toBe("Bitcoin");
      // snake_case input → camelCase output
      expect(result.data.priceUsd).toBe(9000000000000);
    }
  });

  it("defaults price_usd to 0 when not provided", () => {
    const input = {
      symbol: "eth",
      name: "Ethereum",
    };

    const result = CreateTokenInput.safeParse(input);

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.priceUsd).toBe(0);
    }
  });

  it("fails when symbol is missing", () => {
    const input = {
      name: "Bitcoin",
    };

    const result = CreateTokenInput.safeParse(input);

    expect(result.success).toBe(false);
  });

  it("fails when name is missing", () => {
    const input = {
      symbol: "btc",
    };

    const result = CreateTokenInput.safeParse(input);

    expect(result.success).toBe(false);
  });

  it("fails when symbol is empty string", () => {
    const input = {
      symbol: "",
      name: "Bitcoin",
    };

    const result = CreateTokenInput.safeParse(input);

    expect(result.success).toBe(false);
  });
});
