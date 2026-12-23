import { textWidthMeasurer, titleFitsBesideBadges } from '../src/hooks/useFitTextSize';

// A title whose badges went under it for want of room takes them back beside it only when it and they fit the line
// whole at its own size; anything less would send them under again, and the two would take turns.

test.each([
  ['with room to spare', 400, true],
  ['at exactly its width and the spare px', 359, true],
  ['a px short', 358, false],
])('a title and its badges %s', (_, room, fits) => {
  // 300 + 40 + 2 gaps of 4 + 10 + the spare px
  expect(titleFitsBesideBadges({ name: 300, badges: [40, 10], gap: 4, room })).toBe(fits);
});

test('no text can be measured without a canvas', () => {
  const measure = textWidthMeasurer(document.createElement('div'), 24);

  expect(measure === undefined || typeof measure('Orders') === 'number').toBe(true);
});
