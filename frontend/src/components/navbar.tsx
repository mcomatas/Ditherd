'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { User } from '@/lib/types';
import { SITE_NAME } from "@/lib/site"

const NavbarLink = ({ href, children }: { href: string, children: React.ReactNode }) => {
  return (
    <Link
      className={`text-sm text-text-primary/70 hover:text-text-primary hover:bg-text-primary/8 transition rounded-control px-3 py-2`}
      href={href}
    >
      {children}
    </Link>
  );
};

const UserMenu = ({ user }: { user: User }) => {
  const router = useRouter();

  return (
    <div className="flex flex-row items-center gap-x-2">
      <NavbarLink href={`/users/${user.username}`}>
        {user.username}
      </NavbarLink>
      <button
        className="text-sm border border-line text-text-primary/80 hover:text-text-primary hover:border-text-primary/40 transition rounded-control px-3 py-1.5 cursor-pointer"
        onClick={async () => {
          try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/logout`, {
              method: 'POST',
              credentials: 'include',
            });
            if (res.ok) router.refresh();
          } catch (err) {
            console.error(err);
          }
        }}
      >
        Logout
      </button>
    </div>
  )
}

function SearchForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = searchParams.get('query') ?? '';

  function handleSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const value = new FormData(e.currentTarget).get('query')?.toString().trim() ?? '';
    router.push(value ? `/games?query=${encodeURIComponent(value)}` : '/games');
  }

  return (
    <form onSubmit={handleSearch} className="flex-1 sm:flex-none">
      <input
        key={query}
        defaultValue={query}
        type="text"
        name="query"
        placeholder="Search games..."
        className="w-full sm:w-52 rounded-control border border-line bg-surface/60 px-3 py-1.5 text-sm placeholder:text-text-primary/50 focus:outline-none focus:ring-2 focus:ring-accent/50"
      />
    </form>
  );
}

export const NavBar = ({ user }: { user: User | null }) => {
  return (
    <div className="w-full bg-navbar-glass sticky top-0 z-50">
      <div className="flex flex-wrap justify-between items-center gap-x-2 gap-y-2 max-w-6xl mx-auto px-4 py-3">
        <Link href="/" className="py-2">
          <Image src="/wordmark.svg" alt={SITE_NAME} width={5722} height={688} loading="eager" className="h-5 w-auto" />
        </Link>

        {/* On phones this drops to its own row below the name and account links */}
        <div className="order-last -ml-3 flex w-[calc(100%+0.75rem)] items-center gap-x-2 sm:order-none sm:ml-auto sm:w-auto">
          <NavbarLink href="/games">
            Games
          </NavbarLink>

          <Suspense>
            <SearchForm />
          </Suspense>
        </div>

        {user ? <UserMenu user={user} /> : <NavbarLink href="/login">Login</NavbarLink>}
      </div>
    </div>
  )
}
