import { z } from "zod";

/// Input schema for creating a token.
/// Validates AND transforms snake_case → camelCase.
export const CreateTokenInput = z
  .object({
    symbol: z.string().min(1, "symbol is required"),
    name: z.string().min(1, "name is required"),
    price_usd: z.number().optional(),
  })
  .transform((data) => ({
    symbol: data.symbol.toUpperCase(),
    name: data.name,
    priceUsd: data.price_usd ?? 0,
  }));

/// Inferred type after validation and transformation.
export type CreateTokenInputType = z.infer<typeof CreateTokenInput>;
