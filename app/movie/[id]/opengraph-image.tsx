import { createClient } from '@/lib/supabase/server';
import { OG_CONTENT_TYPE, OG_SIZE, ogImage } from '@/lib/og';
import { dayAndMonth, entryYear } from '@/lib/year';
import type { Movie } from '@/types';

export const dynamic = 'force-dynamic';
export const alt = 'Cinelog — Movie Details';
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

async function getFilm(id: string) {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from('log_entries')
      .select('*')
      .eq('id', id)
      .single();
    if (!data) return null;

    const row = data as unknown as {
      movie_data: Movie;
      rating: number;
      rating_partner: number | null;
      watched_at: string | null;
      logged_at: string;
    };
    return {
      movie: row.movie_data,
      rating: row.rating,
      ratingPartner: row.rating_partner,
      watchedAt: row.watched_at,
      loggedAt: row.logged_at,
    };
  } catch {
    return null;
  }
}

function Score({ label, value }: { label: string; value: number }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <span style={{ fontSize: 24 }}>{label}</span>
      <span style={{ fontFamily: 'Instrument Serif', fontSize: 84, lineHeight: 1.1 }}>
        {value.toFixed(1)}
      </span>
    </div>
  );
}

export default async function Image({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const film = await getFilm(id);
  const title = film?.movie.title ?? 'Films we watched in cinema';

  return ogImage({
    movie: film?.movie ?? null,
    top: (
      <span style={{ fontFamily: 'Instrument Serif', fontSize: 48, lineHeight: 1 }}>
        Cinelog
      </span>
    ),
    bottom: (
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 56 }}>
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
          {film && (
            <span style={{ fontSize: 26, marginBottom: 10 }}>
              {`${dayAndMonth(film)} ${entryYear(film)}`}
            </span>
          )}
          <span
            style={{
              fontFamily: 'Instrument Serif',
              fontSize: title.length > 30 ? 80 : 112,
              lineHeight: 1,
              letterSpacing: -1.5,
            }}
          >
            {title}
          </span>
        </div>
        {film && (
          <div style={{ display: 'flex', gap: 40 }}>
            <Score label="Him" value={film.rating} />
            {film.ratingPartner != null && <Score label="Her" value={film.ratingPartner} />}
          </div>
        )}
      </div>
    ),
  });
}
