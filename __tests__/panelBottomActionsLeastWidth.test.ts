// Copyright 2026 Qore Technologies, s.r.o.
// the library first: a component module on its own meets its imports half made
import '../src';
import {
  BOTTOM_ACTIONS_TEXT_LEAST_WIDTH,
  getOwnActionWidth,
  SEARCH_BESIDE_TITLE_MIN_PX,
} from '../src/components/Panel';

/** An element drawn `width` wide (jsdom lays nothing out, so each width is given); at `max-content`, `whole`. */
const sized = (className: string, width: number, whole = width) => {
  const element = document.createElement('div');
  element.className = className;
  element.getBoundingClientRect = () =>
    ({ width: element.style.width === 'max-content' ? whole : width, top: 0 }) as DOMRect;

  return element;
};

describe('the width of a control the caller draws in a bar', () => {
  it('counts text at the foot at a readable width, never its whole sentence', () => {
    expect(getOwnActionWidth(sized('reason', 120, 420), 1, 'foot')).toBe(BOTTOM_ACTIONS_TEXT_LEAST_WIDTH);
    expect(getOwnActionWidth(sized('reason', 50, 80), 1, 'foot')).toBe(80);
  });

  it('counts a control whole, and a search at the least it is drawn at', () => {
    expect(getOwnActionWidth(sized('reqore-control', 120, 420), 1, 'foot')).toBe(420);

    const search = sized('reqore-control-wrapper', 600, 600);
    search.appendChild(document.createElement('input'));
    expect(getOwnActionWidth(search, 1, 'title')).toBe(SEARCH_BESIDE_TITLE_MIN_PX);
  });

  it('puts the measured control back as it was', () => {
    const text = sized('reason', 120, 420);
    text.style.flex = '0 1 auto';
    getOwnActionWidth(text, 1, 'foot');
    expect(text.style.width).toBe('');
    expect(text.style.flex).toBe('0 1 auto');
  });

  it('reads it in the bar\'s own px while a dialog scales in', () => {
    expect(getOwnActionWidth(sized('reqore-button', 90), 0.5, 'foot')).toBe(180);
  });
});
