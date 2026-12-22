import { FIT_TEXT_FLOOR_PX, FIT_TEXT_MIN_RATIO, textPaintingElement } from '../hooks/useFitTextSize';

/**
 * What a figure in a strip needs, measured once from its fonts. Nothing here depends on the size
 * the strip draws the figure at, so a strip that fits its figures from these settles: drawing a
 * figure smaller changes none of them.
 */
export interface IStatisticStripMeasure {
  /** The size the figure is drawn at with room, in px. */
  natural: number;
  /** Its width per px of that size: the prefix, the number and the suffix drawn at the figure's size. */
  perPx: number;
  /** Its width at any size: the gaps between its parts, letter spacing, a part with a size of its own. */
  fixed: number;
  /** Its label's widest word, in px: a narrower tile breaks it. */
  labelWord: number;
  /** What its tile takes beside it: the tile's padding, and the statistic's own padding and border. */
  around: number;
}

/**
 * Room a figure keeps spare, in px. A figure even a fraction wider than its box is cut with an
 * ellipsis, and canvas and layout disagree by less than this.
 */
export const STATISTIC_STRIP_SPARE_PX = 1;

/** A figure's width, in px, drawn at `size` (never above its own size). */
export const figureWidthAt = (measure: IStatisticStripMeasure, size: number): number =>
  Math.min(measure.natural, size) * measure.perPx + measure.fixed;

/**
 * The least size a strip draws its figures at, in px: about two thirds of its largest figure
 * (`FIT_TEXT_MIN_RATIO`), never below `FIT_TEXT_FLOOR_PX`. Smaller, a figure reads as fine print,
 * and a strip that scrolls beats one whose numbers nobody reads.
 */
export const leastStripFigureSize = (measures: IStatisticStripMeasure[]): number => {
  const largest = Math.max(0, ...measures.map((measure) => measure.natural));

  return Math.min(largest, Math.max(FIT_TEXT_FLOOR_PX, Math.round(largest * FIT_TEXT_MIN_RATIO)));
};

/**
 * The least a figure's tile is wide, in px: room for its label's widest word, so the label breaks
 * only between words, and for its figure whole at the strip's least size.
 */
export const statisticTileFloor = (measure: IStatisticStripMeasure, least: number): number =>
  Math.ceil(
    measure.around +
      Math.max(measure.labelWord, figureWidthAt(measure, least)) +
      STATISTIC_STRIP_SPARE_PX
  );

/**
 * The size a strip draws its figures at: the largest whole px, up to its largest figure's own
 * size, at which every figure fits its room (`rooms`, in px, one per figure); never below
 * `least`. `undefined` when every figure fits at its own size, so a strip with room draws them as
 * it always did. A figure without a room (not measured yet) does not count.
 */
export const fitStripFigureSize = (
  measures: (IStatisticStripMeasure | undefined)[],
  rooms: (number | undefined)[],
  least: number
): number | undefined => {
  const counted = measures
    .map((measure, index) => ({ measure, room: rooms[index] }))
    .filter(
      (figure): figure is { measure: IStatisticStripMeasure; room: number } =>
        !!figure.measure && typeof figure.room === 'number' && figure.room > 0
    );
  const fitsAt = (size: number) =>
    counted.every(
      ({ measure, room }) => figureWidthAt(measure, size) <= room - STATISTIC_STRIP_SPARE_PX
    );
  const largest = Math.max(0, ...counted.map(({ measure }) => measure.natural));

  if (!counted.length || fitsAt(largest)) {
    return undefined;
  }

  // Whole px below the largest figure's size, which keeps snapshots stable across platforms.
  for (let size = Math.ceil(largest) - 1; size > least; size -= 1) {
    if (fitsAt(size)) {
      return size;
    }
  }

  return least;
};

/**
 * The size a strip's tiles are floored at: the largest whole px at which every tile, as wide as its figure needs
 * there, fits the strip's row together (`room`, in px); `least` where none above it does, and the strip scrolls.
 *
 * Floored at `least` alone, a tile was only as wide as its figure at that size, and `least` is a share of the
 * figures' natural size: the same four figures in the same 480px were drawn at 20px where they are 24px at rest and
 * at 23px where they are 36px, since the larger ones asked for more of the row. A tile whose figure needs more takes
 * it from the others before any figure is drawn smaller.
 */
export const stripFloorSize = (
  measures: (IStatisticStripMeasure | undefined)[],
  tiles: { width?: number; minWidth?: number }[],
  minItemWidth: number,
  room: number,
  least: number
): number => {
  const fitsAt = (size: number) =>
    measures.reduce((sum, measure, index) => {
      const { width, minWidth = 0 } = tiles[index] ?? {};
      const floor = Math.max(minWidth, measure ? statisticTileFloor(measure, size) : 0);

      return sum + Math.max(width ?? minItemWidth, floor);
    }, 0) <= room;

  for (
    let size = Math.ceil(Math.max(0, ...measures.map((measure) => measure?.natural ?? 0)));
    size > least;
    size -= 1
  ) {
    if (fitsAt(size)) {
      return size;
    }
  }

  return least;
};

/** A reference size to measure text at, in px: large, so rounding inside the canvas is negligible. */
const REFERENCE_PX = 100;

const textOf = (element: HTMLElement, style: CSSStyleDeclaration): string => {
  // A figure counting up shows a moving number; the strip fits the value it ends on.
  const text =
    element.querySelector('.reqore-statistic-value-final')?.textContent ??
    element.textContent ??
    '';

  return style.textTransform === 'uppercase' ? text.toUpperCase() : text;
};

const fontAt = (style: CSSStyleDeclaration, size: string) =>
  `${style.fontStyle} ${style.fontWeight} ${size} ${style.fontFamily}`;

