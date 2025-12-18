import { eq } from "drizzle-orm";
import { Hono } from "hono";
import { db } from "../db/index.js";
import { tokens as tokensTable, type NewToken } from "../db/schema.js";
import { CreateTokenInput } from "../schemas/token.js";
import { toApiResponse } from "../serializers/token.js";

const tokens = new Hono();

// GET /api/tokens - List all tokens
tokens.get("/", async (c) => {
  const allTokens = await db.select().from(tokensTable);
  return c.json(allTokens.map(toApiResponse));
});

// GET /api/tokens/:id - Get a specific token by ID
tokens.get("/:id", async (c) => {
  const id = Number(c.req.param("id"));

  if (Number.isNaN(id)) {
    return c.json({ error: "invalid id" }, 400);
  }

  const [token] = await db
    .select()
    .from(tokensTable)
    .where(eq(tokensTable.id, id));

  if (!token) {
    return c.json({ error: "token not found" }, 404);
  }

  return c.json(toApiResponse(token));
});

// POST /api/tokens - Create a new token
tokens.post("/", async (c) => {
  const body = await c.req.json();

  // Validate and transform input
  const parsed = CreateTokenInput.safeParse(body);

  if (!parsed.success) {
    // Return first validation error (Zod v4 uses .issues)
    const error = parsed.error.issues[0]?.message ?? "invalid input";
    return c.json({ error }, 400);
  }

  // parsed.data is now camelCase and validated
  const newToken: NewToken = parsed.data;

  const [created] = await db.insert(tokensTable).values(newToken).returning();

  return c.json(toApiResponse(created), 201);
});

// PUT /api/tokens/:id - Update an existing token
tokens.put("/:id", async (c) => {
  const id = Number(c.req.param("id"));

  if (Number.isNaN(id)) {
    return c.json({ error: "invalid id" }, 400);
  }

  const parsed = CreateTokenInput.safeParse(await c.req.json());

  if (!parsed.success) {
    const error = parsed.error.issues[0]?.message ?? "invalid input";
    return c.json({ error }, 400);
  }

  const [token] = await db
    .select()
    .from(tokensTable)
    .where(eq(tokensTable.id, id));

  if (!token) {
    return c.json({ error: "token not found" }, 404);
  }

  if (parsed.data.symbol != token.symbol) {
    return c.json({ error: "symbol mismatch" }, 400);
  }

  const newToken: NewToken = parsed.data;

  const [updated] = await db
    .update(tokensTable)
    .set(newToken)
    .where(eq(tokensTable.id, id))
    .returning();

  return c.json(toApiResponse(updated));
});

// DELETE /api/tokens/:id - Delete a token
tokens.delete("/:id", async (c) => {
  const id = Number(c.req.param("id"));

  if (Number.isNaN(id)) {
    return c.json({ error: "invalid id" }, 400);
  }

  const [token] = await db
    .select()
    .from(tokensTable)
    .where(eq(tokensTable.id, id));

  if (!token) {
    return c.json({ error: "token not found" }, 404);
  }

  await db.delete(tokensTable).where(eq(tokensTable.id, id));

  return c.json({ message: "token deleted" });
});

export { tokens };
