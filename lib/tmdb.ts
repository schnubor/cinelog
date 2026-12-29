import 'server-only';
import type { MovieDetails, TMDBSearchResponse } from '@/types';

const TMDB_BASE = 'https://api.themoviedb.org/3';

const headers = {
  Authorization: `Bearer ${process.env.TMDB_API_TOKEN}`,
  Accept: 'application/json',
};

export async function searchMovies(query: string): Promise<TMDBSearchResponse> {
  const res = await fetch(
    `${TMDB_BASE}/search/movie?query=${encodeURIComponent(query)}&include_adult=false&language=en-US&page=1`,
    { headers, next: { revalidate: 300 } },
  );

  if (!res.ok) {
    throw new Error(`TMDB search failed: ${res.status}`);
  }

  return res.json();
}

const NO_DETAILS: MovieDetails = {
  trailerKey: null,
  cast: [],
  directors: [],
  genres: [],
  runtime: null,
};

const CAST_LIMIT = 8;

export async function getMovieDetails(tmdbId: number): Promise<MovieDetails> {
  try {
    const res = await fetch(
      `${TMDB_BASE}/movie/${tmdbId}?append_to_response=credits,videos&language=en-US`,
      { headers, next: { revalidate: 86400 } },
    );

    if (!res.ok) return NO_DETAILS;

    const data = await res.json() as {
      runtime?: number;
      genres?: { name: string }[];
      credits?: {
        cast?: MovieDetails['cast'];
        crew?: { name: string; job: string }[];
      };
      videos?: { results?: { key: string; site: string; type: string; official: boolean }[] };
    };

    // Prefer official YouTube trailers, then any YouTube trailer, then any YouTube video
    const videos = (data.videos?.results ?? []).filter((v) => v.site === 'YouTube');
    const trailer =
      videos.find((v) => v.type === 'Trailer' && v.official) ??
      videos.find((v) => v.type === 'Trailer') ??
      videos.find((v) => v.type === 'Teaser') ??
      videos[0];

    return {
      trailerKey: trailer?.key ?? null,
      // TMDB returns cast in billing order
      cast: (data.credits?.cast ?? [])
        .slice(0, CAST_LIMIT)
        .map(({ id, name, character, profile_path }) => ({ id, name, character, profile_path })),
      directors: (data.credits?.crew ?? [])
        .filter((person) => person.job === 'Director')
        .map((person) => person.name),
      genres: (data.genres ?? []).map((genre) => genre.name),
      runtime: data.runtime || null,
    };
  } catch {
    // Everything here is supplementary, so never fail the page over it
    return NO_DETAILS;
  }
}
