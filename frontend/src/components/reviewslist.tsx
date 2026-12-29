import { Review } from "@/lib/types";
import Link from "next/link";

export const ReviewList = ({ reviews }: { reviews: Review[] }) => {
  const reviewMap = reviews.map((review) => (
    <div
      key={review.id}
      className="flex flex-col gap-y-2 border-t border-line py-5"
    >
      <div className="flex flex-row items-center gap-x-2 text-sm text-text-muted">
        <span>from</span>
        <Link href={`/users/${review.username}`}>
          <p className="font-semibold text-text-primary hover:underline">{review.username}</p>
        </Link>
        {review.rating && <span className="ml-auto rounded-badge bg-rating px-2 py-0.5 font-semibold text-on-rating">{Number(review.rating)}</span>}
      </div>
      {review.review_text && <p className="max-w-3xl leading-relaxed wrap-break-word text-text-primary/80">{review.review_text}</p>}
    </div>
  ))

  return (
    <div className="w-full max-w-6xl mx-auto px-4 mt-14">
      <h2 className="font-heading text-xl font-semibold mb-4">Reviews</h2>
      {reviews.length === 0 ?
        <>
          <p className="border-t border-line py-5 text-text-secondary">No reviews yet...</p>
        </>
        :
        reviewMap
      }
    </div>
  )
}
