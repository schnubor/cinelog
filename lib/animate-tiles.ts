/** Position of every film tile, by film id */
export type TilePositions = Map<string, DOMRect>;

const tilesIn = (container: HTMLElement) =>
  container.querySelectorAll<HTMLElement>('[data-film]');

export function measureTiles(container: HTMLElement): TilePositions {
  return new Map(
    [...tilesIn(container)].map((tile) => [
      tile.dataset.film!,
      tile.getBoundingClientRect(),
    ]),
  );
}

/**
 * Moves each tile from where it was before the layout changed to where it is
 * now, then fades in the captions ([data-caption]) of the new layout.
 */
export function animateTilesFrom(container: HTMLElement, before: TilePositions) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Read all positions first, so starting animations doesn't force new layouts
  const moves = [...tilesIn(container)].map((tile) => ({
    tile,
    from: before.get(tile.dataset.film!),
    to: tile.getBoundingClientRect(),
  }));

  moves.forEach(({ tile, from, to }, i) => {
    if (!from || !to.width) return;
    const x = from.left - to.left;
    const y = from.top - to.top;
    tile.animate(
      [
        {
          transformOrigin: '0 0',
          transform: `translate(${x}px, ${y}px) scale(${from.width / to.width})`,
        },
        { transformOrigin: '0 0', transform: 'none' },
      ],
      {
        duration: 450,
        delay: Math.min(i * 3, 120),
        easing: 'cubic-bezier(0.645, 0.045, 0.355, 1)',
        fill: 'backwards',
      },
    );
  });

  container.querySelectorAll('[data-caption]').forEach((caption) => {
    caption.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 200,
      delay: 350,
      easing: 'ease-out',
      fill: 'backwards',
    });
  });
}
