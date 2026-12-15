import { getLayoutScale } from '../src/helpers/layout';

/** A box drawn `drawn` px wide and laid out `laidOut` px wide (`offsetWidth`, which rounds). */
const box = (drawn: number, laidOut: number): HTMLElement => {
  const element = document.createElement('div');

  Object.defineProperty(element, 'offsetWidth', { value: laidOut });
  element.getBoundingClientRect = () => ({ width: drawn }) as DOMRect;

  return element;
};

describe('getLayoutScale', () => {
  it('reads how much a transform scales a box, as a dialog scaling in does', () => {
    expect(getLayoutScale(box(172.5, 345))).toBe(0.5);
    expect(getLayoutScale(box(276, 345))).toBeCloseTo(0.8);
  });

  it('is 1 for a box at rest, whose drawn width differs only by what offsetWidth rounds away', () => {
    expect(getLayoutScale(box(344.86, 345))).toBe(1);
    expect(getLayoutScale(box(115.06, 115))).toBe(1);
  });

  it('is 1 for a box that is not laid out or not drawn', () => {
    expect(getLayoutScale(box(0, 0))).toBe(1);
    expect(getLayoutScale(box(120, 0))).toBe(1);
    expect(getLayoutScale(box(0, 120))).toBe(1);
  });
});
