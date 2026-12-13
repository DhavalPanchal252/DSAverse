import { Hono } from "hono";

const app = new Hono();

app.get("/", (c) => {
  return c.json({
    name: "DSAverse API",
    version: "0.1.0",
    message: "Welcome to DSAverse"
  });
});

app.get("/api/health", (c) => {
  return c.json({
    success: true,
    status: "healthy",
    service: "DSAverse API",
    timestamp: new Date().toISOString()
  });
});

app.notFound((c) => {
  return c.json({
    success: false,
    message: "Route not found"
  }, 404);
});

export default app;
