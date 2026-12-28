import { useLayoutEffect, useState } from 'react';
import { IReqoreIconName } from '../types/icons';

/** Where each icon's drawing ends, as a share of its box's width: the same at every size, so read once an icon. */
const GLYPH_ENDS = new Map<IReqoreIconName, number>();

/** Where the drawing in `svg` ends, 0 to 1 of its box; `undefined` where it is not drawn (or cannot be read). */
const readGlyphEnd = (svg: SVGSVGElement): number | undefined => {
  const { x = 0, width = 0 } = svg.viewBox?.baseVal ?? {};
  const ends = Array.from(svg.children)
    // an icon's own unseen box is no part of its drawing
    .filter((shape) => shape.getAttribute('fill') !== 'none')
    .map((shape) => (shape as SVGGraphicsElement).getBBox?.())
    .filter((box) => box?.width)
    .map((box) => (box!.x + box!.width - x) / width);

  return width && ends.length ? Math.min(1, Math.max(...ends)) : undefined;
};

/**
 * Where the drawing of `icon` ends in its box, as a share of the box's width: a "⋮" ends just past the middle
 * (0.56), a bin near the edge (0.92). 1, the box's own edge, until it is known. `getSvg` finds the icon as it
 * is drawn; the first one drawn is read before the browser paints, every later one is known already.
 */
export const useGlyphEnd = (
  icon: IReqoreIconName | undefined,
  getSvg: () => SVGSVGElement | null | undefined
): number => {
  const [, setRead] = useState<IReqoreIconName | undefined>(undefined);

  const known = icon ? GLYPH_ENDS.get(icon) : undefined;

  // no dependencies: an icon first drawn out of sight (a closed tab) is read at a render where it is seen
  useLayoutEffect(() => {
    if (!icon || known !== undefined) {
      return;
    }

    const svg = GLYPH_ENDS.has(icon) ? undefined : getSvg();
    const end = svg ? readGlyphEnd(svg) : undefined;

    if (end !== undefined) {
      GLYPH_ENDS.set(icon, end);
    }
    // read here, or by another row of the same commit: drawn again with it
    if (GLYPH_ENDS.has(icon)) {
      setRead(icon);
    }
  });

  return known ?? 1;
};
