import { Hono } from "hono";
import ktp from "./routes/ktp.js";

// Bun automatically loads .env file, no need for dotenv package

// Validate required environment variables
if (!process.env.DEEPSEEK_API_KEY) {
  console.error("Error: DEEPSEEK_API_KEY is not set in .env file");
  process.exit(1);
}

const app = new Hono();

// Mount routes
app.route("/", ktp);

// Health check endpoint
app.get("/health", (c) => {
  return c.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Start server
const port = process.env.PORT || 3000;

console.log(`🚀 Server is running on port ${port}`);
console.log(`📊 Health check: http://localhost:${port}/health`);
console.log(`🆔 KTP upload endpoint: http://localhost:${port}/upload-ktp`);

export default {
  port,
  fetch: app.fetch,
};
