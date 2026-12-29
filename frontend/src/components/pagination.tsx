'use client';

import { useRouter, useSearchParams, usePathname } from "next/navigation";

export const Pagination = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const limit = Math.max(Number(searchParams.get('limit')), 32);

  function handleClick() {
    const params = new URLSearchParams(searchParams);
    params.set('limit', String(limit + 32));
    router.push(`${pathname}?${params.toString()}`, { scroll: false })
  }

  return (
    <div>
      <button
        className="rounded-control border border-line hover:border-text-primary/40 px-6 py-2 text-sm font-semibold transition-colors cursor-pointer"
        onClick={handleClick}
      >
        Load More
      </button>
    </div>
  )
}
