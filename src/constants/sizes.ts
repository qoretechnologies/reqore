export type TSizes = 'micro' | 'tiny' | 'small' | 'normal' | 'big' | 'huge' | 'massive';
export type TWeights = 'soft' | 'normal' | 'heavy';

export const ReqoreSizes = {
  MICRO: 'micro',
  TINY: 'tiny',
  SMALL: 'small',
  NORMAL: 'normal',
  BIG: 'big',
  HUGE: 'huge',
  MASSIVE: 'massive',
};

export const SIZES = ['micro', 'tiny', 'small', 'normal', 'big', 'huge', 'massive'] as const;

export const SIZE_TO_MODIFIER = {
  micro: 0.6,
  tiny: 0.7,
  small: 0.9,
  normal: 1,
  big: 1.1,
  huge: 1.2,
  massive: 1.4,
};

export const LINE_SIZE_TO_NUMBER = {
  none: 0,
  micro: 0.5,
  tiny: 1,
  small: 1,
  normal: 1.5,
  big: 2,
  huge: 3,
  massive: 4,
};

export const SIZE_TO_NUMBER = {
  none: 0,
  micro: 1,
  tiny: 2,
  small: 3,
  normal: 4,
  big: 5,
  huge: 6,
  massive: 7,
};

export const NUMBER_TO_SIZE = {
  1: 'micro',
  2: 'tiny',
  3: 'small',
  4: 'normal',
  5: 'big',
  6: 'huge',
  7: 'massive',
};

/**
 * The px font-size each heading level renders at.
 *
 * `ReqoreHeading` reads this rather than carrying the numbers inline, so anything that
 * needs to reason about a heading's size in px — `Panel`'s fit-to-width title, for one —
 * is looking at the same scale the heading actually paints.
 */
export const HEADER_LEVEL_TO_PX: Record<number, number> = {
  1: 30,
  2: 24,
  3: 19,
  4: 14,
  5: 11,
  6: 8,
};

/**
 * A display heading (`ReqoreHeading appearance='display'`): a page's one hero headline, above the heading
 * scale (a level 1 heading is 30px). Its px, its px in a compact window (a phone), its unitless line height
 * and its tracking in em: large type set tight, as display type is. A theme names its own px in
 * `typeScale.display` and `typeScale.displayCompact`; an `effect` given to the heading still wins.
 */
export const DISPLAY_TEXT_PX = 48;
export const DISPLAY_COMPACT_TEXT_PX = 32;
export const DISPLAY_LINE_HEIGHT = 1.1;
export const DISPLAY_TRACKING_EM = -0.02;

export const HEADER_SIZE_TO_NUMBER = {
  micro: 6,
  tiny: 5,
  small: 4,
  normal: 3,
  big: 2,
  huge: 1,
  massive: 1,
};

export const SWITCH_SIZE_TO_PX = {
  micro: 16,
  tiny: 20,
  small: 26,
  normal: 32,
  big: 38,
  huge: 48,
  massive: 56,
};

export const SIZE_TO_PX = {
  micro: 22,
  tiny: 26,
  small: 32,
  normal: 38,
  big: 48,
  huge: 58,
  massive: 68,
};

export const TAG_SIZE_TO_PX = {
  micro: 10,
  tiny: 14,
  small: 20,
  normal: 26,
  big: 42,
  huge: 52,
  massive: 62,
};

export const BADGE_SIZE_TO_PX = {
  micro: 14,
  tiny: 17,
  small: 20,
  normal: 26,
  big: 32,
  huge: 38,
  massive: 44,
};

/** Diameter (px) of the button corner indicator dot per size. */
export const INDICATOR_SIZE_TO_PX = {
  micro: 5,
  tiny: 6,
  small: 7,
  normal: 8,
  big: 10,
  huge: 12,
  massive: 14,
};

export const TABS_SIZE_TO_PX = {
  micro: 16,
  tiny: 20,
  small: 30,
  normal: 40,
  big: 50,
  huge: 60,
  massive: 70,
};

export const TABLE_SIZE_TO_PX = SIZE_TO_PX;

