const MISSING_COVER = "/no-cover.svg";

export function getCoverUrl(coverUrl: string | null): string {
  return coverUrl ?? MISSING_COVER;
}
