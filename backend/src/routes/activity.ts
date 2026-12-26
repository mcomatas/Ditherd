import { db } from '../db.ts';

export const activityRoutes = {
  // Latest game logs from everyone, for the home page. Includes played-only games
  "/activity": {
    GET: async (req: Bun.BunRequest) => {
      try {
        const logs = await db`
            SELECT
              gl.id,
              gl.user_id,
              gl.igdb_id,
              gl.rating,
              gl.review_text,
              gl.created_at,
              gl.updated_at,
              g.title,
              g.slug,
              g.cover_url,
              u.username
            FROM game_logs AS gl JOIN games AS g ON gl.igdb_id = g.igdb_id JOIN users AS u ON gl.user_id = u.id
            ORDER BY gl.updated_at DESC
            LIMIT 20`

        return Response.json(logs, { status: 200 });
      } catch (err) {
        console.error(err);
        return Response.json({ error: "Internal server error" }, { status: 500 });
      }
    }
  }
}
