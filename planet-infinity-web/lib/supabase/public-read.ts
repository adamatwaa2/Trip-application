import "server-only";

/** Bound public reads so an unavailable database cannot stall page rendering. */
export function publicReadSignal() {
  return AbortSignal.timeout(3_000);
}
