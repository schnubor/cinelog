import type { LogEntry } from '@/types';

/** Day a film counts towards (YYYY-MM-DD): when it was watched, or logged if no date was set. */
export function entryDate(entry: LogEntry): string {
  return (entry.watchedAt ?? entry.loggedAt).slice(0, 10);
}

export function entryYear(entry: LogEntry): string {
  return entryDate(entry).slice(0, 4);
}

/** Main page URL with this film selected. */
export function entryHref(entry: LogEntry): string {
  return `/?year=${entryYear(entry)}&film=${entry.id}`;
}
