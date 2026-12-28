import { cleanup, render } from '@testing-library/react';
import { ReactNode } from 'react';
import {
  ReqoreContent,
  ReqoreLayoutContent,
  ReqoreStatistic,
  ReqoreStatisticGroup,
  ReqoreUIProvider,
} from '../src';

const draw = (node: ReactNode) =>
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>{node}</ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

const style = (element: Element) => getComputedStyle(element);

afterEach(() => cleanup());

describe('a statistic footer', () => {
  test('sits at the bottom of the statistic, as wide as it, apart from what it holds', () => {
    draw(
      <ReqoreStatistic
        label='Orders'
        value={12}
        description='Since midnight'
        footer={<span className='line'>a sparkline</span>}
      />
    );
    const statistic = document.querySelector('.reqore-statistic')!;
    const footer = document.querySelector('.reqore-statistic-footer')!;

    // The last thing the statistic draws, outside the group of what it holds.
    expect(statistic.lastElementChild).toBe(footer);
    expect(footer.closest('.reqore-statistic-content')).toBeNull();
    expect(footer.querySelector('.line')?.textContent).toBe('a sparkline');
    // Pushed to the bottom however tall the statistic is, across its whole width.
    expect(style(footer).marginTop).toBe('auto');
    expect(style(footer).alignSelf).toBe('stretch');
    expect(style(footer).paddingTop).toBe('8px');
  });

  test("keeps the statistic's size in the room above it", () => {
    draw(<ReqoreStatistic value={12} size='big' footer='a gauge' />);
    expect(style(document.querySelector('.reqore-statistic-footer')!).paddingTop).toBe('11px');
  });

  test('is not drawn without a footer', () => {
    draw(
      <>
        <ReqoreStatistic value={1} />
        <ReqoreStatistic value={2} footer={null} />
        <ReqoreStatistic value={3} footer={false} />
      </>
    );
    expect(document.querySelectorAll('.reqore-statistic')).toHaveLength(3);
    expect(document.querySelector('.reqore-statistic-footer')).toBeNull();
  });
});

describe('a strip of statistics', () => {
  test.each(['scroll', 'wrap'] as const)(
    'makes every statistic as tall as its tile, its footer at the bottom (%s)',
    (narrowLayout) => {
      draw(
        <ReqoreStatisticGroup
          narrowLayout={narrowLayout}
          items={[
            { label: 'Orders', value: 12, footer: 'a sparkline' },
            { label: 'Failing', value: 2, description: 'Two lines\nof description' },
          ]}
        />
      );
      const tile = document.querySelector('.reqore-statistic-group-item')!;
      const statistic = tile.querySelector('.reqore-statistic')!;

      expect(style(tile).display).toBe('flex');
      expect(style(tile).flexDirection).toBe('column');
      expect(style(statistic).flexGrow).toBe('1');
      // What a statistic holds starts at its top, whatever its alignment.
      expect(style(statistic).justifyContent).toBe('flex-start');
      expect(tile.querySelector('.reqore-statistic-footer')?.textContent).toBe('a sparkline');
    }
  );
});