/**
 * A finger's target: the smallest a control a finger has to hit may be, in CSS pixels, under a coarse
 * pointer (WCAG 2.5.5, Apple's 44pt).
 */
export const TOUCH_TARGET_PX = 44;

export const TABS_PADDING_TO_PX = {
  micro: 5,
  tiny: 5,
  small: 5,
  normal: 5,
  big: 5,
  huge: 5,
  massive: 5,
};

/**
 * A tag's VERTICAL padding, which is a different scale from its horizontal one.
 *
 * A tag is a inline object sitting on a line of text, so its vertical padding competes
 * with the line height around it while its horizontal padding only competes with the
 * words either side. `normal` is 4px — the value the tag hardcoded before this was
 * configurable — so an explicit `paddingSize='normal'` reproduces the old rendering
 * exactly, and the smaller steps exist for tags used inline in prose.
 */
export const TAG_VERTICAL_PADDING_FROM_SIZE = {
  micro: 0,
  tiny: 1,
  small: 2,
  normal: 4,
  big: 6,
  huge: 8,
  massive: 10,
};

export const TAG_HORIZONTAL_PADDING_FROM_SIZE = {
  micro: 2,
  tiny: 3,
  small: 5,
  normal: 6,
  big: 9,
  huge: 13,
  massive: 17,
};

export const MARGIN_FROM_SIZE = {
  micro: 0,
  tiny: 0,
  small: 0,
  normal: 10,
  big: 20,
  huge: 30,
  massive: 40,
};

export const TEXT_FROM_SIZE = {
  micro: 7,
  tiny: 9,
  small: 12,
  normal: 15,
  big: 18,
  huge: 21,
  massive: 24,
};

export const CONTROL_TEXT_FROM_SIZE = {
  micro: 7,
  tiny: 9,
  small: 12,
  normal: 14,
  big: 17,
  huge: 20,
  massive: 23,
};

export const TAG_TEXT_FROM_SIZE = {
  micro: 8,
  tiny: 10,
  small: 13,
  normal: 15,
  big: 18,
  huge: 21,
  massive: 24,
};

export const TAG_ICON_FROM_SIZE = {
  micro: 10,
  tiny: 12,
  small: 14,
  normal: 16,
  big: 19,
  huge: 22,
  massive: 25,
};

export const ICON_FROM_SIZE = {
  micro: 10,
  tiny: 13,
  small: 17,
  normal: 20,
  big: 26,
  huge: 33,
  massive: 40,
};

export const HALF_PADDING_FROM_SIZE = {
  micro: 1.5,
  tiny: 2,
  small: 3,
  normal: 4,
  big: 5.5,
  huge: 7,
  massive: 8.5,
};

export const PADDING_FROM_SIZE = {
  micro: 3,
  tiny: 4,
  small: 6,
  normal: 8,
  big: 11,
  huge: 14,
  massive: 17,
};

export const SPECIAL_PADDING_FROM_SIZE = {
  micro: 3,
  tiny: 4,
  small: 6,
  normal: 8,
  big: 15,
  huge: 28,
  massive: 40,
};

export const TEXTAREA_PADDING_FROM_SIZE = {
  micro: 1.5,
  tiny: 2,
  small: 5.5,
  normal: 6,
  big: 9,
  huge: 12,
  massive: 15,
};

export const CONTROL_HORIZONTAL_PADDING_FROM_SIZE = {
  micro: 7,
  tiny: 9,
  small: 12,
  normal: 14,
  big: 17,
  huge: 21,
  massive: 25,
};

export const CONTROL_VERTICAL_PADDING_FROM_SIZE = {
  micro: 4,
  tiny: 5,
  small: 6,
  normal: 8,
  big: 11,
  huge: 14,
  massive: 17,
};

export const CONTROL_VERTICAL_PADDING_MODIFIER_FROM_SIZE = {
  micro: -5,
  tiny: -4,
  small: -2,
  normal: 0,
  big: 3,
  huge: 6,
  massive: 9,
};

export const RADIUS_FROM_SIZE = {
  micro: 3,
  tiny: 4,
  small: 4,
  normal: 5,
  big: 6,
  huge: 8,
  massive: 10,
};

