import { reqoreMedia } from '../constants/breakpoints';

/** On an element while its fit is read: the tap areas (`TapArea`) in it are put away. */
export const TAP_AREAS_AWAY_ATTRIBUTE = 'data-reqore-tap-areas-away';

/**
 * What `read` measures of `element` with its tap areas put away. A tap area (`tapArea`) is an unseen box past a
 * small control's edge, drawn under a coarse pointer only: it takes no room, but `scrollWidth` counts it, so a
 * row of actions that fit read as one past its edge, and folded into its "⋯" on a phone where it stayed whole
 * with a mouse. A fit is read as a mouse sees it; the areas are back before anything is drawn.
 */
export const readWithoutTapAreas = <T>(element: HTMLElement, read: () => T): T => {
  if (
    typeof window === 'undefined' ||
    !window.matchMedia?.(reqoreMedia.coarsePointer).matches ||
    element.closest(`[${TAP_AREAS_AWAY_ATTRIBUTE}]`)
  ) {
    return read();
  }

  element.setAttribute(TAP_AREAS_AWAY_ATTRIBUTE, '');
  try {
    return read();
  } finally {
    element.removeAttribute(TAP_AREAS_AWAY_ATTRIBUTE);
  }
};

/**
 * How much a transform scales `element` where it is drawn: its drawn width over its laid-out width.
 *
 * A modal or a drawer scales in (from `scale(0.5)`), and a box read in that time with `getBoundingClientRect`
 * is drawn that much smaller, while its padding, gaps, borders and the fonts it holds stay in its own px. A
 * measurement that mixes the two is wrong for as long as the transform lasts, and a transform ending is no
 * resize, so nothing measures again: a title measured as its dialog opened put its close button under it for
 * good. Divide what `getBoundingClientRect` gives by this to read it in the element's own px.
 *
 * 1 where nothing scales the element, and where the two differ by no more than the px `offsetWidth` rounds
 * away, so a width read at rest keeps its fractions.
 */
export const getLayoutScale = (element: HTMLElement): number => {
  const drawn = element.getBoundingClientRect().width;
  const laidOut = element.offsetWidth;

  if (!laidOut || !drawn || Math.abs(drawn - laidOut) <= 1) {
    return 1;
  }

  return drawn / laidOut;
};

/** Nearest scrollable ancestor of `node` (the element a `position: sticky` box actually pins to), or `null` for
 *  the viewport. A panel's sticky title and a sticky control group both pin to it. */
export const getScrollableAncestor = (node: HTMLElement | null): HTMLElement | null => {
  let el = node?.parentElement ?? null;
  while (el) {
    const overflowY = getComputedStyle(el).overflowY;
    // `hidden` counts: it is a scroll container per spec and DOES capture a
    // sticky descendant, even though it shows no scrollbar. Skipping it picks
    // the wrong ancestor and measures the wrong inset below.
    if (
      overflowY === 'auto' ||
      overflowY === 'scroll' ||
      overflowY === 'overlay' ||
      overflowY === 'hidden'
    ) {
      return el;
    }
    el = el.parentElement;
  }
  return null;
};

/** The distance from a scrollport's border-box top to the line a `position:
 *  sticky; top: 0` descendant actually pins to — its top padding. Sticky
 *  resolves against the scroll container's CONTENT box, so a padded scrollport
 *  parks the header below its own padding and content scrolls through the gap.
 *  Border is reported separately: it sits outside the scrollport and so shifts
 *  the reference the stuck-detector measures against, but not the sticky line. */
export const getScrollportInset = (el: HTMLElement | null): { padding: number; border: number } => {
  if (!el) return { padding: 0, border: 0 };
  const style = getComputedStyle(el);
  return {
    padding: parseFloat(style.paddingTop) || 0,
    border: parseFloat(style.borderTopWidth) || 0,
  };
};

const parseCssColour = (value: string): [number, number, number, number] | undefined => {
  const parts = value.match(/[\d.]+/g);
  if (!value.startsWith('rgb') || !parts || parts.length < 3) return undefined;
  const [r, g, b, a = '1'] = parts;
  return [Number(r), Number(g), Number(b), Number(a)];
};

/**
 * The colour drawn behind `element`: the background of its first opaque ancestor, with every translucent one
 * between laid over it, as an opaque `rgb()`. `undefined` where nothing behind it paints one (the page's own
 * canvas). A box that must hide what passes under it (a sticky group) paints this, so at rest it is not seen.
 * Exported, for a host's own such box.
 */
export const getSurfaceBehind = (element: HTMLElement): string | undefined => {
  const layers: [number, number, number, number][] = [];
  let el = element.parentElement;
  while (el) {
    const colour = parseCssColour(getComputedStyle(el).backgroundColor);
    if (colour && colour[3] > 0) {
      layers.push(colour);
      if (colour[3] >= 1) break;
    }
    el = el.parentElement;
  }
  const base = layers.pop();
  if (!base || base[3] < 1) return undefined;
  const [r, g, b] = layers.reduceRight(
    ([br, bg, bb], [lr, lg, lb, la]) => [
      lr * la + br * (1 - la),
      lg * la + bg * (1 - la),
      lb * la + bb * (1 - la),
    ],
    [base[0], base[1], base[2]]
  );
  return `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;
};

/**
 * Whether every child of `element` shows whole: none drawn past its left or right edge, and no words in it cut
 * by their ellipsis (a button's label, a tag's). A child not drawn (no box) is not counted, nor words hidden
 * from view (an animated label waiting its turn).
 */
export const everyChildShowsWhole = (element: HTMLElement): boolean =>
  readWithoutTapAreas(element, () => childrenShowWhole(element));

const childrenShowWhole = (element: HTMLElement): boolean => {
  const box = element.getBoundingClientRect();
  const scale = getLayoutScale(element);
  for (const child of Array.from(element.children)) {
    const drawn = child.getBoundingClientRect();
    if (!drawn.width && !drawn.height) continue;
    if ((box.left - drawn.left) / scale > 1 || (drawn.right - box.right) / scale > 1) {
      return false;
    }
  }
  for (const words of Array.from(element.querySelectorAll<HTMLElement>('*'))) {
    // scrollWidth and clientWidth are the element's own px, whatever scales it
    if (!(words.scrollWidth > words.clientWidth + 1)) continue;
    const style = getComputedStyle(words);
    if (style.textOverflow === 'ellipsis' && style.visibility !== 'hidden' && style.opacity !== '0') {
      return false;
    }
  }
  return true;
};
