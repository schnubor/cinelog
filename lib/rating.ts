import type { LogEntry } from '@/types';

/** Average of both ratings, or his alone if she didn't rate it. */
export function averageRating(entry: LogEntry): number {
  return entry.ratingPartner == null
    ? entry.rating
    : (entry.rating + entry.ratingPartner) / 2;
}
