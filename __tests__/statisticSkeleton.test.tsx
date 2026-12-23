import { cleanup, render } from '@testing-library/react';
import { ReactNode } from 'react';
import {
  IReqoreStatisticProps,
  ReqoreContent,
  ReqoreLayoutContent,
  ReqoreStatistic,
  ReqoreStatisticGroup,
  ReqoreUIProvider,
} from '../src';

const inProvider = (node: ReactNode) => (
  <ReqoreUIProvider>
    <ReqoreLayoutContent>
      <ReqoreContent>{node}</ReqoreContent>
    </ReqoreLayoutContent>
  </ReqoreUIProvider>
);

const FIGURE: IReqoreStatisticProps = {
  label: 'Orders',
  value: '1,402',
  prefix: '€',
  suffix: 'per day',
  trend: { direction: 'up', value: '+12%' },
  description: 'Since midnight',
  footer: <span className='line'>a sparkline</span>,
};

const statistic = () => document.querySelector<HTMLElement>('.reqore-statistic')!;
const bars = (within: Element | null) =>
  Array.from(within?.querySelectorAll('.reqore-statistic-skeleton') ?? []);

afterEach(() => cleanup());

describe('a statistic still coming (skeleton)', () => {
  test('keeps its label and footer, and draws a bar where its figure will be', () => {
    render(inProvider(<ReqoreStatistic {...FIGURE} skeleton />));

    expect(statistic()).toHaveAttribute('aria-busy', 'true');
    expect(statistic().querySelector('.reqore-statistic-label')?.textContent).toBe('Orders');
    expect(statistic().querySelector('.reqore-statistic-footer .line')).toBeTruthy();
    // No figure yet: neither the number nor its units.
    expect(statistic().textContent).not.toMatch(/1,402|€|per day|\+12%|Since midnight/);
    ['value', 'prefix', 'suffix'].forEach((part) =>
      expect(statistic().querySelector(`.reqore-statistic-${part}`)).toBeNull()
    );
    // One line of the figure's size, holding one bar the reader is not told about.
    const line = statistic().querySelector('.reqore-statistic-value-skeleton');

    expect(line?.tagName).toBe('H2');
    expect(bars(line)).toHaveLength(1);
    expect(bars(line)[0]).toHaveAttribute('aria-hidden', 'true');
    // Its trend and its description are bars too: the trend's a round one where its arrow will
    // be, the size of the arrow, and one for its words.
    const trend = bars(statistic().querySelector('.reqore-statistic-trend'));

    expect(trend).toHaveLength(2);
    expect(getComputedStyle(trend[0]).width).toBe('17px');
    expect(getComputedStyle(trend[0]).height).toBe('17px');
    expect(statistic().querySelector('.reqore-statistic-trend .reqore-icon')).toBeNull();
    expect(bars(statistic().querySelector('.reqore-statistic-description'))).toHaveLength(1);
  });

  test('draws its figure once it arrives, and is no longer busy', () => {
    const { rerender } = render(inProvider(<ReqoreStatistic {...FIGURE} skeleton />));

    rerender(inProvider(<ReqoreStatistic {...FIGURE} />));
    expect(statistic()).not.toHaveAttribute('aria-busy');
    expect(bars(statistic())).toHaveLength(0);
    expect(statistic().querySelector('.reqore-statistic-value')?.textContent).toBe('1,402');
    expect(statistic().querySelector('.reqore-statistic-description')?.textContent).toBe(
      'Since midnight'
    );
  });

  test('counts up when its figure arrives, not under its bar', () => {
    const { rerender } = render(
      inProvider(<ReqoreStatistic label='Orders' value='1,402' countUp skeleton />)
    );

    expect(statistic().querySelector('.reqore-statistic-value-count')).toBeNull();
    rerender(inProvider(<ReqoreStatistic label='Orders' value='1,402' countUp />));
    // The count starts now, towards the figure that arrived.
    expect(statistic().querySelector('.reqore-statistic-value-count')).toBeTruthy();
    expect(statistic().querySelector('.reqore-statistic-value-final')?.textContent).toBe('1,402');
  });

  test('stops pulsing where motion is unwelcome', () => {
    render(inProvider(<ReqoreStatistic {...FIGURE} skeleton />));
    const classes = Array.from(bars(statistic())[0].classList);
    const stillRules = Array.from(document.styleSheets)
      .flatMap((sheet) => Array.from(sheet.cssRules))
      .filter(
        (rule): rule is CSSMediaRule =>
          rule instanceof CSSMediaRule && /prefers-reduced-motion:\s*reduce/.test(rule.conditionText)
      )
      .flatMap((rule) => Array.from(rule.cssRules) as CSSStyleRule[])
      .filter(
        (rule) =>
          classes.some((name) => rule.selectorText?.includes(`.${name}`)) &&
          rule.style.animation === 'none'
      );

    expect(stillRules.length).toBeGreaterThan(0);
  });
});

describe('a strip still coming (skeleton)', () => {
  test('draws every item as a skeleton unless it says otherwise, and is busy', () => {
    render(
      inProvider(
        <ReqoreStatisticGroup
          skeleton
          items={[
            { label: 'Orders', value: 12 },
            { label: 'Failing', value: 2 },
            { label: 'Known already', value: 7, skeleton: false },
          ]}
        />
      )
    );
    const statistics = Array.from(document.querySelectorAll('.reqore-statistic'));

    expect(document.querySelector('.reqore-statistic-group')).toHaveAttribute('aria-busy', 'true');
    expect(statistics.map((item) => item.getAttribute('aria-busy'))).toEqual([
      'true',
      'true',
      null,
    ]);
    expect(statistics[2].querySelector('.reqore-statistic-value')?.textContent).toBe('7');
  });

  test('is not busy without it', () => {
    render(inProvider(<ReqoreStatisticGroup items={[{ label: 'Orders', value: 12 }]} />));
    expect(document.querySelector('.reqore-statistic-group')).not.toHaveAttribute('aria-busy');
    expect(document.querySelector('.reqore-statistic')).not.toHaveAttribute('aria-busy');
  });
});