/**
 * Scale used when a component receives an explicit `radiusSize` prop.
 * Decoupled from `RADIUS_FROM_SIZE` so consumers can opt into a more
 * pronounced corner curve (marketing surfaces, hero cards, …) without
 * changing the default look of every Reqore component.
 */
export const RADIUS_FROM_RADIUS_SIZE = {
  micro: 3,
  tiny: 5,
  small: 8,
  normal: 12,
  big: 18,
  huge: 26,
  massive: 36,
};

/**
 * Resolve the border-radius pixel value for a component.
 * - When `radiusSize` is set, picks from the pronounced `radiusScale`.
 * - Otherwise falls back to the default `sizeScale[size]`.
 *
 * Most components use `RADIUS_FROM_SIZE` + `RADIUS_FROM_RADIUS_SIZE`, but
 * Tag/Badge ship their own scales (`TAG_RADIUS_FROM_*`, `BADGE_RADIUS_FROM_*`)
 * and pass those in instead.
 */
export const resolveRadius = (
  size: TSizes,
  radiusSize: TSizes | undefined,
  sizeScale: Record<TSizes, number> = RADIUS_FROM_SIZE,
  radiusScale: Record<TSizes, number> = RADIUS_FROM_RADIUS_SIZE
): number => (radiusSize ? radiusScale[radiusSize] : sizeScale[size]);

/**
 * A rounded panel-like container's corner radius: its `radiusSize` when it names one, else the
 * theme's `panel.radius`, else the radius of its `size` (`normal` for a panel). Panels,
 * callouts and accordions read it here — and every place a panel draws an inner curve (a sticky
 * header's top, an accent strip, a media frame) — so a card is one curve wherever it is drawn.
 */
export const resolvePanelRadius = (
  theme: { panel?: { radius?: number } } | undefined,
  radiusSize?: TSizes,
  size: TSizes = 'normal'
): number =>
  radiusSize ? resolveRadius(size, radiusSize) : (theme?.panel?.radius ?? RADIUS_FROM_SIZE[size]);

/**
 * How far inside a corner's curve, as a share of the corner's radius, a label set down below the
 * edge keeps its top-left (`clearCorner`'s `setDown`): a quarter, so a bigger curve keeps more room
 * around what it holds.
 */
export const CORNER_CLEARANCE_SHARE = 0.25;

/**
 * The side padding that keeps a rounded container's label clear of its corner: the container's
 * own `padding`, or as much as it takes for the label to start `radius` px in from the outer edge
 * when that is more. `border` is the width of the edge the padding sits inside.
 *
 * Padding steps with the size (8px at `normal`, 6px at `small`) while a corner is the theme's
 * (`panel.radius`) or `radiusSize`'s, so a 14px corner on a small panel put its title 7px in, under
 * the curve. Every container that draws a label against its top-left corner — a panel's title bar,
 * padded content and bottom actions, an accordion's headers, a callout, a statistic, a feature
 * card, a testimonial — pads it through here, and what sits under the label takes the same
 * inset, so the container keeps one left edge. Pass `radius` 0 where the container draws no
 * corner (not rounded, or neither a surface nor an edge), so a bare container keeps its label
 * flush.
 *
 * `setDown` is for a label that starts well below the top edge, as a card's does under its top
 * padding (a feature card's, a testimonial's, a statistic's, a callout's: two and a half or three
 * times their step). Such a label's top-left corner is clear once it lies inside the curve by `gap`
 * px, or by `CORNER_CLEARANCE_SHARE` of the corner where that is more, which takes less than the
 * whole radius: a massive corner on a feature card padded 24px made it 35px a side, and the card's
 * box 22px wider than its padding asks. The share keeps the label off a big curve across and down
 * alike: a step of a micro padding (3px) put a card's words against its 26px corner. A label whose
 * top is within that of the edge still clears the whole radius (a panel's title, whose top padding
 * is its step), and one that starts below the curve needs only its padding.
 */
