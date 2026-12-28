import { test, expect, beforeAll, afterAll, beforeEach, afterEach, setSystemTime } from "bun:test";
import { startTestServer, resetDb, registerUser } from "./helpers";
import { createRateLimiter } from "../src/lib/rateLimit.ts";
import { withCors } from "../src/lib/cors.ts";
import { routes } from "../src/index.ts";

let server: ReturnType<typeof startTestServer>;
beforeAll(() => { server = startTestServer(); });
afterAll(() => { server.stop(); });
beforeEach(() => resetDb());
afterEach(() => { setSystemTime(); }); // back to the real clock

const post = (base: string | URL, path: string, body: object) =>
  fetch(`${base}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

// THE HELPER
test("allows up to the max, then blocks", () => {
  const limiter = createRateLimiter(3, 1000);
  const results = [1, 2, 3, 4, 5].map(() => limiter.isAllowed("a"));
  expect(results).toEqual([true, true, true, false, false]);
});

test("counts each key separately", () => {
  const limiter = createRateLimiter(1, 1000);
  expect(limiter.isAllowed("a")).toBe(true);
  expect(limiter.isAllowed("a")).toBe(false);
  expect(limiter.isAllowed("b")).toBe(true);
});

test("allows again once the window has passed", () => {
  const start = new Date("2026-01-01T00:00:00Z").getTime();
  const limiter = createRateLimiter(1, 1000);

  setSystemTime(new Date(start));
  expect(limiter.isAllowed("a")).toBe(true);
  setSystemTime(new Date(start + 999));
  expect(limiter.isAllowed("a")).toBe(false);
  setSystemTime(new Date(start + 1000));
  expect(limiter.isAllowed("a")).toBe(true);
});

// THE ROUTES
test("login blocks after 10 attempts, even with the right password", async () => {
  await registerUser(server.url, "m@test.com", "mike");

  for (let i = 0; i < 10; i++) {
    const res = await post(server.url, "auth/login", { email: "m@test.com", password: "wrongpassword" });
    expect(res.status).toBe(401);
  }

  const res = await post(server.url, "auth/login", { email: "m@test.com", password: "password123" });
  expect(res.status).toBe(429);
  expect(await res.json()).toEqual({ error: "Too many attempts. Please try again later." });
});

test("register blocks after too many attempts, without blocking login", async () => {
  await registerUser(server.url, "m@test.com", "mike");

  // Empty bodies are quick to reject but still count. 100 is just a safety stop
  let status = 0;
  for (let i = 0; i < 100 && status !== 429; i++) {
    status = (await post(server.url, "auth/register", {})).status;
  }
  expect(status).toBe(429);

  const login = await post(server.url, "auth/login", { email: "m@test.com", password: "password123" });
  expect(login.status).toBe(200);
});

// The other tests use the routes directly. The real server wraps them in withCors,
// which has to pass `server` along or login and register crash.
test("register and login work through withCors", async () => {
  const corsServer = Bun.serve({ port: 0, routes: withCors(routes) });
  try {
    const registered = await post(corsServer.url, "auth/register", { email: "m@test.com", username: "mike", password: "password123" });
    const loggedIn = await post(corsServer.url, "auth/login", { email: "m@test.com", password: "password123" });
    expect(registered.status).toBe(201);
    expect(loggedIn.status).toBe(200);
  } finally {
    corsServer.stop();
  }
});
