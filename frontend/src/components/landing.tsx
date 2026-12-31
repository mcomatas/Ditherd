import { apiFetch } from "@/lib/games";
import { GameCard } from "@/components/gamecard";
import { Game } from "@/lib/types";
import { IoChatbubble, IoGameController, IoStar } from "react-icons/io5";

const FEATURES = [
  {
    icon: <IoGameController className="text-accent" />,
    text: "Log every game you've played, from new releases to old favorites",
  },
  {
    icon: <IoStar className="text-amber-300" />,
    text: "Rate each one out of 10, down to the decimal",
  },
  {
    icon: <IoChatbubble className="text-sky-300" />,
    text: "Share your thoughts in a review, and read what others think",
  },
];

// Hand-picked games for the home page
const FEATURED_SLUGS = [
  "elden-ring",
  "the-legend-of-zelda-ocarina-of-time--1",
  "grand-theft-auto-vi",
  "resident-evil-requiem",
  "alan-wake-ii",
  "super-mario-64"
]

async function getFeaturedGames(): Promise<Game[]> {
  const results = await Promise.allSettled(
    FEATURED_SLUGS.map((slug) =>
      apiFetch(`games/slug/${slug}`, { next: { revalidate: 60 * 60 * 24 } })
    )
  );
  return results.flatMap((result) => (result.status === "fulfilled" ? [result.value] : []));
}

// What logged-out visitors see on the home page
export const Landing = async () => {
  const games = await getFeaturedGames();

  return (
    <>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-5">
        {games.map((game) => (
          <div key={game.igdb_id} className="lg:nth-6:hidden">
            <GameCard game={game} />
          </div>
        ))}
      </div>

      <ul className="mt-12 grid gap-4 sm:gap-6 lg:grid-cols-3">
        {FEATURES.map(({ icon, text }) => (
          <li key={text} className="flex items-center gap-x-5 rounded-card bg-surface p-6">
            <span className="shrink-0 text-4xl">{icon}</span>
            <p className="leading-relaxed text-text-primary/80">{text}</p>
          </li>
        ))}
      </ul>
    </>
  );
};
