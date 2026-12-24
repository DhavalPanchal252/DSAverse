import { Hono } from "hono";
import { accountApi } from "./account";
import type { AccountEnv } from "./account";
import { deploymentAccess } from "./deployment.ts";
import { serveCompilerAsset } from "./compiler-assets.ts";

const app = new Hono<{ Bindings: AccountEnv }>();

// Protect all API routes, including operator routes, if staging is configured.
app.use('/api/*', async(c,next)=>{
  if(!deploymentAccess(c.req.raw,c.env??{}))return c.json({error:'Deployment configuration unavailable.'},503,{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
  await next()
});
app.get('/api/deployment',(c)=>{
  const access=deploymentAccess(c.req.raw,c.env??{});
  if(access?.mode!=='staging')return c.json({error:'Route not found.'},404,{'Cache-Control':'no-store'});
  return c.json({environment:'staging',release:access.release,judgeEnabled:access.judgeEnabled,admissionsPaused:access.admissionsPaused},200,{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
});

for(const path of ['/compiler/browsercc/clang.wasm','/compiler/browsercc/sysroot.tar']){
  app.on(['GET','HEAD'],path,c=>{
    if(deploymentAccess(c.req.raw,c.env??{})?.mode!=='staging')return c.notFound();
    return serveCompilerAsset(c.req.raw,c.env.ASSETS);
  });
}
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
