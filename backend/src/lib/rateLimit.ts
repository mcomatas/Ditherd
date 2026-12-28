type Entry = { count: number; resetAt: number };

// Function closure. attempts stays available for limiters and doesn't cause new map to be created on every attempt.
export function createRateLimiter(max: number, windowMs: number) {
  const attempts = new Map<string, Entry>();

  return {
    isAllowed(key: string): boolean {
      const now = Date.now();
      const entry = attempts.get(key);

      // First attempt, or their old window ran out: start new count
      if (!entry || now >= entry.resetAt) {
        attempts.set(key, { count: 1, resetAt: now + windowMs });
        return true;
      }

      entry.count++;
      return entry.count <= max;
    },
    reset() { attempts.clear(); }, // for tests
  };
}

export const loginLimiter = createRateLimiter(10, 15 * 60 * 1000);
export const registerLimiter = createRateLimiter(20, 60 * 60 * 1000);
