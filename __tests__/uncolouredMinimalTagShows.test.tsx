import { render } from '@testing-library/react';
import { getContrast } from 'polished';
import { ReqoreContent, ReqoreLayoutContent, ReqoreTag, ReqoreUIProvider } from '../src';
import { minimalWordsColour, uncolouredMinimalWash } from '../src/components/Tag';

/*
 * A minimal tag draws on the surface it sits on, so it takes its colours from the words around it (`currentColor`),
 * which are drawn to read there, never from its theme: a badge on a white button took a dark theme's white wash and
 * white words, and was not there at all. What the browser draws is worked out here as CSS defines its `color-mix()`.
 */
type TRgb = [number, number, number];

/** What `uncolouredMinimalWash` draws over `surface` under `words`: `opacity`% of `share`% of the words in black. */
const washOver = (wash: string, surface: TRgb, words: TRgb): TRgb => {
  const [, share, opacity] = wash.match(/currentColor (\d+)%, black\) (\d+)%, transparent/)!.map(Number);

  return surface.map(
    (channel, index) => channel * (1 - opacity / 100) + words[index] * (share / 100) * (opacity / 100)
  ) as TRgb;
};

const css = (rgb: TRgb) => `rgb(${rgb.map((channel) => Math.round(channel)).join(', ')})`;
const levelsApart = (a: TRgb, b: TRgb) => Math.max(...a.map((channel, index) => Math.abs(channel - b[index])));

const WHITE: TRgb = [255, 255, 255];
const BLACK: TRgb = [0, 0, 0];

test('the wash takes no theme: it is made of the words around the tag', () => {
  expect(uncolouredMinimalWash()).toBe(
    'color-mix(in srgb, color-mix(in srgb, currentColor 43%, black) 30%, transparent)'
  );
});

test('on a dark surface it is near the white wash at 8% it was, and a chip', () => {
  // the same on the dark theme's page; a few levels lighter on a near-black one, where that wash was faintest
  for (const [surface, near] of [
    [[56, 56, 56], 2],
    [[20, 20, 23], 10],
  ] as [TRgb, number][]) {
    const chip = washOver(uncolouredMinimalWash(), surface, WHITE);
    const before = surface.map((channel) => channel * 0.92 + 255 * 0.08) as TRgb;

    expect(levelsApart(chip, before)).toBeLessThanOrEqual(near);
    expect(levelsApart(chip, surface)).toBeGreaterThanOrEqual(12);
  }
});

test('on a light surface it is within two levels of the black wash at 30% it was', () => {
  const surface: TRgb = [244, 244, 246];
  const chip = washOver(uncolouredMinimalWash(), surface, BLACK);
  const before = surface.map((channel) => channel * 0.7 + 13 * 0.3) as TRgb;

  expect(levelsApart(chip, before)).toBeLessThanOrEqual(4);
});

test('on a white button, whatever the theme, it is a grey pill under dark words', () => {
  const chip = washOver(uncolouredMinimalWash(), WHITE, BLACK);

  expect(levelsApart(chip, WHITE)).toBeGreaterThanOrEqual(60);
  expect(getContrast(css(BLACK), css(chip))).toBeGreaterThanOrEqual(4.5);
});

test('on a coloured button its light words keep nine tenths of their contrast, and 4.5:1', () => {
  for (const surface of [[31, 91, 184], [10, 102, 64]] as TRgb[]) {
    const chip = washOver(uncolouredMinimalWash(), surface, WHITE);
    const onChip = getContrast(css(WHITE), css(chip));

    expect(onChip).toBeGreaterThanOrEqual(getContrast(css(WHITE), css(surface)) * 0.9);
    expect(onChip).toBeGreaterThanOrEqual(4.5);
  }
});

test('under the pointer, and for a grey colour, it is a step stronger', () => {
  const surface: TRgb = [56, 56, 56];
  const [rest, hovered, grey, greyHovered] = [
    uncolouredMinimalWash(),
    uncolouredMinimalWash(true),
    uncolouredMinimalWash(false, true),
    uncolouredMinimalWash(true, true),
  ].map((wash) => washOver(wash, surface, WHITE)[0]);

  expect(hovered).toBeGreaterThan(rest);
  expect(grey).toBe(hovered);
  expect(greyHovered).toBeGreaterThan(grey);
});

test("a coloured tag's words are the words around it pulled toward its colour", () => {
  const words = minimalWordsColour('#A82A2A');
  const [, r, g, b, share] = words.match(/rgb\((\d+), (\d+), (\d+)\) (\d+)%, currentColor/)!.map(Number);
  const beside = (around: TRgb) =>
    [r, g, b].map((channel, index) => channel * (share / 100) + around[index] * (1 - share / 100)) as TRgb;

  // beside white words, the light tint it always was; beside black ones, a dark red
  expect(levelsApart(beside(WHITE), [255, 194, 194])).toBeLessThanOrEqual(2);
  expect(beside(BLACK)[0]).toBeGreaterThan(beside(BLACK)[1] + 40);
  expect(getContrast(css(beside(BLACK)), 'rgb(238, 212, 212)')).toBeGreaterThanOrEqual(4.5);
});

test('a coloured minimal tag keeps its 20% wash of its colour', () => {
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTag minimal color='#1e88e5' label='Records' />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );
  const background = window.getComputedStyle(
    document.querySelector('.reqore-tag') as HTMLElement
  ).backgroundColor;

  expect(background.match(/[\d.]+/g)!.map(Number)).toEqual([30, 136, 229, 0.2]);
});
