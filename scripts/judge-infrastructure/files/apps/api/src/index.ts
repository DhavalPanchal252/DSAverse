import { Hono } from "hono";
import { accountApi } from "./account";
import type { AccountEnv } from "./account";

const app = new Hono<{ Bindings: AccountEnv }>();

app.get("/", (c) => {
  return c.json({ name: "DSAverse API", version: "0.2.0", message: "Welcome to DSAverse" });
});
app.get("/api/health", (c) => {
  return c.json({ success: true, status: "healthy", service: "DSAverse API", timestamp: new Date().toISOString() });
});
app.all("/api/auth/*", (c) => accountApi(c.req.raw, c.env));
app.all("/api/judge/*", (c) => accountApi(c.req.raw, c.env));
app.all("/api/workspace", (c) => accountApi(c.req.raw, c.env));
app.get("/api/progress/notes/history", (c) => accountApi(c.req.raw, c.env));
app.all("/api/progress", (c) => accountApi(c.req.raw, c.env));
app.notFound((c) => c.json({ success: false, message: "Route not found" }, 404));
export default app;
