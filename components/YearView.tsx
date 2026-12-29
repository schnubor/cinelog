'use client';

import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import Link from 'next/link';
import { posterUrl } from '@/lib/tmdb-image';
import { entryDate } from '@/lib/year';
import type { LogEntry } from '@/types';
import styles from './YearView.module.css';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const monthIndex = (entry: LogEntry) => Number(entryDate(entry).slice(5, 7)) - 1;

const dayAndMonth = (entry: LogEntry) =>
  `${Number(entryDate(entry).slice(8, 10))} ${MONTHS[monthIndex(entry)]}`;

const score = (value: number | null) => (value == null ? '–' : value.toFixed(1));

interface YearViewProps {
  year: string;
  /** Films of this year, newest first */
  entries: LogEntry[];
  selected: LogEntry | null;
  isOwner: boolean;
  onSelect: (entry: LogEntry) => void;
  onRemove: (id: string) => void;
}

export function YearView({ year, entries, selected, isOwner, onSelect, onRemove }: YearViewProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const selectedMonth = selected ? monthIndex(selected) : -1;

  const months = MONTHS.map((name, i) => ({
    name,
    // Oldest first, so stacks grow upwards through the month
    films: entries.filter((e) => monthIndex(e) === i).reverse(),
  }));
  const tallest = Math.max(1, ...months.map((m) => m.films.length));

  // On phones the months scroll sideways: start with the selected month at the
  // right edge. Not on every selection, so tapping posters doesn't move them.
  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const column = scroller.querySelector<HTMLElement>('[data-selected]');
    scroller.scrollLeft = column
      ? column.offsetLeft + column.offsetWidth + 16 - scroller.clientWidth
      : 0;
  }, [year]);

  const comment = selected?.comment || selected?.commentPartner;

  return (
    <>
      <section className={styles.film} aria-live="polite">
        {selected ? (
          <>
            <p className={styles.date}>{dayAndMonth(selected)}</p>
            <div className={styles.row}>
              <div>
                <h2 className={styles.title}>
                  <Link href={`/movie/${selected.id}`}>{selected.movie.title}</Link>
                </h2>
                {comment && <p className={styles.comment}>{comment}</p>}
                <div className={styles.actions}>
                  <Link href={`/movie/${selected.id}`}>View details</Link>
                  {isOwner && (
                    <button
                      onClick={() => {
                        if (window.confirm(`Remove “${selected.movie.title}” from the log?`)) {
                          onRemove(selected.id);
                        }
                      }}
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
              <dl className={styles.scores}>
                <div>
                  <dt>Him</dt>
                  <dd>{score(selected.rating)}</dd>
                </div>
                <div>
                  <dt>Her</dt>
                  <dd>{score(selected.ratingPartner)}</dd>
                </div>
              </dl>
            </div>
          </>
        ) : (
          <>
            <h2 className={styles.title}>No films yet</h2>
            <p className={styles.comment}>The first one of {year} will show up here.</p>
          </>
        )}
      </section>

      <div className={styles.scroller} ref={scrollerRef}>
        <div className={styles.year} style={{ '--tallest': tallest } as CSSProperties}>
          {months.map(({ name, films }, i) => (
            <div
              key={name}
              className={styles.month}
              data-selected={i === selectedMonth || undefined}
              data-empty={films.length === 0 || undefined}
            >
              <span className={styles.label}>
                {name.slice(0, 3)}
                {films.length > 0 && <b>{films.length}</b>}
              </span>
              {films.map((entry) => (
                <button
                  key={entry.id}
                  className={styles.poster}
                  aria-pressed={entry.id === selected?.id}
                  aria-label={`${entry.movie.title}, ${dayAndMonth(entry)}`}
                  title={entry.movie.title}
                  onClick={() => onSelect(entry)}
                >
                  <img src={posterUrl(entry.movie.poster_path!, 'w185')} alt="" />
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
