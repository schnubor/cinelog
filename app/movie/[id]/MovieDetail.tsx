'use client';

import { useState, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { Backdrop } from '@/components/Backdrop';
import { ParallaxCard } from '@/components/ParallaxCard';
import { AddMovieModal } from '@/components/AddMovieModal';
import type { MovieFormData } from '@/components/AddMovieModal';
import { entryYear, homeHref, parseView } from '@/lib/year';
import { posterUrl } from '@/lib/tmdb-image';
import type { CastMember, LogEntry } from '@/types';
import styles from './MovieDetail.module.css';

interface MovieDetailProps {
  entry: LogEntry;
  isOwner: boolean;
  trailerKey: string | null;
  cast: CastMember[];
}

export function MovieDetail({ entry: initialEntry, isOwner, trailerKey, cast }: MovieDetailProps) {
  const router = useRouter();
  const view = parseView(useSearchParams().get('view'));
  const [entry, setEntry] = useState(initialEntry);
  const [editing, setEditing] = useState(false);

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

  const hasComments = entry.comment || entry.commentPartner;

  return (
    <div className={styles.page}>
      <Backdrop movie={entry.movie} />
      <div className={styles.topBar}>
        <button className={styles.back} onClick={() => router.push(homeHref(entryYear(entry), view, entry.id))}>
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

      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <ParallaxCard
            movie={entry.movie}
            logEntry={entry}
          />
        </div>
      </section>

      {/* Content sections below the hero */}
      <div className={styles.content}>
        {entry.movie.overview && (
          <div className={`${styles.section} ${styles.animDelay1}`}>
            <span className={styles.sectionLabel}>Synopsis</span>
            <p className={styles.descriptionText}>{entry.movie.overview}</p>
          </div>
        )}

        {cast.length > 0 && (
          <div className={`${styles.section} ${styles.animDelay2}`}>
            <span className={styles.sectionLabel}>Cast</span>
            <ul className={styles.castList}>
              {cast.map((member) => (
                <li key={member.id} className={styles.castMember}>
                  {member.profile_path ? (
                    <img
                      src={posterUrl(member.profile_path, 'w185')}
                      alt=""
                      className={styles.castPhoto}
                      loading="lazy"
                    />
                  ) : (
                    <span className={styles.castPhoto} aria-hidden="true">
                      {member.name.charAt(0)}
                    </span>
                  )}
                  <div className={styles.castText}>
                    <span className={styles.castName}>{member.name}</span>
                    {member.character && (
                      <span className={styles.castCharacter}>{member.character}</span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {trailerKey && (
          <div className={`${styles.section} ${styles.animDelay3}`}>
            <span className={styles.sectionLabel}>Trailer</span>
            <div className={styles.trailerEmbed}>
              <iframe
                src={`https://www.youtube.com/embed/${trailerKey}`}
                title="Trailer"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        )}

        {hasComments && (
          <div className={`${styles.comments} ${styles.animDelay4}`}>
            {entry.comment && (
              <div className={styles.commentBlock}>
                <span className={styles.sectionLabel}>What he said</span>
                <p className={styles.commentText}>&ldquo;{entry.comment}&rdquo;</p>
              </div>
            )}
            {entry.commentPartner && (
              <div className={styles.commentBlock}>
                <span className={styles.sectionLabel}>What she said</span>
                <p className={styles.commentText}>&ldquo;{entry.commentPartner}&rdquo;</p>
              </div>
            )}
          </div>
        )}
      </div>

      {editing && (
        <AddMovieModal
          movie={entry.movie}
          existing={entry}
          onSubmit={handleEdit}
          onCancel={() => setEditing(false)}
        />
      )}
    </div>
  );
}
