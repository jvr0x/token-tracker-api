import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { tokens } from "./routes/tokens.js";
import { health } from "./routes/health.js";

const app = new Hono();

// Mount the routes
app.route("/api/tokens", tokens);
app.route("/health", health);

// Define a route: GET /
// When someone visits http://localhost:3000/, this runs
app.get("/", (c) => {
  return c.json({ message: "Token Tracker API is running" });
});

// Start the server on port 3000
const port = 3000;
console.log(`Server starting on http://localhost:${port}`);

serve({
  fetch: app.fetch,
  port,
});
