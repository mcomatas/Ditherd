import { apiFetch } from "@/lib/games";
import { GameCard } from "@/components/gamecard";
import { GameLog } from "@/lib/types";
import { getCurrentUser } from "@/lib/session";
import { IoChatbubble, IoStar } from "react-icons/io5";
import Link from "next/link";

type GameLogPlus = GameLog & {
  username: string
}

export default async function Home() {
  const path = "activity";
  const logs: GameLogPlus[] = await apiFetch(path);
  const user = await getCurrentUser();

  return (
    <div className="max-w-6xl mx-auto px-4 pb-20">
      <div className="mx-auto flex max-w-3xl flex-col items-center py-16 text-center sm:py-24">
        {user !== null ? (
          <h1 className="font-heading text-4xl sm:text-5xl font-medium leading-tight text-text-primary/80">Welcome back,{" "}
            <Link href={`/users/${user.username}`} className="text-text-primary hover:underline">{user.username}.</Link>
            {" "}Here&apos;s what&apos;s happening...
          </h1>
        ) : (
          <>
            <h1 className="font-heading text-4xl sm:text-5xl font-medium leading-tight text-text-primary/80">Track the games you play, rate them, and see what others think.</h1>
            <Link href="/login" className="mt-8 inline-block rounded-control bg-button px-5 py-2 text-sm font-semibold text-on-button transition-colors hover:bg-button-hover">
              Log in (or sign up!)
            </Link>
          </>
        )}
      </div>

      <h2 className="mb-5 font-heading text-2xl font-medium">Recent activity</h2>

      {logs.length === 0 ? (
        <p className="border-t border-line py-6 text-text-primary/60">No activity yet.</p>
      ) : (
        <div className="flex flex-row gap-x-6 overflow-x-auto pt-3 pb-4 [scrollbar-width:thin] [scrollbar-color:var(--color-line)_transparent] -mx-2 px-2">
          {logs.map((log) => (
            <div key={log.id} className="flex flex-col gap-y-1 w-45 shrink-0">
              <GameCard game={log} />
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
              <Link href={`/games/${log.slug}`} className="mt-2 font-semibold truncate hover:underline">
                {log.title}
              </Link>
              <p className="text-sm text-text-secondary">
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
