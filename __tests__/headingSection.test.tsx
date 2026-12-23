import { cleanup, render } from '@testing-library/react';
import {
  ReqoreCollection,
  ReqoreContent,
  ReqoreH3,
  ReqoreH4,
  ReqoreLayoutContent,
  ReqoreUIProvider,
} from '../src';
import { IReqoreTheme } from '../src/constants/theme';

/* `appearance='section'` draws a heading as the name of a part of a page: the look a collection's
   group heading has, decided by the theme (its secondary text colour, its small text size and
   whether its labels are uppercase), not by the heading's level. */

const renderWith = (theme: Partial<IReqoreTheme> | undefined, children: React.ReactNode) =>
  render(
    <ReqoreUIProvider theme={theme}>
      <ReqoreLayoutContent>
        <ReqoreContent>{children}</ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

const styleOf = (selector: string) =>
  getComputedStyle(document.querySelector(selector) as Element);

/** A theme that sets its labels in sentence case, in a secondary grey, on a type scale. */
const SENTENCE_CASE_THEME: Partial<IReqoreTheme> = {
  main: '#161618',
  text: { secondary: '#a6a6af' },
  uppercaseLabels: false,
  typeScale: { text: { small: 13 }, heading: { 3: 16, 4: 13 }, headingWeight: 600 },
};

describe('a section heading', () => {
  afterEach(() => cleanup());

  test('by default, it is a small, bold, tracked uppercase label at its level’s element', () => {
    renderWith(
      undefined,
      <>
        <ReqoreH4 className='section' appearance='section'>
          Recent runs
        </ReqoreH4>
        <ReqoreH4 className='plain'>Recent runs</ReqoreH4>
      </>
    );
    const section = styleOf('.section');
    expect(document.querySelector('.section')!.tagName).toBe('H4');
    expect(section.fontSize).toBe('12px');
    expect(section.fontWeight).toBe('500');
    expect(section.textTransform).toBe('uppercase');
    expect(section.letterSpacing).toBe('1px');
    expect(section.opacity).toBe('0.8');
    // a level 4 heading without it keeps its level's size and its casing
    const plain = styleOf('.plain');
    expect(plain.fontSize).toBe('14px');
    expect(plain.textTransform).not.toBe('uppercase');
  });

  test('a theme decides its colour, its size and its casing once, not its heading level', () => {
    renderWith(
      SENTENCE_CASE_THEME,
      <>
        <ReqoreH3 className='section' appearance='section'>
          Recent runs
        </ReqoreH3>
        <ReqoreH3 className='title'>Order sync</ReqoreH3>
      </>
    );
    const section = styleOf('.section');
    expect(section.color).toBe('rgb(166, 166, 175)');
    expect(section.fontSize).toBe('13px');
    expect(section.textTransform).not.toBe('uppercase');
    expect(section.letterSpacing).not.toBe('1px');
    // bold as a label is, not the theme's heading weight
    expect(section.fontWeight).toBe('500');
    // the card title at the same level keeps its level's size, weight and colour
    const title = styleOf('.title');
    expect(title.fontSize).toBe('16px');
    expect(title.fontWeight).toBe('600');
    expect(title.color).not.toBe('rgb(166, 166, 175)');
  });

  test('an effect given to it still wins', () => {
    renderWith(
      undefined,
      <ReqoreH4
        className='section'
        appearance='section'
        effect={{ uppercase: false, spaced: 0, color: '#ff0000' }}
      >
        Recent runs
      </ReqoreH4>
    );
    const section = styleOf('.section');
    expect(section.textTransform).not.toBe('uppercase');
    expect(section.color).toBe('rgb(255, 0, 0)');
    expect(section.fontSize).toBe('12px');
  });

  test('a collection’s group heading has the same look', () => {
    renderWith(
      SENTENCE_CASE_THEME,
      <>
        <ReqoreH4 className='section' appearance='section'>
          Group A
        </ReqoreH4>
        <ReqoreCollection items={[{ label: 'In A', groups: ['Group A'] }]} />
      </>
    );
    const section = styleOf('.section');
    const group = getComputedStyle(
      document.querySelector('.reqore-collection-group .reqore-label-editor .reqore-span')!
    );
    for (const property of [
      'color',
      'fontSize',
      'fontWeight',
      'textTransform',
      'letterSpacing',
    ] as const) {
      expect([property, group[property]]).toEqual([property, section[property]]);
    }
  });
});
