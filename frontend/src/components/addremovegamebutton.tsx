"use client";

import { Game, Review } from "@/lib/types";
import { IoGameController, IoGameControllerOutline } from "react-icons/io5";
import { useState } from "react";
import { useRouter } from "next/navigation";

export const AddRemoveGameButton = ({ game, userReview }: { game: Game, userReview: Review | null }) => {
  const played = !!userReview;
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function toggle() {
    const next = !played;
    setPending(true);
    setError("");
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/game-logs`, {
        method: next ? "POST" : "DELETE",
        credentials: "include",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ igdb_id: game.igdb_id })
      });

      if (res.ok) {
        router.refresh();
      } else if (res.status === 401) {
        setError("Please log in first.");
      } else {
        setError("Something went wrong. Please try again.");
      }
    } catch {
      setError("Couldn't reach the server. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <button
        onClick={toggle}
        disabled={pending}
        aria-pressed={played}
        className={`flex w-full items-center justify-center gap-x-2 rounded-control border px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${played ? "border-accent/50 bg-accent/15 text-accent" : "border-line text-text-primary/80 hover:border-text-primary/40 hover:text-text-primary"}`}
      >
        {played ?
          <IoGameController className="text-xl" />
          :
          <IoGameControllerOutline className="text-xl" />
        }
        {played ? "Played" : "Mark as played"}
      </button>
      {error && <p className="text-center text-sm text-red-400">{error}</p>}
    </>
  )
}
