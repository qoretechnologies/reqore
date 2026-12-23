// Copyright 2026 Qore Technologies, s.r.o.

import { getContrast } from 'polished';
import { expect } from 'storybook/test';

type TRgba = [number, number, number, number];

/**
 * The channels (0-255, alpha 0-1) of a computed colour: `rgb(…)` / `rgba(…)`, or `color(srgb r g b / a)`, which is how
 * the browser gives a `color-mix()` in sRGB.
 */
export const computedChannels = (colour: string): TRgba => {
  const srgb = colour.match(/^color\(srgb ([\d.e-]+) ([\d.e-]+) ([\d.e-]+)(?: \/ ([\d.e-]+))?\)$/);

  if (srgb) {
    const [, r, g, b, a = '1'] = srgb;

    return [Number(r) * 255, Number(g) * 255, Number(b) * 255, Number(a)];
  }

  const numbers = colour.match(/[\d.]+/g)?.map(Number);

  if (!numbers || numbers.length < 3) {
    throw new Error(`cannot read the colour "${colour}"`);
  }

  const [r, g, b, a = 1] = numbers;

  return [r, g, b, a];
};

/** `top` laid over `bottom`, which is opaque. */
const over = ([r, g, b, a]: TRgba, bottom: TRgba): TRgba => [
  r * a + bottom[0] * (1 - a),
  g * a + bottom[1] * (1 - a),
  b * a + bottom[2] * (1 - a),
  1,
];

const css = ([r, g, b]: TRgba) => `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;

/** What is seen behind `element`: every background from the first opaque one up to its parent, laid in order. */
export const surfaceBehind = (element: Element): TRgba => {
  const layers: TRgba[] = [];
  let behind = element.parentElement;

  while (behind) {
    const layer = computedChannels(getComputedStyle(behind).backgroundColor);

    layers.push(layer);
    if (layer[3] >= 1) {
      break;
    }
    behind = behind.parentElement;
  }

  return layers.reduceRight<TRgba>((seen, layer) => over(layer, seen), [255, 255, 255, 1]);
};

/** WCAG's least contrast for small text: a tag's words. */
export const TAG_TEXT_CONTRAST = 4.5;

/**
 * `element`'s own words read on its fill as it is drawn: a translucent fill (the muted intent) laid over what is
 * behind it. A light theme's muted button drew white words there (1.6:1).
 */
export const expectWordsReadOnTheirFill = async (element: HTMLElement) => {
  const style = getComputedStyle(element);
  const fill = css(over(computedChannels(style.backgroundColor), surfaceBehind(element)));

  await expect(
    getContrast(style.color, fill),
    `the words of "${element.textContent?.trim()}" (${style.color}) on its fill (${fill})`
  ).toBeGreaterThanOrEqual(TAG_TEXT_CONTRAST);
};
/**
 * The least a chip differs from the surface it sits on, on some channel, for a reader to see it as one. A coloured chip
 * differs in hue as well, so it may come closer in level (a 20% green over a dark grey is 9 levels from it).
 */
export const CHIP_APART_LEVELS = 12;
export const COLOURED_CHIP_APART_LEVELS = 8;

/**
 * Every minimal tag `selector` finds in `root` reads on the surface it sits on, whatever that surface is (a dark or a
 * light theme, a white or a coloured button, a light panel): its words reach `TAG_TEXT_CONTRAST` against its chip, and
 * its chip stands apart from the surface. Fails with every tag that does not, on which surface, and its colours.
 */
export const expectMinimalTagsReadOnTheirSurface = async (root: ParentNode, selector = '.reqore-tag') => {
  const tags = Array.from(root.querySelectorAll<HTMLElement>(selector));
  const problems: string[] = [];

  await expect(tags.length, 'tags to measure').toBeGreaterThan(0);

  for (const tag of tags) {
    const where = tag.closest<HTMLElement>('[data-surface]')?.dataset.surface ?? 'the page';
    const name = `"${tag.textContent?.trim()}" on ${where}`;
    const surface = surfaceBehind(tag);
    const chip = over(computedChannels(getComputedStyle(tag).backgroundColor), surface);
    const words = tag.querySelector<HTMLElement>('.reqore-tag-content') ?? tag;
    const text = over(computedChannels(getComputedStyle(words).color), chip);
    const apart = Math.max(...[0, 1, 2].map((channel) => Math.abs(chip[channel] - surface[channel])));
    const [r, g, b] = chip;
    const coloured = Math.max(r, g, b) - Math.min(r, g, b) > 12;
    const contrast = getContrast(css(text), css(chip));

    if (contrast < TAG_TEXT_CONTRAST) {
      problems.push(`${name}: its words ${css(text)} on its chip ${css(chip)} are ${contrast}:1`);
    }
    if (apart < (coloured ? COLOURED_CHIP_APART_LEVELS : CHIP_APART_LEVELS)) {
      problems.push(`${name}: its chip ${css(chip)} is ${Math.round(apart)} levels from ${css(surface)}`);
    }
  }

  await expect(problems, 'every minimal tag reads on its surface').toEqual([]);
};
