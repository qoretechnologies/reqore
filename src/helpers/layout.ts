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
