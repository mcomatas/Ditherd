import { apiFetch } from "@/lib/games";
import { GameCard } from "@/components/gamecard";
import { GameLog, PublicUser } from "@/lib/types";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";

type UserPageProps = {
  params: Promise<{ username: string }>;
}

async function getUser(username: string): Promise<PublicUser> {
  const userPath = `users/username/${username}`;
  let user;
  try {
    user = await apiFetch(userPath);
  } catch (err) {
    if (err instanceof Error && err.message === "404") notFound();
    throw err;
  }
  return user;
}

export async function generateMetadata({ params }: UserPageProps): Promise<Metadata> {
  const { username } = await params;
  const user = await getUser(username);
  return {
    title: `${user.username}'s profile`,
    description: `${user.username}'s collection of games and reviews`
  }
}

export default async function UserPage({ params }: UserPageProps) {
  const { username } = await params;
  const user = await getUser(username);
  const logsPath = `game-logs?user_id=${user.id}`;
  const logs: GameLog[] = await apiFetch(logsPath);

  const reviewCount = logs.filter((log) => log.review_text).length;
  const rated = logs.filter((log) => log.rating !== null);
  const avgRating = rated.length > 0
    ? (rated.reduce((sum, log) => sum + Number(log.rating), 0) / rated.length).toFixed(1)
    : "-";
  const joined = new Date(user.created_at).toLocaleDateString("en-US", { month: "long", year: "numeric" });

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <h1 className="font-heading text-4xl font-medium">{user.username}</h1>
      <p className="mt-1 text-sm text-text-secondary">Joined {joined}</p>

      <div className="flex flex-row flex-wrap gap-x-8 gap-y-2 mt-6 mb-8 text-text-secondary">
        <p><span className="font-semibold text-text-primary">{logs.length}</span> played</p>
        <p><span className="font-semibold text-text-primary">{reviewCount}</span> reviewed</p>
        <p><span className="font-semibold text-text-primary">{avgRating}</span> avg rating</p>
      </div>

      {logs.length === 0 ? (
        <p className="border-t border-line py-6 text-text-secondary">No games logged yet.</p>
      ) : (
        logs.map((log) => (
          <div key={log.igdb_id} className="flex flex-row gap-x-6 py-6 border-t border-line">
            <div className="w-32 shrink-0">
              <GameCard game={log} rating={log.rating} />
            </div>
            <div className="flex flex-col gap-y-2 min-w-0">
              <Link href={`/games/${log.slug}`} className="w-fit text-lg font-semibold hover:underline">
                {log.title}
              </Link>
              {log.review_text && (
                <p className="max-w-3xl leading-relaxed text-text-primary/80 whitespace-pre-line wrap-break-word">{log.review_text}</p>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  )
}
