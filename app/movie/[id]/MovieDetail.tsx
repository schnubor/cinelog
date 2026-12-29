'use client';

import { useState, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { Backdrop } from '@/components/Backdrop';
import { TrailerDialog } from '@/components/TrailerDialog';
import { AddMovieModal } from '@/components/AddMovieModal';
import type { MovieFormData } from '@/components/AddMovieModal';
import { dayAndMonth, entryYear, homeHref, parseView } from '@/lib/year';
import { posterUrl } from '@/lib/tmdb-image';
import type { LogEntry, MovieDetails } from '@/types';
import styles from './MovieDetail.module.css';

interface MovieDetailProps {
  entry: LogEntry;
  isOwner: boolean;
  details: MovieDetails;
}

function formatRuntime(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours && `${hours} h`, rest && `${rest} min`].filter(Boolean).join(' ');
}

const score = (value: number | null) => (value == null ? '–' : value.toFixed(1));

/** Scores and comments. Side by side when both wrote something, otherwise the scores stay together. */
function Opinions({ entry }: { entry: LogEntry }) {
  const him = { label: 'What he said', comment: entry.comment };
  const her = { label: 'What she said', comment: entry.commentPartner };

  if (him.comment && her.comment) {
    return (
      <section className={styles.opinions}>
        {[
          { ...him, rating: entry.rating },
          { ...her, rating: entry.ratingPartner },
        ].map(({ label, comment, rating }) => (
          <figure key={label} className={styles.opinion}>
            <figcaption>
              {label}
              <span className={styles.score}>{score(rating)}</span>
            </figcaption>
            <blockquote>&ldquo;{comment}&rdquo;</blockquote>
          </figure>
        ))}
      </section>
    );
  }

  const only = [him, her].find((person) => person.comment);

  return (
    <section className={styles.together}>
      {only && (
        <figure className={styles.opinion}>
          <figcaption>{only.label}</figcaption>
          <blockquote>&ldquo;{only.comment}&rdquo;</blockquote>
        </figure>
      )}
      <dl className={styles.scores}>
        <div>
          <dt>Him</dt>
          <dd className={styles.score}>{score(entry.rating)}</dd>
        </div>
        <div>
          <dt>Her</dt>
          <dd className={styles.score}>{score(entry.ratingPartner)}</dd>
        </div>
      </dl>
    </section>
  );
}

export function MovieDetail({ entry: initialEntry, isOwner, details }: MovieDetailProps) {
  const router = useRouter();
  const view = parseView(useSearchParams().get('view'));
  const [entry, setEntry] = useState(initialEntry);
  const [editing, setEditing] = useState(false);
  const [trailerOpen, setTrailerOpen] = useState(false);

  const handleEdit = useCallback(
    async (_movie: unknown, data: MovieFormData) => {
      if (!isSupabaseConfigured) return;
      const supabase = createClient();
      const { data: row, error } = await supabase
        .from('log_entries')
        .update({
          rating: data.rating,
          comment: data.comment,
          rating_partner: data.ratingPartner,
          comment_partner: data.commentPartner,
          watched_at: data.watchedAt,
        })
        .eq('id', entry.id)
        .select()
        .single();

      if (error) throw error;

      const r = row as unknown as {
        id: string;
        movie_data: Record<string, unknown>;
        rating: number;
        comment: string;
        rating_partner: number | null;
        comment_partner: string;
        watched_at: string | null;
        logged_at: string;
      };

      setEntry({
        ...entry,
        rating: r.rating,
        comment: r.comment,
        ratingPartner: r.rating_partner,
        commentPartner: r.comment_partner ?? '',
        watchedAt: r.watched_at,
      });
      setEditing(false);
    },
    [entry],
  );

  const { movie } = entry;
  const { trailerKey, cast, directors, genres, runtime } = details;
  const facts = [
    { label: 'Directed by', value: directors.join(', ') },
    { label: 'Genre', value: genres.join(', ') },
    { label: 'Length', value: runtime ? formatRuntime(runtime) : '' },
    { label: 'Released', value: movie.release_date?.slice(0, 4) },
  ].filter((fact) => fact.value);

  return (
    <div className={styles.page}>
      <Backdrop movie={movie} />

      <div className={styles.inner}>
        <div className={styles.topBar}>
          <button
            className={styles.back}
            onClick={() => router.push(homeHref(entryYear(entry), view, entry.id))}
          >
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
              <line x1="14" y1="10" x2="6" y2="10" />
              <polyline points="10,4 4,10 10,16" />
            </svg>
            Back
          </button>
          {isOwner && (
            <button className={styles.editBtn} onClick={() => setEditing(true)}>
              Edit
            </button>
          )}
        </div>

        <header className={styles.hero}>
          <p className={styles.date}>
            {entry.watchedAt ? 'Watched' : 'Logged'} {dayAndMonth(entry)} {entryYear(entry)}
          </p>
          <h1 className={styles.title}>{movie.title}</h1>
          {trailerKey && (
            <button className={styles.playBtn} onClick={() => setTrailerOpen(true)}>
              <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <path d="M3 1.5v13l11-6.5z" />
              </svg>
              Play trailer
            </button>
          )}
        </header>

        <div className={styles.content}>
          <Opinions entry={entry} />

          <section className={styles.about}>
            {movie.overview && (
              <div>
                <h2 className={styles.heading}>Synopsis</h2>
                <p className={styles.synopsis}>{movie.overview}</p>
              </div>
            )}
            <dl className={styles.facts}>
              {facts.map(({ label, value }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </section>

          {cast.length > 0 && (
            <section>
              <h2 className={styles.heading}>Cast</h2>
              <ul className={styles.cast}>
                {cast.map((member) => (
                  <li key={member.id}>
                    {member.profile_path ? (
                      <img
                        src={posterUrl(member.profile_path, 'w185')}
                        alt=""
                        className={styles.portrait}
                        loading="lazy"
                      />
                    ) : (
                      <span className={styles.portrait} aria-hidden="true">
                        {member.name.charAt(0)}
                      </span>
                    )}
                    {member.name}
                    {member.character && (
                      <span className={styles.character}>{member.character}</span>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>

      {trailerOpen && trailerKey && (
        <TrailerDialog
          videoKey={trailerKey}
          title={movie.title}
          onClose={() => setTrailerOpen(false)}
        />
      )}

      {editing && (
        <AddMovieModal
          movie={movie}
          existing={entry}
          onSubmit={handleEdit}
          onCancel={() => setEditing(false)}
        />
      )}
    </div>
  );
}
