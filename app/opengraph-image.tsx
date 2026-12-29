import { createClient } from '@/lib/supabase/server';
import { OG_COLORS, OG_CONTENT_TYPE, OG_SIZE, ogImage } from '@/lib/og';
import { posterUrl } from '@/lib/tmdb-image';
import { MONTHS, entryMonth, entryYear } from '@/lib/year';
import type { Movie } from '@/types';

export const dynamic = 'force-dynamic';
export const alt = 'Cinelog — Movie Journal';
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

const STACK_HEIGHT = 400;
const GAP = 6;

interface Film {
  movie: Movie;
  watchedAt: string | null;
  loggedAt: string;
}

/** Films of the latest year that has any, newest first */
async function getLatestYear(): Promise<Film[]> {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from('log_entries')
      .select('movie_data, watched_at, logged_at')
      .order('watched_at', { ascending: false, nullsFirst: false })
      .order('logged_at', { ascending: false });

    const films = (
      (data ?? []) as unknown as {
        movie_data: Movie;
        watched_at: string | null;
        logged_at: string;
      }[]
    ).map((row) => ({
      movie: row.movie_data,
      watchedAt: row.watched_at,
      loggedAt: row.logged_at,
    }));
    const latest = films.map(entryYear).sort().at(-1);
    return films.filter((film) => entryYear(film) === latest);
  } catch {
    return [];
  }
}

export default async function Image() {
  const films = await getLatestYear();
  const months = MONTHS.map((name, i) => ({
    name: name.slice(0, 3),
    films: films.filter((film) => entryMonth(film) === i),
  }));
  const tallest = Math.max(4, ...months.map((month) => month.films.length));
  const posterHeight = Math.floor((STACK_HEIGHT - GAP * (tallest - 1)) / tallest);
  const posterWidth = Math.round((posterHeight * 2) / 3);

  return ogImage({
    movie: films[0]?.movie ?? null,
    top: (
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
        <span style={{ fontFamily: 'Instrument Serif', fontSize: 84, lineHeight: 1, letterSpacing: -1.5 }}>
          Cinelog
        </span>
        <span style={{ fontSize: 26 }}>
          {films.length > 0
            ? `${films.length} ${films.length === 1 ? 'film' : 'films'} in cinema in ${entryYear(films[0])}`
            : 'Films we watched in cinema'}
        </span>
      </div>
    ),
    bottom: (
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        {months.map((month) => (
          <div key={month.name} style={{ display: 'flex', flexDirection: 'column', width: 82 }}>
            {month.films.map(({ movie }, i) => (
              <img
                key={i}
                src={posterUrl(movie.poster_path!, 'w154')}
                width={posterWidth}
                height={posterHeight}
                style={{ objectFit: 'cover', borderRadius: 3, marginBottom: GAP }}
              />
            ))}
            <div
              style={{
                display: 'flex',
                gap: 8,
                paddingTop: 8,
                borderTop: `1px solid ${OG_COLORS.line}`,
                fontSize: 18,
                color: OG_COLORS.muted,
              }}
            >
              {month.name}
              {month.films.length > 0 && (
                <span style={{ color: OG_COLORS.text }}>{month.films.length}</span>
              )}
            </div>
          </div>
        ))}
      </div>
    ),
  });
}
