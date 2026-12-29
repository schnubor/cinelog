import type { LogEntry } from '@/types';

/** Day a film counts towards (YYYY-MM-DD): when it was watched, or logged if no date was set. */
export function entryDate(entry: LogEntry): string {
  return (entry.watchedAt ?? entry.loggedAt).slice(0, 10);
}

export function entryYear(entry: LogEntry): string {
  return entryDate(entry).slice(0, 4);
}

export type SortView = 'month' | 'rating';

export function parseView(value: string | null): SortView {
  return value === 'rating' ? 'rating' : 'month';
}

/** Main page URL. Month is the default view, so it stays out of the URL. */
export function homeHref(year: string, view: SortView, filmId?: string): string {
  const params = new URLSearchParams({ year });
  if (view !== 'month') params.set('view', view);
  if (filmId) params.set('film', filmId);
  return `/?${params}`;
}

/** Movie page URL. Carries the view along so "Back" can return to it. */
export function movieHref(id: string, view: SortView): string {
  return view === 'month' ? `/movie/${id}` : `/movie/${id}?view=${view}`;
}
