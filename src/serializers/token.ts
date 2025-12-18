import type { Token } from "../db/schema.js";

/// Transforms a token from internal camelCase to API snake_case.
export function toApiResponse(token: Token) {
  return {
    id: token.id,
    symbol: token.symbol,
    name: token.name,
    price_usd: token.priceUsd,
    created_at: token.createdAt,
    updated_at: token.updatedAt,
  };
}
