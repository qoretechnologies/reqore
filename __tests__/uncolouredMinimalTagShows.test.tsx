import { render } from '@testing-library/react';
import { rgba } from 'polished';
import { ReqoreContent, ReqoreLayoutContent, ReqoreTag, ReqoreUIProvider } from '../src';
import { uncolouredMinimalWash } from '../src/components/Tag';
import { DEFAULT_THEME, IReqoreTheme } from '../src/constants/theme';
import { changeLightness } from '../src/helpers/colors';

/*
 * A minimal tag with no colour was a black wash at 30% whatever the theme. On a dark surface that is
 * the surface itself (rgb(17, 17, 20) on rgb(20, 20, 23)), so a row of such tags read as words floating
 * on the page. On a dark theme the wash is the theme's text colour, white; a light theme keeps its black.
 */
const dark: IReqoreTheme = { ...DEFAULT_THEME, main: '#141417' };
const light: IReqoreTheme = { ...DEFAULT_THEME, main: '#f4f4f6' };

const tagBackground = (main: IReqoreTheme['main']) => {
  render(
    <ReqoreUIProvider theme={{ main }}>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreTag minimal label='Records' />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );
  return window.getComputedStyle(document.querySelector('.reqore-tag') as HTMLElement)
    .backgroundColor;
};

/** The channels of a computed `rgba(r, g, b, a)` / `rgb(r, g, b)`. */
const channels = (color: string) => color.match(/[\d.]+/g)!.map(Number);

afterEach(() => {
  document.body.innerHTML = '';
});

test('on a dark theme an uncoloured minimal tag is a wash of white, lighter than the surface', () => {
  expect(uncolouredMinimalWash(dark)).toBe(rgba('#ffffff', 0.08));
  expect(uncolouredMinimalWash(dark, true)).toBe(rgba('#ffffff', 0.14));
  const [r, g, b, a] = channels(tagBackground(dark.main));
  expect([r, g, b]).toEqual([255, 255, 255]);
  expect(a).toBe(0.08);
});

test('on a light theme it keeps the black wash it always had', () => {
  expect(uncolouredMinimalWash(light)).toBe(rgba(changeLightness('#000000', 0.05), 0.3));
  expect(uncolouredMinimalWash(light, true)).toBe(rgba(changeLightness('#000000', 0.05), 0.4));
  const [r, g, b, a] = channels(tagBackground(light.main));
  expect(Math.max(r, g, b)).toBeLessThan(20);
  expect(a).toBe(0.3);
});

test('a coloured minimal tag is untouched: a 20% wash of its colour', () => {
  render(
    <ReqoreUIProvider theme={{ main: dark.main }}>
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
  expect(channels(background)).toEqual([30, 136, 229, 0.2]);
});
