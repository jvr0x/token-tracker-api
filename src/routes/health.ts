import { Hono } from "hono";

const health = new Hono();

// GET /health - Health check endpoint
health.get("/", (c) => {
  return c.json({ status: "ok", timestamp: new Date().toISOString() });
});

export { health };
