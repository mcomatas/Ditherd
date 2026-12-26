import { apiFetch } from "@/lib/games";
import { GameCard } from "@/components/gamecard";
import { GameLog } from "@/lib/types";
import { getCurrentUser } from "@/lib/session";
import Link from "next/link";

type GameLogPlus = GameLog & {
  username: string
}

export default async function Home() {
  const path = "activity";
  const logs: GameLogPlus[] = await apiFetch(path);
  const user = await getCurrentUser();

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {user !== null ? (
        <div className="flex flex-row items-center mb-20">
          <h1 className="text-3xl text-text-primary/60">Welcome back, {" "}
            <Link href={`/users/${user.username}`} className="font-semibold text-text-primary hover:underline">{user.username}.</Link>
            {" "}Here&apos;s what&apos;s happening...</h1>
        </div>
      ) : (
        <div className="flex flex-row items-center mb-20">
          <h1 className="text-3xl text-text-primary/60">Track the games you play, rate them, and see what others think.{" "}
            <Link href={`/login`} className="font-semibold text-text-primary hover:underline">Log in (or sign up!)</Link>
          </h1>
        </div>
      )}


      <h2 className="text-2xl font-bold mb-4">Recent activity</h2>

      {logs.length === 0 ? (
        <p className="border-t border-text-muted py-6 text-text-primary/60">No activity yet.</p>
      ) : (
        <div className="flex flex-row gap-x-6 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-text-muted scrollbar-track-transparent">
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
