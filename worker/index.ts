import { Hono } from "hono";
import { cors } from "hono/cors";
import checkRoute from "./routes/check";


type Bindings = {
  GOOGLE_API_KEY: string;
  GOOGLE_CX: string;
  CACHE: KVNamespace;
  ASSETS: { fetch: (request: Request) => Promise<Response> };
};

const app = new Hono<{ Bindings: Bindings }>();

// Middleware
app.use("/api/*", cors());

// Routes
app.route("/api/check", checkRoute);

app.get("/api/health", (c) => {
  return c.json({ status: "ok" });
});


app.get("/api/quota", async (c) => {
  const MAX_DAILY = 100;
  try {
    if (c.env.CACHE) {
      const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
      const used = parseInt((await c.env.CACHE.get(`gquota:${today}`)) ?? "0", 10);
      return c.json({ used, limit: MAX_DAILY, remaining: Math.max(0, MAX_DAILY - used) });
    }
  } catch {}
  return c.json({ used: 0, limit: MAX_DAILY, remaining: MAX_DAILY });
});

// Fallback: serve static assets (for Pages _worker.js mode)
app.all("*", async (c) => {
  try {
    if (c.env.ASSETS) {
      return await c.env.ASSETS.fetch(c.req.raw);
    }
  } catch {
    // ASSETS not available
  }
  return c.text("Not Found", 404);
});

export default app;
