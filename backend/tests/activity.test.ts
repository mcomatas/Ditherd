import { test, expect, beforeAll, afterAll, beforeEach } from "bun:test";
import { startTestServer, resetDb, seedGame, seedLog, registerUser } from "./helpers";

let server: ReturnType<typeof startTestServer>;
beforeAll(() => { server = startTestServer(); });
afterAll(() => { server.stop(); });
beforeEach(() => resetDb());

const url = (path: string) => `${server.url}${path}`;

type Activity = {
  igdb_id: number;
  username: string;
  title: string;
  slug: string;
  rating: string | null;
  review_text: string | null;
};

function postLog(cookie: string, body: object) {
  return fetch(url("game-logs"), {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: JSON.stringify(body),
  });
}

async function getActivity() {
  const res = await fetch(url("activity"));
  expect(res.status).toBe(200);
  return await res.json() as Activity[];
}

test("GET /activity is empty when nothing is logged", async () => {
  expect(await getActivity()).toEqual([]);
});

test("GET /activity shows logs from everyone with username and game details", async () => {
  const mike = await registerUser(server.url, "m@test.com", "mike");
  const sam = await registerUser(server.url, "s@test.com", "sam");
  await seedGame(1942, { title: "The Witcher 3", slug: "the-witcher-3" });
  await postLog(mike.cookie, { igdb_id: 1942, rating: 9, review_text: "great" });
  await postLog(sam.cookie, { igdb_id: 1942, rating: 7 });

  const activity = await getActivity();
  expect(activity.map((log) => log.username)).toEqual(["sam", "mike"]);
  expect(activity[1]).toMatchObject({ title: "The Witcher 3", slug: "the-witcher-3", review_text: "great" });
  expect(activity[0]).not.toHaveProperty("email"); // public route
});

test("GET /activity includes played-only games", async () => {
  const { cookie } = await registerUser(server.url, "m@test.com", "mike");
  await seedGame(1942);
  await postLog(cookie, { igdb_id: 1942 });

  const activity = await getActivity();
  expect(activity.length).toBe(1);
  expect(activity[0]).toMatchObject({ igdb_id: 1942, rating: null, review_text: null });
});

test("GET /activity moves an updated log back to the top", async () => {
  const { cookie } = await registerUser(server.url, "m@test.com", "mike");
  await seedGame(1942);
  await seedGame(1020);
  await postLog(cookie, { igdb_id: 1942 });
  await postLog(cookie, { igdb_id: 1020 });
  await postLog(cookie, { igdb_id: 1942, review_text: "finally reviewed it" });

  const activity = await getActivity();
  expect(activity.map((log) => log.igdb_id)).toEqual([1942, 1020]);
});

test("GET /activity returns at most 20 logs", async () => {
  await seedGame(1942);
  for (let i = 0; i < 21; i++) await seedLog(1942, 8);

  expect((await getActivity()).length).toBe(20);
});
