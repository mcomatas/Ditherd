export const RESET_MAX_AGE_MS = 60 * 60 * 1000; // 1 hour

export function createResetToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return Buffer.from(bytes).toString("base64url"); // safe to put in a link
}

export function hashResetToken(token: string): string {
  return new Bun.CryptoHasher("sha256").update(token).digest("hex");
}
