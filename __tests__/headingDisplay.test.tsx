// Copyright 2026 Qore Technologies, s.r.o.
import { render } from '@testing-library/react';
import { ReactNode } from 'react';
import {
  ReqoreContent,
  ReqoreHeading,
  ReqoreLayoutContent,
  ReqoreSpan,
  ReqoreUIProvider,
} from '../src';
import {
  DISPLAY_LINE_HEIGHT,
  DISPLAY_TEXT_PX,
  DISPLAY_TRACKING_EM,
  HEADER_LEVEL_TO_PX,
} from '../src/constants/sizes';
import { IReqoreTypeScale } from '../src/constants/theme';

/**
 * A display heading (`appearance='display'`): a page's hero headline above the heading scale, at the theme's
 * display px and weight, set tight, and `effect.lineHeight` for any words.
 */
const inTheme = (children: ReactNode, typeScale?: IReqoreTypeScale) =>
  render(
    <ReqoreUIProvider theme={typeScale ? { typeScale } : undefined}>
      <ReqoreLayoutContent>
        <ReqoreContent>{children}</ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

const styleOf = (container: HTMLElement, selector: string) =>
  getComputedStyle(container.querySelector(selector)!);

describe('ReqoreHeading appearance display', () => {
  it("is an h1 above the heading scale, set tight, in Reqore's own theme", () => {
    const { container } = inTheme(
      <ReqoreHeading appearance='display' className='hero'>
        Every queue, one page
      </ReqoreHeading>
    );
    const hero = container.querySelector('.hero')!;
    expect(hero.tagName).toBe('H1');
    const style = getComputedStyle(hero);
    expect(style.fontSize).toBe(`${DISPLAY_TEXT_PX}px`);
    expect(DISPLAY_TEXT_PX).toBeGreaterThan(HEADER_LEVEL_TO_PX[1]);
    expect(style.lineHeight).toBe(String(DISPLAY_LINE_HEIGHT));
    expect(style.letterSpacing).toBe(`${DISPLAY_TRACKING_EM}em`);
  });

  it("takes the theme's display px and weight, and keeps the level it is given", () => {
    const { container } = inTheme(
      <ReqoreHeading appearance='display' size={2} className='hero'>
        Every queue, one page
      </ReqoreHeading>,
      { display: 56, displayWeight: 800, headingWeight: 600 }
    );
    const hero = container.querySelector('.hero')!;
    expect(hero.tagName).toBe('H2');
    expect(getComputedStyle(hero).fontSize).toBe('56px');
    expect(getComputedStyle(hero).fontWeight).toBe('800');
  });

  it('takes the heading weight where the theme names no display weight', () => {
    const { container } = inTheme(
      <ReqoreHeading appearance='display' className='hero'>
        Every queue, one page
      </ReqoreHeading>,
      { headingWeight: 600 }
    );
    expect(styleOf(container, '.hero').fontWeight).toBe('600');
  });

  it('lets an effect given to it win: its size, weight, line height and tracking', () => {
    const { container } = inTheme(
      <ReqoreHeading
        appearance='display'
        className='hero'
        effect={{ textSize: '40px', weight: 300, lineHeight: 1.3, spaced: 2 }}
      >
        Every queue, one page
      </ReqoreHeading>,
      { displayWeight: 800 }
    );
    const style = styleOf(container, '.hero');
    expect(style.fontSize).toBe('40px');
    expect(style.fontWeight).toBe('300');
    expect(style.lineHeight).toBe('1.3');
    expect(style.letterSpacing).toBe('2px');
  });

  it('leaves a heading drawn as a heading as it was', () => {
    const { container } = inTheme(
      <ReqoreHeading size={1} className='plain'>
        Queues
      </ReqoreHeading>
    );
    const style = styleOf(container, '.plain');
    expect(style.fontSize).toBe(`${HEADER_LEVEL_TO_PX[1]}px`);
    expect(style.letterSpacing).not.toBe(`${DISPLAY_TRACKING_EM}em`);
    expect(style.lineHeight).not.toBe(String(DISPLAY_LINE_HEIGHT));
  });
});

describe('effect.lineHeight', () => {
  it('sets the line height of any words it is given to', () => {
    const { container } = inTheme(
      <ReqoreSpan className='words' effect={{ lineHeight: 1.4 }}>
        Two lines of words
      </ReqoreSpan>
    );
    expect(styleOf(container, '.words').lineHeight).toBe('1.4');
  });
});
