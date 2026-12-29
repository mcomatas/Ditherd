'use client';

import Image from "next/image";
import { DetailedGame } from "@/lib/types";
import { ImageModal } from "@/components/imagemodal";
import { useState, useRef, useEffect } from "react";
import { getCoverUrl } from "@/lib/covers";

export const GameDetail = ({ game, children }: { game: DetailedGame, children?: React.ReactNode }) => {
  const cover = getCoverUrl(game.cover_url);
  const [expanded, setExpanded] = useState(false);
  const descriptionRef = useRef<HTMLParagraphElement>(null);
  const [isClamped, setIsClamped] = useState(false);

  useEffect(() => {
    const el = descriptionRef.current;
    if (!el || expanded) return;

    const observer = new ResizeObserver(() => {
      setIsClamped(el.scrollHeight > el.clientHeight);
    });
    observer.observe(el);

    return () => observer.disconnect();
  }, [expanded, game.description]);

  return (
    <>
      {game.artwork_url && (
        <div className="mx-auto w-full max-w-7xl">
          <div className="relative h-64 mask-b-from-30% mask-x-from-80% sm:h-110">
            <Image
              src={game.artwork_url}
              alt=""
              fill
              loading="eager"
              className="object-cover object-[center_20%] opacity-60"
              quality={100}
            />
          </div>
        </div>
      )}
      <div className={`relative mx-auto grid w-full max-w-6xl gap-8 px-4 md:grid-cols-[14rem_1fr] lg:grid-cols-[16rem_1fr_16rem] ${game.artwork_url ? "-mt-16 sm:-mt-24" : "pt-12"}`}>
        <div className="w-40 md:w-auto">
          <ImageModal
            thmb={cover.replace("t_cover_big", "t_1080p")}
            full={cover.replace("t_cover_big", "t_1080p")}
          />
        </div>
        <div className="flex flex-col items-start">
          <h1 className="font-heading text-4xl font-medium text-balance sm:text-5xl">{game.title}</h1>
          <p
            className={`mt-6 leading-relaxed text-text-secondary ${expanded ? "line-clamp-none" : "line-clamp-8"}`}
            ref={descriptionRef}
          >
            {game.description}
          </p>
          {isClamped && <button
            onClick={() => setExpanded(!expanded)}
            className="mt-2 text-sm text-text-secondary hover:text-text-primary hover:underline cursor-pointer ml-auto"
          >
            {expanded ? "Read less" : "Read more"}
          </button>}
        </div>
        <div className={`md:col-start-2 lg:col-start-3 ${game.artwork_url ? "lg:mt-24" : ""}`}>
          {children}
        </div>
      </div>
    </>
  )
}
