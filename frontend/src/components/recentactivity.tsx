import { apiFetch } from "@/lib/games";
import { GameCard } from "@/components/gamecard";
import { GameLog } from "@/lib/types";
import { IoChatbubble, IoStar } from "react-icons/io5";
import Link from "next/link";

type GameLogPlus = GameLog & {
  username: string
}

export const RecentActivity = async () => {
  const logs: GameLogPlus[] = await apiFetch("activity");

  return (
    <>
      <h2 className="mb-5 font-heading text-2xl font-medium">Recent activity</h2>

      {logs.length === 0 ? (
        <p className="border-t border-line py-6 text-text-primary/60">No activity yet.</p>
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-5">
          {logs.slice(0, 6).map((log) => (
            <div key={log.id} className="flex min-w-0 flex-col gap-y-1 lg:nth-6:hidden">
              <GameCard game={log} />
              <Link href={`/games/${log.slug}`} className="mt-2 font-semibold truncate hover:underline">
                {log.title}
              </Link>
              <p className="text-sm text-text-secondary">
                from{" "}
                <Link href={`/users/${log.username}`} className="font-semibold text-text-primary hover:underline">
                  {log.username}
                </Link>
              </p>
              {(log.rating || log.review_text) && (
                <div className="mt-2 flex items-center gap-x-3 text-sm font-medium">
                  {log.rating && (
                    <span className="flex items-center gap-x-1 text-amber-300">
                      <IoStar /> {Number(log.rating)}
                    </span>
                  )}
                  {log.review_text && <IoChatbubble className="text-sky-300" aria-label="Has a review" />}
                </div>
              )}
              {log.review_text && (
                <p className="text-sm text-text-primary/80 line-clamp-3 wrap-break-word">{log.review_text}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </>
  );
};
