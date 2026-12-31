import { db } from '../src/db.ts';
import { fetchGameFromIGDB } from '../src/lib/igdb.ts';

// Picks the artwork again for every saved game. Games are only fetched from IGDB once,
// so run this after changing pickArtwork. Add --dry-run to see the changes without saving.
async function refreshArtwork(): Promise<void> {
  const dryRun = Bun.argv.includes("--dry-run");
  const games = await db`SELECT igdb_id, title, artwork_url FROM games ORDER BY title`;
  let changed = 0;
  let failed = 0;

  for (const saved of games) {
    try {
      const game = await fetchGameFromIGDB(saved.igdb_id);
      if (!game) {
        console.log(`${saved.title}: not on IGDB, skipped`);
      } else if (game.artwork_url !== saved.artwork_url) {
        if (!dryRun) {
          await db`
            UPDATE games SET artwork_url = ${game.artwork_url}, updated_at = NOW()
            WHERE igdb_id = ${saved.igdb_id}
          `;
        }
        console.log(`${saved.title}: ${game.artwork_url ?? "no banner"}`);
        changed++;
      }
    } catch (err) {
      console.error(`${saved.title}: failed, left as it was`, err);
      failed++;
    }
    await Bun.sleep(300); // IGDB allows 4 requests a second
  }

  console.log(`\n${games.length} games checked, ${changed} ${dryRun ? "would change" : "changed"}, ${failed} failed`);
}

await refreshArtwork();
await db.end();
