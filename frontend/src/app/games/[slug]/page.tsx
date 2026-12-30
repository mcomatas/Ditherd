import { apiFetch } from "@/lib/games";
import { GameDetail } from "@/components/gamedetail";
import { DetailedGame } from "@/lib/types";
import { ReviewsDetail } from "@/components/reviewsdetails";
import { ReviewList } from "@/components/reviewslist";
import { getCurrentUser } from "@/lib/session";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";

type GamePageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ reviewLimit: string }>;
}

async function getGame(slug: string): Promise<DetailedGame> {
  const path = `games/slug/${slug}`;
  let game;
  try {
    game = await apiFetch(path);
  } catch (err) {
    if (err instanceof Error && err.message === "404") notFound();
    throw err;
  }
  return game;
}

export async function generateMetadata({ params }: GamePageProps): Promise<Metadata> {
  const { slug } = await params;
  const game = await getGame(slug);
  return {
    title: game.title,
    description: game.description?.slice(0, 160),
  };
}

export default async function GamePage({ params, searchParams }: GamePageProps) {
  const { slug } = await params;
  const { reviewLimit } = await searchParams;
  const limit = Number(reviewLimit) || 10; // We'll make 10 default page size
  const game = await getGame(slug);
  const user = await getCurrentUser();
  const reviewPath = `games/${game.igdb_id}/reviews?limit=${limit}${user ? `&userId=${user.id}` : ""}`;
  const reviews = await apiFetch(reviewPath);

  return (
    <>
      <div className="flex flex-col mb-20">
        <GameDetail game={game}>
          <ReviewsDetail reviews={reviews} user={user} game={game} />
        </GameDetail>
        <ReviewList reviews={reviews.reviews} />
        {reviews.reviews.length < Number(reviews.stats.review_count) && (
          <Link
            className="block w-fit my-6 mx-auto rounded-control border border-line hover:border-text-primary/40 px-6 py-2 text-sm font-semibold transition-colors cursor-pointer"
            href={`/games/${slug}?reviewLimit=${limit + 10}`}
            scroll={false}
          >
            Load More
          </Link>
        )}
      </div>
    </>
  );
}
