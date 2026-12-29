import type { LogEntry } from '@/types';

type Dated = Pick<LogEntry, 'watchedAt' | 'loggedAt'>;

export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/** Day a film counts towards (YYYY-MM-DD): when it was watched, or logged if no date was set. */
export function entryDate(entry: Dated): string {
  return (entry.watchedAt ?? entry.loggedAt).slice(0, 10);
}

export function entryYear(entry: Dated): string {
  return entryDate(entry).slice(0, 4);
}

/** 0 for January */
export function entryMonth(entry: Dated): number {
  return Number(entryDate(entry).slice(5, 7)) - 1;
}

/** e.g. "28 December" */
export function dayAndMonth(entry: Dated): string {
  return `${Number(entryDate(entry).slice(8, 10))} ${MONTHS[entryMonth(entry)]}`;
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
