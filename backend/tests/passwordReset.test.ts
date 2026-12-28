import { test, expect, beforeAll, afterAll, beforeEach } from "bun:test";
import { startTestServer, resetDb, registerUser } from "./helpers";
import { createResetToken, hashResetToken, RESET_MAX_AGE_MS } from "../src/lib/passwordReset.ts";
import { db } from "../src/db.ts";

let server: ReturnType<typeof startTestServer>;
beforeAll(() => { server = startTestServer(); });
afterAll(() => { server.stop(); });
beforeEach(() => resetDb());

const post = (path: string, body: object) =>
  fetch(`${server.url}auth/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

// Saves a reset for the user and returns the token that would go in the link
async function seedReset(userId: string, expiresInMs = RESET_MAX_AGE_MS) {
  const token = createResetToken();
  await db`
    INSERT INTO password_resets (token_hash, user_id, expires_at)
    VALUES (${hashResetToken(token)}, ${userId}, ${new Date(Date.now() + expiresInMs)})
  `;
  return token;
}

const loginStatus = async (email: string, password: string) =>
  (await post("login", { email, password })).status;

const INVALID_LINK = { error: "This reset link is invalid or has expired" };

test("reset tokens are random, and hash the same way every time", () => {
  const token = createResetToken();
  expect(token).not.toBe(createResetToken());
  expect(hashResetToken(token)).toBe(hashResetToken(token));
  expect(hashResetToken(token)).not.toBe(token);
});

test("reset changes the password", async () => {
  const { id } = await registerUser(server.url, "m@test.com", "mike");
  const token = await seedReset(id);

  const res = await post("reset-password", { token, password: "newpassword1" });
  expect(res.status).toBe(204);

  expect(await loginStatus("m@test.com", "newpassword1")).toBe(200);
  expect(await loginStatus("m@test.com", "password123")).toBe(401); // the old one
});

test("reset logs the user out everywhere, but nobody else", async () => {
  const mike = await registerUser(server.url, "m@test.com", "mike");
  const sam = await registerUser(server.url, "s@test.com", "sam");
  const token = await seedReset(mike.id);

  await post("reset-password", { token, password: "newpassword1" });

  const me = (cookie: string) => fetch(`${server.url}auth/me`, { headers: { Cookie: cookie } });
  expect((await me(mike.cookie)).status).toBe(401);
  expect((await me(sam.cookie)).status).toBe(200);
  expect(await loginStatus("s@test.com", "password123")).toBe(200); // sam's password is untouched
});

test("a reset link only works once", async () => {
  const { id } = await registerUser(server.url, "m@test.com", "mike");
  const token = await seedReset(id);

  await post("reset-password", { token, password: "newpassword1" });
  const second = await post("reset-password", { token, password: "newpassword2" });

  expect(second.status).toBe(400);
  expect(await second.json()).toEqual(INVALID_LINK);
  expect(await loginStatus("m@test.com", "newpassword1")).toBe(200);
});

test("an expired link is rejected and the password stays the same", async () => {
  const { id } = await registerUser(server.url, "m@test.com", "mike");
  const token = await seedReset(id, -1000);

  const res = await post("reset-password", { token, password: "newpassword1" });
  expect(res.status).toBe(400);
  expect(await res.json()).toEqual(INVALID_LINK);
  expect(await loginStatus("m@test.com", "password123")).toBe(200);
});

test("an unknown token, or the saved hash itself, is rejected", async () => {
  const { id } = await registerUser(server.url, "m@test.com", "mike");
  const token = await seedReset(id);

  for (const bad of ["nope", hashResetToken(token)]) {
    const res = await post("reset-password", { token: bad, password: "newpassword1" });
    expect(res.status).toBe(400);
  }
});

test("a short password is rejected without using up the link", async () => {
  const { id } = await registerUser(server.url, "m@test.com", "mike");
  const token = await seedReset(id);

  expect((await post("reset-password", { token, password: "short" })).status).toBe(400);
  expect((await post("reset-password", { token, password: "newpassword1" })).status).toBe(204);
});

test("missing or non-string values are rejected", async () => {
  const { id } = await registerUser(server.url, "m@test.com", "mike");
  const token = await seedReset(id);

  for (const body of [{}, { token }, { password: "newpassword1" }, { token, password: 1234567890 }, { token: 123, password: "newpassword1" }]) {
    expect((await post("reset-password", body)).status).toBe(400);
  }
});
