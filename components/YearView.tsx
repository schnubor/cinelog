'use client';

import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import Link from 'next/link';
import { animateTilesFrom, measureTiles, type TilePositions } from '@/lib/animate-tiles';
import { averageRating } from '@/lib/rating';
import { MONTHS, dayAndMonth, entryMonth, movieHref, type SortView } from '@/lib/year';
import type { LogEntry } from '@/types';
import { PosterButton } from './PosterButton';
import styles from './YearView.module.css';

const score = (value: number | null) => (value == null ? '–' : value.toFixed(1));

interface YearViewProps {
  year: string;
  view: SortView;
  /** Films of this year in the order of the view: newest or best first */
  entries: LogEntry[];
  selected: LogEntry | null;
  isOwner: boolean;
  onSelect: (entry: LogEntry) => void;
  onViewChange: (view: SortView) => void;
  onRemove: (id: string) => void;
}

export function YearView({
  year,
  view,
  entries,
  selected,
  isOwner,
  onSelect,
  onViewChange,
  onRemove,
}: YearViewProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const tilesBefore = useRef<TilePositions | null>(null);
  const selectedMonth = selected ? entryMonth(selected) : -1;

  const months = MONTHS.map((name, i) => ({
    name,
    // Oldest first, so stacks grow upwards through the month
    films: entries.filter((e) => entryMonth(e) === i).reverse(),
  }));
  const tallest = Math.max(1, ...months.map((m) => m.films.length));

  // On phones the posters scroll sideways: start with the selected film in view,
  // at the right edge. Not on every selection, so tapping posters doesn't move them.
  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const column = scroller.querySelector<HTMLElement>('[data-selected]');
    scroller.scrollLeft = column
      ? column.offsetLeft + column.offsetWidth + 16 - scroller.clientWidth
      : 0;

    // After scrolling, so tiles move to where they really end up
    if (tilesBefore.current) animateTilesFrom(scroller, tilesBefore.current);
    tilesBefore.current = null;
  }, [year, view]);

  const changeView = (next: SortView) => {
    if (next === view) return;
    if (scrollerRef.current) tilesBefore.current = measureTiles(scrollerRef.current);
    onViewChange(next);
  };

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
                  <Link href={movieHref(selected.id, view)}>{selected.movie.title}</Link>
                </h2>
                {comment && <p className={styles.comment}>{comment}</p>}
                <div className={styles.actions}>
                  <Link href={movieHref(selected.id, view)}>View details</Link>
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

      {entries.length > 0 && (
        <div className={styles.views} role="group" aria-label="Sort films">
          <button aria-pressed={view === 'month'} onClick={() => changeView('month')}>
            By month
          </button>
          <button aria-pressed={view === 'rating'} onClick={() => changeView('rating')}>
            By rating
          </button>
        </div>
      )}

      <div className={styles.scroller} ref={scrollerRef}>
        {view === 'rating' && entries.length > 0 ? (
          <ol className={styles.ranking}>
            {entries.map((entry) => {
              const average = averageRating(entry).toFixed(1);
              return (
                <li key={entry.id} data-selected={entry.id === selected?.id || undefined}>
                  <PosterButton
                    entry={entry}
                    detail={`rated ${average}`}
                    selected={entry.id === selected?.id}
                    onSelect={onSelect}
                  />
                  <span className={styles.score} data-caption>{average}</span>
                </li>
              );
            })}
          </ol>
        ) : (
          <div className={styles.year} style={{ '--tallest': tallest } as CSSProperties}>
            {months.map(({ name, films }, i) => (
              <div
                key={name}
                className={styles.month}
                data-selected={i === selectedMonth || undefined}
                data-empty={films.length === 0 || undefined}
              >
                <span className={styles.label} data-caption>
                  {name.slice(0, 3)}
                  {films.length > 0 && <b>{films.length}</b>}
                </span>
                {films.map((entry) => (
                  <div key={entry.id} className={styles.stacked}>
                    <PosterButton
                      entry={entry}
                      detail={dayAndMonth(entry)}
                      selected={entry.id === selected?.id}
                      onSelect={onSelect}
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
