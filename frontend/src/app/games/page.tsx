import { apiFetch } from "@/lib/games";
import { GameCard } from "@/components/gamecard";
import { Game } from "@/lib/types";
import { Pagination } from "@/components/pagination";
import type { Metadata } from "next";

type GamesPageProps = {
  searchParams: Promise<{ query?: string, limit?: string }>;
};

export async function generateMetadata({ searchParams }: GamesPageProps): Promise<Metadata> {
  const { query } = await searchParams;
  return { title: query ? `Search results for "${query}"` : "Games"}
}

export default async function GamesPage({ searchParams }: GamesPageProps) {
  const { query, limit = '32' } = await searchParams;
  const params = new URLSearchParams();
  if (query) params.set('query', query);
  if (limit) params.set('limit', limit);
  const path = `games/search?${params.toString()}`;
  const { games, count }: { games: Game[], count: number } = await apiFetch(path);

  return (
    <div className="flex flex-col items-center gap-10 max-w-6xl mx-auto px-4 py-10">
      {query ? (
        <div className="w-full">
          <h1 className="font-heading text-4xl font-medium wrap-break-word">Results for &quot;{query}&quot;</h1>
          <p className="text-text-muted">{count} result{count === 1 ? "" : "s"} found</p>
        </div>
      ): (
        <div className="w-full">
          <h1 className="font-heading text-4xl font-medium">Games</h1>
          <p className="text-text-muted">Find something you&apos;ve played, or what to play next</p>
        </div>
      )}
      <div className="grid w-full grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
        {games.length === 0 ? (
          <p className="col-span-full text-text-primary/60">
            {query ? `Check the spelling or try a shorter search` : "No games to show."}
          </p>
        ) : (
          games.map((game) => <GameCard key={game.igdb_id} game={game} />)
        )}
      </div>
      {Number(limit) < count ? <Pagination /> : <></>}
    </div>
  );
}
