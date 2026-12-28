import { cookies } from "next/headers";
import { cache } from "react";
import { User } from '@/lib/types';

export const getCurrentUser = cache(async (): Promise<User | null> => {
  const cookieStore = await cookies();
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/me`, {
      headers: { "Cookie": cookieStore.toString() },
      cache: "no-store",
    });
    if (!res.ok) return null; // 401, not logged in
    return await res.json();
  } catch (err) {
    console.error(err);
    return null;
  }
});
