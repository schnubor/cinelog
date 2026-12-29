'use client';

import { useEffect, useState } from 'react';
import { backdropUrl } from '@/lib/tmdb-image';
import type { Movie } from '@/types';
import styles from './Backdrop.module.css';

/** Film still behind the top of the page. Crossfades once the next image has loaded. */
export function Backdrop({ movie }: { movie: Movie | null }) {
  const path = movie?.backdrop_path ?? movie?.poster_path ?? null;
  const [layers, setLayers] = useState<string[]>(path ? [path] : []);

  useEffect(() => {
    if (!path) return;
    let stale = false;
    const img = new Image();
    img.onload = () => {
      if (stale) return;
      setLayers((prev) =>
        prev.at(-1) === path ? prev : [...prev.slice(-1), path],
      );
    };
    img.src = backdropUrl(path);
    return () => {
      stale = true;
    };
  }, [path]);

  return (
    <div className={styles.backdrop} aria-hidden="true">
      {path &&
        layers.map((layer, i) => (
          <img
            key={layer}
            src={backdropUrl(layer)}
            alt=""
            className={i > 0 ? styles.fadeIn : undefined}
          />
        ))}
    </div>
  );
}
