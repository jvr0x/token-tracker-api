import { Hono } from "hono";
import { tokens } from "./routes/tokens.js";
import { health } from "./routes/health.js";

/// Creates and configures the Hono app.
/// Separated from server start so tests can import it without starting a server.
export function createApp() {
  const app = new Hono();

  // Mount routes
  app.route("/api/tokens", tokens);
  app.route("/health", health);

  // Root endpoint
  app.get("/", (c) => {
    return c.json({ message: "Token Tracker API is running" });
  });

  return app;
}
