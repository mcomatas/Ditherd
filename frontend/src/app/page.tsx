import { Landing } from "@/components/landing";
import { RecentActivity } from "@/components/recentactivity";
import { getCurrentUser } from "@/lib/session";
import Link from "next/link";

export default async function Home() {
  const user = await getCurrentUser();

  return (
    <div className="max-w-6xl mx-auto px-4 pb-20">
      <div className="max-w-3xl py-16 sm:py-24">
        {user !== null ? (
          <h1 className="font-heading text-4xl sm:text-3xl font-medium leading-tight text-text-primary/80">Welcome back,{" "}
            <Link href={`/users/${user.username}`} className="text-text-primary hover:underline">{user.username}.</Link>
            {" "}Here&apos;s what&apos;s happening...
          </h1>
        ) : (
          <>
            <h1 className="font-heading text-4xl sm:text-5xl font-medium leading-tight text-text-primary/80">Track the games you play, rate them, and see what others think.</h1>
            <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-3 text-text-secondary">
              <Link href="/register" className="rounded-xl bg-button px-5 py-2.5 font-semibold text-on-button transition-colors hover:bg-button-hover">
                Create an account
              </Link>
              <p>
                or <Link href="/login" className="font-semibold text-text-primary hover:underline">log in</Link> if you already have one
              </p>
            </div>
          </>
        )}
      </div>

      {user ? <RecentActivity /> : <Landing />}
    </div>
  );
}
