import { cleanup, render } from '@testing-library/react';
import { getContrast } from 'polished';
import {
  ReqoreContent,
  ReqoreLayoutContent,
  ReqoreStatistic,
  ReqoreUIProvider,
} from '../src';
import { IReqoreStatisticProps } from '../src/components/Statistic';

// Words that wrap in a statistic are aligned as the statistic is: a label, a description and a
// trend's words. Their boxes were aligned by the column they sit in, but their lines started at the
// left of each box, so in a centred tile a description that wrapped sat to the left of its value.

const draw = (props: Partial<IReqoreStatisticProps> = {}) =>
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>
          <ReqoreStatistic
            label='Orders shipped'
            value={1204}
            description='Shipped from both warehouses since the start of the month'
            trend={{ direction: 'up', value: 'Up 4% against the month before' }}
            {...props}
          />
        </ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

const alignOf = (selector: string) =>
  getComputedStyle(document.querySelector(selector) as Element).textAlign;

const WORDS = [
  '.reqore-statistic-label',
  '.reqore-statistic-description',
  '.reqore-statistic-trend > span',
];

afterEach(() => cleanup());

describe('words that wrap in a statistic', () => {
  test.each([
    [undefined, 'center'],
    ['center', 'center'],
    ['left', 'left'],
    ['right', 'right'],
  ] as const)('with align %s, are aligned %s', (align, textAlign) => {
    draw(align ? { align } : {});

    WORDS.forEach((selector) => expect([selector, alignOf(selector)]).toEqual([selector, textAlign]));
  });

  test('a description wraps between its words, as a label does', () => {
    draw();
    const description = getComputedStyle(
      document.querySelector('.reqore-statistic-description') as Element
    );

    expect(description.whiteSpace).toBe('normal');
    expect(description.overflowWrap).toBe('break-word');
    expect(description.wordBreak).toBe('normal');
  });
});

describe('a trend\'s arrow', () => {
  test('is in the line of its words, before the first', () => {
    draw();
    const words = document.querySelector('.reqore-statistic-trend > span') as Element;

    expect(words.querySelector('.reqore-icon')).toBeTruthy();
    expect(words.firstElementChild).toContainElement(words.querySelector<HTMLElement>('.reqore-icon'));
    expect(words.lastChild).toHaveTextContent('Up 4% against the month before');
  });

  test.each(['up', 'down', 'neutral'] as const)('and its words read on the tile, going %s', (direction) => {
    draw({ flat: false, trend: { direction, value: '4%' } });
    const tile = getComputedStyle(document.querySelector('.reqore-statistic') as Element);
    const words = getComputedStyle(document.querySelector('.reqore-statistic-trend > span') as Element);

    expect(tile.backgroundColor).toMatch(/^rgb\(/);
    expect(getContrast(words.color, tile.backgroundColor)).toBeGreaterThanOrEqual(4.5);
  });
});
