import { ReviewsResponse, User, Game } from "@/lib/types";
import { ReviewForm } from "@/components/reviewform"
import { AddRemoveGameButton } from "@/components/addremovegamebutton";

export const ReviewsDetail = ({ reviews, user, game }: { reviews: ReviewsResponse, user: User | null, game: Game }) => {
  const { avg_rating, rating_count } = reviews.stats;
  return (
    <div className="flex flex-col gap-y-3 rounded-card border border-line bg-surface p-5">
      <div className="mb-2 flex items-end justify-between">
        <p className={`font-heading font-semibold tracking-tight ${avg_rating ? "text-4xl" : "text-lg"}`}>
          {avg_rating ? Number(avg_rating).toFixed(1) : "No ratings yet"}
        </p>
        <p className="text-sm text-text-secondary">
          {rating_count} rating{Number(rating_count) !== 1 ? "s" : ""}
        </p>
      </div>
      <ReviewForm user={user} userReview={reviews.user_review} game={game} />
      <AddRemoveGameButton game={game} userReview={reviews.user_review} />
    </div>
  )
}
