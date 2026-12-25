import { apiFetch } from "@/lib/games";
import { GameCard } from "@/components/gamecard";
import { GameLog } from "@/lib/types";
import Link from "next/link";

type GameLogPlus = GameLog & {
  username: string
}

export default async function Home() {
  const path = "activity";
  const logs: GameLogPlus[] = await apiFetch(path);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-4">Recent activity</h1>

      {logs.length === 0 ? (
        <p className="border-t border-text-muted py-6 text-text-primary/60">No activity yet.</p>
      ) : (
        <div className="flex flex-row gap-x-6 overflow-x-auto pb-4">
          {logs.map((log) => (
            <div key={log.id} className="flex flex-col gap-y-1 w-45 shrink-0">
              <GameCard game={log} rating={log.rating} />
              <Link href={`/games/${log.slug}`} className="mt-2 font-semibold truncate hover:underline">
                {log.title}
              </Link>
              <p className="text-sm text-text-primary/60">
                from{" "}
                <Link href={`/users/${log.username}`} className="font-semibold text-text-primary hover:underline">
                  {log.username}
                </Link>
              </p>
              {log.review_text && (
                <p className="text-sm text-text-primary/80 line-clamp-3 wrap-break-word">{log.review_text}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