const horizontalBox = (style: CSSStyleDeclaration) =>
  (parseFloat(style.paddingLeft) || 0) +
  (parseFloat(style.paddingRight) || 0) +
  (parseFloat(style.borderLeftWidth) || 0) +
  (parseFloat(style.borderRightWidth) || 0);

/**
 * The room a statistic's figure has, in px: its content box, as laid out (a transform, a modal
 * scaling in, does not change it).
 */
export const statisticFigureRoom = (statistic: HTMLElement, scale = 1): number =>
  statistic.getBoundingClientRect().width / scale - horizontalBox(getComputedStyle(statistic));

/**
 * Measures the figure and the label of the statistic in a strip's tile (`tile`), with a canvas
 * and the fonts the browser paints them in: nothing is drawn to be measured. `undefined` for a
 * tile with no statistic in it (a child drawn as given).
 */
export const measureStatisticFigure = (
  tile: HTMLElement,
  context: CanvasRenderingContext2D,
  scale = 1
): IStatisticStripMeasure | undefined => {
  const statistic = tile.querySelector<HTMLElement>('.reqore-statistic');
  const row = statistic?.querySelector<HTMLElement>('.reqore-statistic-value-row');

  if (!statistic || !row) {
    return undefined;
  }

  const parts = Array.from(row.children).filter(
    (part): part is HTMLElement => part instanceof HTMLElement
  );
  const natural =
    Number(row.dataset.figureSize) ||
    parseFloat(getComputedStyle(row.querySelector('.reqore-statistic-value') ?? row).fontSize) ||
    0;
  let perPx = 0;
  let fixed = Math.max(0, parts.length - 1) * (parseFloat(getComputedStyle(row).columnGap) || 0);

  for (const part of parts) {
    const style = getComputedStyle(textPaintingElement(part));
    const text = textOf(part, style);

    context.font = fontAt(style, `${REFERENCE_PX}px`);
    const width = context.measureText(text).width / REFERENCE_PX;

    // Letter spacing is in px, the same at any size, and not part of the canvas font.
    fixed += (parseFloat(style.letterSpacing) || 0) * text.length;

    if (part.classList.contains('reqore-statistic-figure-text')) {
      perPx += width;
    } else {
      // A part with a size of its own keeps it, whatever the strip draws the figure at.
      fixed += width * (parseFloat(style.fontSize) || 0);
    }
  }

  const label = statistic.querySelector<HTMLElement>('.reqore-statistic-label');
  let labelWord = 0;

  if (label) {
    const style = getComputedStyle(textPaintingElement(label));
    const spacing = parseFloat(style.letterSpacing) || 0;

    context.font = fontAt(style, style.fontSize);
    for (const word of textOf(label, style).split(/\s+/).filter(Boolean)) {
      labelWord = Math.max(labelWord, context.measureText(word).width + spacing * word.length);
    }
  }

  return {
    natural,
    perPx,
    fixed,
    labelWord,
    around: tile.getBoundingClientRect().width / scale - statisticFigureRoom(statistic, scale),
  };
};

/**
 * How tall a statistic's figure is, in px: from the top of its tallest part to the bottom of its
 * lowest, as laid out. Its parts, not its row: a strip gives the rows a least height (its value
 * band), which the parts do not follow, so reading them never reads back the band. `0` for a tile
 * with no figure.
 */
export const statisticFigureHeight = (tile: HTMLElement, scale = 1): number => {
  const row = tile.querySelector<HTMLElement>('.reqore-statistic-value-row');
  const boxes = row
    ? Array.from(row.children)
        .map((part) => part.getBoundingClientRect())
        .filter((box) => box.height > 0)
    : [];

  if (!boxes.length) {
    return 0;
  }

  return (
    (Math.max(...boxes.map((box) => box.bottom)) - Math.min(...boxes.map((box) => box.top))) / scale
  );
};

/** What a strip that peeks knows of a figure: its own width or least width, and its floor. */
export interface IStatisticPeekFigure {
  /** The figure's own width, in px (`width`): it neither grows nor shrinks. */
  width?: number;
  /** The least the figure is wide, in px (`minWidth`). */
  minWidth?: number;
  /** Its tile's floor, in px (`statisticTileFloor`): its label's words and its figure whole. */
  floor: number;
}

/**
 * The width each figure of a strip that scrolls takes so that the strip shows whole figures and
 * `share` (0.4: 40%) of the next one, in whole px; `undefined` while every figure fits at its
 * least width, so the figures share the row as they always do.
 *
 * As many figures are whole as fit at the least width any of them may take (`minItemWidth`, a
 * figure's `minWidth`, its floor), and never fewer than one, so every figure is that wide or wider
 * and the next one shows by `share`. `room` is the strip's width and `leading` what a leading
 * node takes of it. A strip with a figure of its own width is not reckoned: that figure keeps it.
 */
export const statisticPeekWidth = ({
  room,
  leading = 0,
  minItemWidth,
  figures,
  share,
}: {
  room: number;
  leading?: number;
  minItemWidth: number;
  figures: IStatisticPeekFigure[];
  share: number;
}): number | undefined => {
  const available = room - leading;

  if (
    available <= 0 ||
    share <= 0 ||
    figures.length < 2 ||
    figures.some((figure) => figure.width !== undefined)
  ) {
    return undefined;
  }

  const least = figures.map((figure) => Math.max(minItemWidth, figure.minWidth ?? 0, figure.floor));

  if (least.reduce((sum, width) => sum + width, 0) <= available) {
    return undefined;
  }

  const widest = Math.max(...least);
  const whole = Math.max(1, Math.floor(available / widest - share));

  return Math.floor(available / (whole + share));
};
