import { cleanup, render } from '@testing-library/react';
import { PANEL_PINNED_OVERLAP_PX } from '../src';
import { StyledPanelTopBar } from '../src/components/Panel';
import { DEFAULT_THEME } from '../src/constants/theme';

/* A stuck sticky title paints its own surface a little above itself, over the edge of what is
   pinned above it: at a fractional zoom each pinned layer is rounded to device pixels on its own,
   and two pins that met exactly in layout could leave a row of device pixels open between them.
   jsdom pins nothing, so the title bar is drawn in each state directly. */

const shadowOf = (props: Record<string, unknown>) => {
  render(
    <StyledPanelTopBar
      className='title'
      theme={DEFAULT_THEME}
      size='normal'
      padded
      stickyHeader
      {...props}
    />
  );
  return getComputedStyle(document.querySelector('.title')!).boxShadow;
};

describe('a pinned panel title', () => {
  afterEach(() => cleanup());

  test('stuck under a pin, it paints its surface above itself, over the edge of that pin', () => {
    expect(PANEL_PINNED_OVERLAP_PX).toBe(2);
    const shadow = shadowOf({ $pins: true, isStuck: true, stickyHeaderOffset: 40.6 });
    expect(shadow.replace(/\s+/g, ' ')).toMatch(/^0(px)? -2px 0(px)? /);
    // in its own surface colour: the same colour as its background
    const channels = (colour: string) => (colour.match(/\d+/g) ?? []).slice(0, 3).join(',');
    const background = getComputedStyle(document.querySelector('.title')!).backgroundColor;
    expect(channels(shadow.replace(/^0(px)? -2px 0(px)? /, ''))).toBe(channels(background));
  });

  test('at rest, or where it does not pin, it paints nothing above itself', () => {
    expect(shadowOf({ $pins: true, isStuck: false, stickyHeaderOffset: 40 })).toBe('');
    cleanup();
    expect(shadowOf({ $pins: false, isStuck: true, stickyHeaderOffset: 40 })).toBe('');
  });

  test('stuck at the top of its scroll area, with nothing pinned above, it paints nothing there', () => {
    expect(shadowOf({ $pins: true, isStuck: true })).toBe('');
    cleanup();
    expect(shadowOf({ $pins: true, isStuck: true, stickyHeaderOffset: 0 })).toBe('');
  });

  test('a title with no surface of its own paints none above itself', () => {
    expect(shadowOf({ $pins: true, isStuck: true, stickyHeaderOffset: 40, opacity: 0 })).toBe('');
  });
});
