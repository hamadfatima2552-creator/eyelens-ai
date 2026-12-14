import test from "node:test";
import assert from "node:assert/strict";

const BASE = process.env.TEST_BASE_URL || "http://localhost:3000";

async function isServerRunning() {
  try {
    const res = await fetch(`${BASE}/api/health`);
    return res.status === 200 || res.status === 503;
  } catch {
    return false;
  }
}

test("HTTP security headers are present and X-Powered-By is removed", async (t) => {
  if (!(await isServerRunning())) {
    t.skip("Local dev server is not running at " + BASE);
    return;
  }
  const res = await fetch(`${BASE}/`);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("x-powered-by"), null);
  assert.equal(res.headers.get("x-content-type-options"), "nosniff");
  assert.equal(res.headers.get("x-frame-options"), "DENY");
  assert.equal(res.headers.get("referrer-policy"), "strict-origin-when-cross-origin");
  assert.ok(res.headers.get("permissions-policy")?.includes("camera=()"));
  assert.ok(res.headers.get("content-security-policy")?.includes("default-src 'self'"));
});

test("API routes include Cache-Control: no-store and enforce 401 when unauthenticated", async (t) => {
  if (!(await isServerRunning())) {
    t.skip("Local dev server is not running at " + BASE);
    return;
  }

  const health = await fetch(`${BASE}/api/health`);
  assert.equal(health.status, 200);
  assert.match(health.headers.get("cache-control") ?? "", /no-store/);
  const hBody = await health.json();
  assert.equal(hBody.database, "connected");
  assert.equal(hBody.modelAvailable, true);

  for (const endpoint of ["/api/profile", "/api/stats", "/api/scans", "/api/usage"]) {
    const res = await fetch(`${BASE}${endpoint}`);
    assert.equal(res.status, 401, `${endpoint} should require authentication`);
  }

  const predRes = await fetch(`${BASE}/api/predict`, { method: "POST" });
  assert.equal(predRes.status, 401, "/api/predict should require authentication");
});

test("Protected pages redirect unauthenticated visitors to /login", async (t) => {
  if (!(await isServerRunning())) {
    t.skip("Local dev server is not running at " + BASE);
    return;
  }

  for (const route of ["/dashboard", "/analysis/new", "/history", "/profile", "/settings"]) {
    const res = await fetch(`${BASE}${route}`, { redirect: "manual" });
    assert.equal(res.status, 307, `${route} should redirect unauthenticated users`);
    assert.ok(res.headers.get("location")?.startsWith("/login"));
  }
});

test("Public and educational pages return HTTP 200", async (t) => {
  if (!(await isServerRunning())) {
    t.skip("Local dev server is not running at " + BASE);
    return;
  }

  for (const route of ["/", "/login", "/register", "/diseases", "/model-performance", "/privacy", "/disclaimer"]) {
    const res = await fetch(`${BASE}${route}`, { redirect: "manual" });
    assert.equal(res.status, 200, `${route} should return 200`);
  }
});