export const clearCorner = (
  padding: number,
  radius: number,
  border = 0,
  setDown?: { top: number; gap: number }
): number => {
  const corner = radius - border;

  if (!setDown) {
    return Math.max(padding, corner);
  }

  if (setDown.top >= corner) {
    return padding;
  }

  // the curve's centre is `corner` in from both edges; the label's corner keeps its clearance inside it
  const reach = corner - Math.max(setDown.gap, corner * CORNER_CLEARANCE_SHARE);
  const rise = corner - setDown.top;

  if (rise >= reach) {
    return Math.max(padding, corner);
  }

  return Math.max(padding, Math.ceil(corner - Math.sqrt(reach * reach - rise * rise)));
};

export const TAG_RADIUS_FROM_SIZE = {
  micro: 1,
  tiny: 2,
  small: 3,
  normal: 5,
  big: 7,
  huge: 9,
  massive: 11,
};

/** More pronounced radius for `radiusSize`-driven tag corners. */
export const TAG_RADIUS_FROM_RADIUS_SIZE = {
  micro: 2,
  tiny: 4,
  small: 6,
  normal: 9,
  big: 14,
  huge: 20,
  massive: 28,
};

export const BADGE_RADIUS_FROM_SIZE = {
  micro: 5,
  tiny: 6,
  small: 7,
  normal: 9,
  big: 11,
  huge: 13,
  massive: 15,
};

/** More pronounced radius for `radiusSize`-driven badge corners. */
export const BADGE_RADIUS_FROM_RADIUS_SIZE = {
  micro: 6,
  tiny: 8,
  small: 12,
  normal: 16,
  big: 20,
  huge: 26,
  massive: 32,
};

/**
 * Chat bubbles carry a far rounder corner than a general surface — the curve is
 * what reads as "speech" rather than "panel", so they get their own scale.
 */
export const BUBBLE_RADIUS_FROM_SIZE = {
  micro: 9,
  tiny: 12,
  small: 12,
  normal: 15,
  big: 18,
  huge: 24,
  massive: 30,
};

/** More pronounced radius for `radiusSize`-driven bubble corners. */
export const BUBBLE_RADIUS_FROM_RADIUS_SIZE = {
  micro: 14,
  tiny: 20,
  small: 24,
  normal: 30,
  big: 40,
  huge: 52,
  massive: 70,
};

/**
 * The bubble's avatar tile — squarer than the bubble it sits beside, so it reads
 * as a distinct object rather than a second bubble.
 */
export const BUBBLE_AVATAR_RADIUS_FROM_SIZE = {
  micro: 5,
  tiny: 6,
  small: 6,
  normal: 8,
  big: 10,
  huge: 13,
  massive: 16,
};

export const GAP_FROM_SIZE = {
  micro: 0.5,
  tiny: 1,
  small: 3,
  normal: 5,
  big: 18,
  huge: 30,
  massive: 42,
};

export const RATING_GAP_FROM_SIZE = {
  micro: 0.5,
  tiny: 1,
  small: 3,
  normal: 5,
  big: 7,
  huge: 9,
  massive: 12,
};

/** Accent-strip thickness (Callout + Panel `accentSize`) in px. `normal` IS the default:
 *  `resolveAccentSize` falls back to it, so neither component declares a numeric default of
 *  its own and the string and number forms cannot drift apart. */
export const ACCENT_SIZE_TO_PX = {
  micro: 2,
  tiny: 3,
  small: 4,
  normal: 5,
  big: 7,
  huge: 9,
  massive: 12,
};

export const ICON_FROM_HEADER_SIZE = {
  1: 23,
  2: 20,
  3: 17,
  4: 14,
  5: 11,
  6: 8,
};

export const ICON_WRAPPER_FROM_HEADER_SIZE = {
  massive: 38,
  huge: 34,
  big: 26,
  normal: 19,
  small: 17,
  tiny: 15,
  micro: 13,
};

export const WEIGHT_TO_NUMBER = {
  thin: 100,
  light: 250,
  normal: 400,
  bold: 500,
  thick: 600,
};

export const PILL_RADIUS_MODIFIER = 3.5;

export const PROGRESS_HEIGHT_FROM_SIZE = {
  micro: 2,
  tiny: 3,
  small: 4,
  normal: 6,
  big: 8,
  huge: 10,
  massive: 14,
};
