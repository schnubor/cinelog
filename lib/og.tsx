import 'server-only';
import type { ReactNode } from 'react';
import { ImageResponse } from 'next/og';
import sharp from 'sharp';
import { backdropUrl } from '@/lib/tmdb-image';
import type { Movie } from '@/types';

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = 'image/jpeg';

export const OG_COLORS = {
  bg: '#12100e',
  text: '#f3eee6',
  muted: '#aba298',
  line: 'rgba(255,255,255,0.3)',
};

const FONTS = [
  {
    name: 'Instrument Serif',
    url: 'https://fonts.gstatic.com/s/instrumentserif/v5/jizBRFtNs2ka5fXjeivQ4LroWlx-2zI.ttf',
  },
  {
    name: 'DM Sans',
    url: 'https://fonts.gstatic.com/s/dmsans/v17/rP2tp2ywxg089UriI5-g4vlH9VoD8CmcqZG40F9JadbnoEwAopxhTg.ttf',
  },
];

/** Sharing image in the look of the site: film still, dark gradient, content on top. */
export async function ogImage({
  movie,
  top,
  bottom,
}: {
  movie: Movie | null;
  top: ReactNode;
  bottom: ReactNode;
}) {
  const fonts = await Promise.all(
    FONTS.map(async ({ name, url }) => ({
      name,
      data: await fetch(url).then((res) => res.arrayBuffer()),
      style: 'normal' as const,
      weight: 400 as const,
    })),
  );
  const still = movie?.backdrop_path ?? movie?.poster_path;

  const png = new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          position: 'relative',
          background: OG_COLORS.bg,
          color: OG_COLORS.text,
          fontFamily: 'DM Sans',
        }}
      >
        {still && (
          <img
            src={backdropUrl(still)}
            width={OG_SIZE.width}
            height={OG_SIZE.height}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              objectFit: 'cover',
              objectPosition: '50% 20%',
            }}
          />
        )}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            display: 'flex',
            background:
              'linear-gradient(180deg, rgba(18,16,14,0.7) 0%, rgba(18,16,14,0.5) 22%, rgba(18,16,14,0.3) 40%, rgba(18,16,14,0.62) 68%, rgba(18,16,14,0.94) 100%)',
          }}
        />
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '44px 56px 36px',
          }}
        >
          {top}
          {bottom}
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts },
  );

  // A film still as PNG is around 1 MB, too big for some link previews (WhatsApp)
  const jpeg = await sharp(await png.arrayBuffer())
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();

  return new Response(new Uint8Array(jpeg), {
    headers: {
      'Content-Type': OG_CONTENT_TYPE,
      // The log changes, so let the CDN refresh it instead of keeping it for a year
      'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
