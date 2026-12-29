import Link from "next/link";
import Image from "next/image";
import { Game } from "@/lib/types";
import { getCoverUrl } from "@/lib/covers";

export const GameCard = ({ game, rating }: { game: Game; rating?: string | null }) => {
  return (
    <Link
      href={`/games/${game.slug}`}
      className="group relative block"
    >
      {rating &&
        <span className="absolute z-10 -top-2 -right-2 rounded-badge bg-rating px-2.5 py-1 text-sm font-semibold text-on-rating ring-4 ring-background-start">
          {Number(rating)}
        </span>
      }
      <Image
        className="w-full aspect-3/4 rounded-card object-cover transition duration-300 motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:-rotate-1 motion-safe:group-hover:scale-105"
        src={getCoverUrl(game.cover_url).replace("t_cover_big", "t_cover_big_2x")}
        alt={game.title}
        height={320}
        width={240}
        quality={100}
      />
    </Link>
  );
};
