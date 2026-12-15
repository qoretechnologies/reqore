// The package first: the tag reads parts of it, which load in order from there.
import '../src';
import { getContrast, mix } from 'polished';
import { getMinimalTagColours, MINIMAL_TAG_WORDS_CONTRAST } from '../src/components/Tag';

/*
 * A minimal tag on a surface its host knows (a button's badge, a panel title's) reads there: its words reach 4.5:1 on
 * its wash, at rest and under the pointer. The host's words stay where they do; dark words under a darker wash on a
 * mid-grey or an amber button, or a link's blue in a title, give way to the readable one of white and black.
 */

/** What a wash drawn with `rgba()` looks like over an opaque surface. */
const over = (wash: string, surface: string) => {
  if (wash === 'transparent') {
    return surface;
  }
  const [r, g, b, a] = wash.match(/[\d.]+/g)!.map(Number);

  return mix(a, `rgb(${r}, ${g}, ${b})`, surface);
};

const contrastOn = (surface: string, colours: ReturnType<typeof getMinimalTagColours>) => ({
  rest: getContrast(colours!.words, over(colours!.background, surface)),
  hover: getContrast(colours!.words, over(colours!.hoverBackground, surface)),
});

// A button's badges are not pressed: they read at rest. A tag that is pressed reads under the pointer too.
test.each([
  ['a muted button with dark words', '#5e5e5e', '#0d0d0d', undefined, true],
  ['a muted button with light words', '#d9d9d9', '#f2f2f2', undefined, true],
  ['an amber button', '#d3a237', '#0d0d0d', undefined, false],
  ['a brown button', '#c67830', '#0d0d0d', undefined, true],
  ['a red title bar', '#ff0000', '#0d0d0d', undefined, true],
  ['a red title bar, a coloured tag', '#ff0000', '#0d0d0d', '#3e8f2a', true],
  ['an amber button, a grey tag', '#d3a237', '#0d0d0d', '#808080', true],
] as const)('a minimal tag on %s reads on its wash', (_, surface, words, color, pressed) => {
  const colours = getMinimalTagColours({ surface, words }, color, false, pressed);
  const { rest, hover } = contrastOn(surface, colours);

  expect(rest).toBeGreaterThanOrEqual(MINIMAL_TAG_WORDS_CONTRAST);
  if (pressed) {
    expect(hover).toBeGreaterThanOrEqual(MINIMAL_TAG_WORDS_CONTRAST);
  }
});

test('the host’s words stay where they read on the wash', () => {
  // light words on a dark button read on a dark wash: they are kept as they are
  expect(getMinimalTagColours({ surface: '#1e1e1e', words: '#f2f2f2' })!.words).toBe('#f2f2f2');
  // dark words on a white button likewise
  expect(getMinimalTagColours({ surface: '#ffffff', words: '#0d0d0d' })!.words).toBe('#0d0d0d');
});

test('a tag coloured transparent draws no wash, and its words still read on the surface', () => {
  const colours = getMinimalTagColours({ surface: '#5e5e5e', words: '#0d0d0d' }, undefined, true);

  expect(colours!.background).toBe('transparent');
  expect(getContrast(colours!.words, '#5e5e5e')).toBeGreaterThanOrEqual(MINIMAL_TAG_WORDS_CONTRAST);
});

test('a surface that is not one colour gives no answer, and the tag keeps the words around it', () => {
  expect(getMinimalTagColours({ surface: 'rgba(0, 0, 0, 0.5)', words: '#ffffff' })).toBeUndefined();
  expect(getMinimalTagColours({ surface: 'transparent', words: '#ffffff' })).toBeUndefined();
});
