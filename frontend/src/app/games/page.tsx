import { apiFetch } from "@/lib/games";
import { GameCard } from "@/components/gamecard";
import { Game } from "@/lib/types";
import { Pagination } from "@/components/pagination";

type GamesPageProps = {
  searchParams: Promise<{ query?: string, limit?: string }>;
};

export default async function GamesPage({ searchParams }: GamesPageProps) {
  const { query, limit = '32' } = await searchParams;
  const params = new URLSearchParams();
  if (query) params.set('query', query);
  if (limit) params.set('limit', limit);
  const path = `games/search?${params.toString()}`;
  const { games, count }: { games: Game[], count: number } = await apiFetch(path);

  return (
    <div className="flex flex-col items-center gap-10 max-w-6xl mx-auto px-4 py-10">
      <div className="grid w-full grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
        {games.length === 0 ? (
          <p className="col-span-full text-text-primary/60">
            {query ? `No games found for "${query}".` : "No games to show."}
          </p>
        ) : (
          games.map((game) => <GameCard key={game.igdb_id} game={game} />)
        )}
      </div>
      {Number(limit) < count ? <Pagination /> : <></>}
    </div>
  );
}
