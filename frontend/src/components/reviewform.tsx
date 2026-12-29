"use client";

import Link from "next/link"
import { useState, useEffect } from "react";
import { IoClose } from "react-icons/io5";
import { User, Review, Game } from "@/lib/types"
import { useRouter } from "next/navigation";

const Form = ({ onClose, userReview, game }: { onClose: () => void, userReview: Review | null, game: Game }) => {
  const [rating, setRating] = useState(userReview?.rating ? String(Number(userReview.rating)) : "");
  const [reviewText, setReviewText] = useState(userReview?.review_text);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      if (rating && (Number(rating) < 1  || Number(rating) > 10)) {
        setError("Rating must be 1-10");
        return;
      }

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/game-logs`, {
        method: "POST",
        credentials: "include",
        headers: {
          "content-type": "application/json"
        },
        body: JSON.stringify({
          igdb_id: game.igdb_id,
          rating: rating === "" ? null : Number(rating),
          review_text: reviewText || null,
        })
      });

      if (res.ok) {
        router.refresh();
        onClose();
      } else if (res.status === 401) {
        setError("Session expired. Please log in again.");
      } else {
        setError("Something went wrong. Please try again later.");
      }

    } catch (err) {
      console.log(err);
      setError("Couldn't reach the server. Please try again later.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Rate ${game.title}`}
        className="w-full max-w-xl rounded-card border border-line bg-surface p-6 shadow-elevated"
      >
        <div className="mb-6 flex items-start justify-between gap-x-4">
          <h2 className="font-heading text-2xl font-medium text-balance">{game.title}</h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="text-2xl text-text-secondary hover:text-text-primary cursor-pointer transition-colors"
          >
            <IoClose />
          </button>
        </div>

        <form className="flex flex-col gap-y-5" onSubmit={handleSubmit}>
          <div>
            <div className="flex items-center justify-between text-sm">
              <label htmlFor="score" className="text-text-secondary">Your score</label>
              {rating !== "" && (
                <button
                  type="button"
                  onClick={() => setRating("")}
                  className="text-text-secondary hover:text-text-primary hover:underline cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
            {/* The number and the slider share one value, so you can type or drag */}
            <div className="mt-2 flex items-center gap-x-4">
              <input
                id="score"
                className="w-24 rounded-xl bg-transparent text-center font-heading text-5xl font-semibold tracking-tight placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent/50 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
                name="score"
                placeholder="-"
                type="number"
                step="0.1"
                max="10"
                min="1"
                value={rating}
                onChange={(e) => setRating(e.target.value)}
              />
              <input
                type="range"
                aria-label="Score slider"
                min="1"
                max="10"
                step="0.1"
                value={rating || "1"}
                onChange={(e) => setRating(e.target.value)}
                className={`flex-1 cursor-pointer accent-accent scheme-dark ${rating === "" ? "opacity-50" : ""}`}
              />
            </div>
          </div>

          <textarea
            className="h-56 w-full resize-none rounded-card border border-line bg-background-start px-4 py-3 text-sm leading-relaxed placeholder:text-text-primary/50 focus:outline-none focus:ring-2 focus:ring-accent/50"
            placeholder="What did you think? (optional)"
            aria-label="Your review"
            name="review"
            value={reviewText ?? ""}
            maxLength={5000}
            onChange={(e) => setReviewText(e.target.value)}
          />

          {error && <p className="text-sm text-red-400">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="ml-auto rounded-control bg-button px-8 py-2 font-semibold text-on-button transition-colors hover:bg-button-hover cursor-pointer disabled:opacity-50"
          >
            {submitting ? "Saving..." : "Save"}
          </button>
        </form>
      </div>
    </div>
  )
}

export const ReviewForm = ({ user, userReview, game }: { user: User | null, userReview: Review | null, game: Game }) => {
  const [isOpen, setIsOpen] = useState(false);

  const openModal = () => setIsOpen(true);
  const closeModal = () => setIsOpen(false);

  useEffect(() => {
    if (isOpen) {
      document.body.classList.add("overflow-hidden");
    } else {
      document.body.classList.remove("overflow-hidden");
    }
    return () => document.body.classList.remove("overflow-hidden");
  }, [isOpen]);

  return (
    <div className="w-full">
      {user ?
        <>
          <button
            onClick={openModal}
            className="w-full px-4 py-2 rounded-control bg-button hover:bg-button-hover text-on-button font-semibold transition-colors cursor-pointer"
          >
            Rate Game
          </button>
          {isOpen && (
            <Form onClose={closeModal} userReview={userReview} game={game} />
          )}
        </>
        :
        <Link
          className="block w-full px-4 py-2 text-center text-balance text-sm rounded-control bg-button hover:bg-button-hover text-on-button font-semibold transition-colors cursor-pointer"
          href="/login"
        >
          Sign in to log, rate, or review
        </Link>
      }
    </div>
  )
}
