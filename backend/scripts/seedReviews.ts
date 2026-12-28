/**
 * Seeds ~30 reviews for a single game (defaults to Elden Ring) so the
 * reviews list has enough data to build/test pagination against.
 *
 * Because game_logs has UNIQUE (user_id, igdb_id), each review needs its
 * own user, so this also creates 30 throwaway "seed" users.
 *
 * The game must already be cached in the `games` table (add it via the app
 * / POST /games first). Idempotent: safe to re-run.
 *
 *   bun run scripts/seedReviews.ts            # Elden Ring
 *   bun run scripts/seedReviews.ts elden-ring # by slug
 *   bun run scripts/seedReviews.ts 1029       # by igdb_id
 */
import { db } from '../src/db.ts';

const REVIEW_COUNT = 30;

// Pools of review snippets keyed loosely to a rating band, so the text
// roughly matches the score.
const RAVE = [
  "A masterpiece. Every corner of the Lands Between rewards curiosity.",
  "Best game I've played in years. The scale is unreal.",
  "FromSoftware perfected the open world formula here.",
  "Malenia nearly broke me but I'd do it all again. GOTY.",
  "The freedom to tackle bosses in any order is genius.",
  "Torrent alone makes exploration a joy. Incredible.",
  "Endless secrets and a world that respects your time.",
  "Combat feels weighty and fair. Peak Souls design.",
  "The atmosphere is unmatched. I got lost for 100 hours.",
  "Every legacy dungeon is a work of art.",
];

const GOOD = [
  "Fantastic game, though the late-game reused bosses drag a bit.",
  "Loved the exploration, wish the story were easier to follow.",
  "Great combat and world design, performance stutters on PC though.",
  "Really enjoyed it. Difficulty spikes felt uneven at times.",
  "Solid entry. The open world is huge, maybe too huge.",
  "Beautiful and brutal. Some caves feel copy-pasted.",
  "Strong recommend if you like a challenge. Menus are clunky.",
  "Amazing first two-thirds, felt a little bloated by the end.",
];

const MIXED = [
  "Impressive but overwhelming. I bounced off the difficulty.",
  "Gorgeous world, but I never clicked with the combat.",
  "Too much empty space between the good bits for me.",
  "Respect the craft, just not my kind of game.",
  "Fun in bursts but the lack of direction frustrated me.",
];

const POOR = [
  "Couldn't get into it. Died too much and gave up.",
  "Overrated in my opinion. Repetitive after a while.",
  "The obtuse questlines killed my motivation.",
];

// [rating, pool] pairs — weighted toward high scores since Elden Ring is
// beloved, but with a realistic spread for testing sort/average.
function ratingAndText(i: number): { rating: number; text: string } {
  const pick = (arr: string[]): string => arr[i % arr.length]!; // pools are never empty
  if (i % 10 === 9) return { rating: 4.5, text: pick(POOR) };
  if (i % 5 === 4) return { rating: 6.5, text: pick(MIXED) };
  if (i % 3 === 0) return { rating: 8.5, text: pick(GOOD) };
  return { rating: 9.5, text: pick(RAVE) };
}

async function main() {
  const arg = process.argv[2] ?? 'elden-ring';

  // Resolve the target game either by igdb_id or slug/title.
  let game;
  if (/^\d+$/.test(arg)) {
    [game] = await db`SELECT igdb_id, title FROM games WHERE igdb_id = ${Number(arg)}`;
  } else {
    [game] = await db`
      SELECT igdb_id, title FROM games
      WHERE slug = ${arg} OR title ILIKE ${'%' + arg.replace(/-/g, ' ') + '%'}
      ORDER BY (slug = ${arg}) DESC
      LIMIT 1
    `;
  }

  if (!game) {
    console.error(
      `No game found for "${arg}". Cache it first (e.g. add it via the app), then re-run.`
    );
    process.exit(1);
  }

  console.log(`Seeding ${REVIEW_COUNT} reviews for "${game.title}" (igdb_id ${game.igdb_id})…`);

  let inserted = 0;
  for (let i = 0; i < REVIEW_COUNT; i++) {
    const username = `seed_reviewer_${i + 1}`;
    const email = `${username}@nexus.seed`;

    const [user] = await db`
      INSERT INTO users (email, username, email_verified)
      VALUES (${email}, ${username}, TRUE)
      ON CONFLICT (email) DO UPDATE SET email = EXCLUDED.email
      RETURNING id
    `;

    const { rating, text } = ratingAndText(i);
    // Spread created_at over the last ~30 days so DESC ordering is meaningful.
    const daysAgo = REVIEW_COUNT - i;

    const rows = await db`
      INSERT INTO game_logs (user_id, igdb_id, rating, review_text, created_at, updated_at)
      VALUES (
        ${user.id}, ${game.igdb_id}, ${rating}, ${text},
        NOW() - (${daysAgo} || ' days')::interval,
        NOW() - (${daysAgo} || ' days')::interval
      )
      ON CONFLICT (user_id, igdb_id) DO NOTHING
      RETURNING id
    `;
    if (rows.length) inserted++;
  }

  console.log(`Done. Inserted ${inserted} new review(s) (${REVIEW_COUNT - inserted} already existed).`);
  await db.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
