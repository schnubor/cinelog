'use client';

import { posterUrl } from '@/lib/tmdb-image';
import type { LogEntry } from '@/types';
import styles from './PosterButton.module.css';

interface PosterButtonProps {
  entry: LogEntry;
  /** Read out after the title, e.g. the date or score */
  detail: string;
  selected: boolean;
  onSelect: (entry: LogEntry) => void;
}

export function PosterButton({ entry, detail, selected, onSelect }: PosterButtonProps) {
  return (
    <button
      className={styles.poster}
      data-film={entry.id}
      aria-pressed={selected}
      aria-label={`${entry.movie.title}, ${detail}`}
      title={entry.movie.title}
      onClick={() => onSelect(entry)}
    >
      <img src={posterUrl(entry.movie.poster_path!, 'w185')} alt="" decoding="sync" />
    </button>
  );
}
