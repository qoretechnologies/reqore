import { render } from '@testing-library/react';
import { ReactNode } from 'react';
import {
  IReqoreStatisticGroupItem,
  ReqoreContent,
  ReqoreLayoutContent,
  ReqoreStatistic,
  ReqoreStatisticGroup,
  ReqoreUIProvider,
} from '../src';
import { IStatisticPeekFigure, statisticPeekWidth } from '../src/helpers/statisticStrip';

// A strip of figures can lead with a node that is not a figure (a ring chart, a card), can show
// part of its next figure once it scrolls (a peek), and can draw its figures larger than its size's
// headings while still fitting them to their tiles.

const draw = (node: ReactNode) =>
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>{node}</ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

const FIVE: IReqoreStatisticGroupItem[] = [
  { label: 'Running', value: 12 },
  { label: 'Failing', value: 2 },
  { label: 'Success rate', value: 98.2, suffix: '%' },
  { label: 'Orders today', value: '4,204' },
  { label: 'Last order', value: '2 min' },
];

const atFloor = (count: number, floor = 0): IStatisticPeekFigure[] =>
  Array.from({ length: count }, () => ({ floor }));

const group = () => document.querySelector<HTMLElement>('.reqore-statistic-group')!;

const cells = () => Array.from(group().children) as HTMLElement[];

const tiles = () =>
  Array.from(document.querySelectorAll<HTMLElement>('.reqore-statistic-group-item'));

const figureSizes = () =>
  Array.from(document.querySelectorAll('.reqore-statistic-value-row')).map((row) =>
    row.getAttribute('data-figure-size')
  );

/** A strip's width as layout reports it, for the strip's own measurement. */
const stripWidthOf = (width: number) =>
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(width);

describe('The width a strip that peeks gives its figures', () => {
  test('is none while every figure fits at its least width', () => {
    expect(
      statisticPeekWidth({ room: 600, minItemWidth: 96, figures: atFloor(5), share: 0.4 })
    ).toBeUndefined();
  });

  test('keeps whole figures in view and 40% of the next', () => {
    const width = statisticPeekWidth({
      room: 390,
      minItemWidth: 96,
      figures: atFloor(5),
      share: 0.4,
    })!;

    // three whole figures, and the fourth by 40% of it (whole px, so within a few)
    expect(width).toBe(114);
    expect(Math.abs(390 - 3 * width - 0.4 * width)).toBeLessThan(3);
  });

  test('is never narrower than the widest floor or least width', () => {
    expect(
      statisticPeekWidth({ room: 390, minItemWidth: 96, figures: atFloor(5, 130), share: 0.4 })
    ).toBe(162);
    expect(
      statisticPeekWidth({
        room: 390,
        minItemWidth: 96,
        figures: [...atFloor(4), { floor: 0, minWidth: 140 }],
        share: 0.4,
      })
    ).toBe(162);
  });

  test('leaves a leading node its room', () => {
    expect(
      statisticPeekWidth({
        room: 600,
        leading: 200,
        minItemWidth: 96,
        figures: atFloor(5),
        share: 0.4,
      })
    ).toBe(117);
  });

  test('shows the share it is given, and one whole figure where only one fits', () => {
    expect(
      statisticPeekWidth({ room: 390, minItemWidth: 96, figures: atFloor(5), share: 0.25 })
    ).toBe(120);
    expect(
      statisticPeekWidth({ room: 120, minItemWidth: 96, figures: atFloor(5), share: 0.4 })
    ).toBe(85);
  });

  test('is none for a strip with a figure of its own width, or with one figure', () => {
    expect(
      statisticPeekWidth({
        room: 390,
        minItemWidth: 96,
        figures: [...atFloor(4), { floor: 0, width: 200 }],
        share: 0.4,
      })
    ).toBeUndefined();
    expect(
      statisticPeekWidth({ room: 50, minItemWidth: 96, figures: atFloor(1), share: 0.4 })
    ).toBeUndefined();
  });
});

describe('ReqoreStatisticGroup', () => {
  test('draws its leading node first, in a cell of its own, and does not count it a figure', () => {
    draw(
      <ReqoreStatisticGroup
        max={2}
        leading={<div className='share-ring'>97%</div>}
        items={FIVE.slice(0, 3)}
      />
    );

    expect(cells().map((cell) => cell.className.includes('reqore-statistic-group-leading'))).toEqual(
      [true, false, false]
    );
    expect(cells()[0].querySelector('.share-ring')).not.toBeNull();
    expect(tiles()).toHaveLength(2);
  });

  test('without a leading node draws only its figures', () => {
    draw(<ReqoreStatisticGroup items={FIVE.slice(0, 3)} />);

    expect(document.querySelector('.reqore-statistic-group-leading')).toBeNull();
    expect(cells()).toHaveLength(3);
  });

  test('gives its figures its figure size, and a figure its own', () => {
    draw(
      <ReqoreStatisticGroup
        figureSize={36}
        items={[FIVE[0], { ...FIVE[1], figureSize: 28 }, FIVE[2]]}
      />
    );

    expect(figureSizes()).toEqual(['36', '28', '36']);
  });

  test('peeks at the next figure once its figures no longer fit', () => {
    const width = stripWidthOf(390);

    draw(<ReqoreStatisticGroup peek items={FIVE} />);

    expect(group().getAttribute('data-peek')).toBe('true');
    expect(
      tiles().map((tile) => [
        tile.style.getPropertyValue('--reqore-statistic-group-item-grow'),
        tile.style.getPropertyValue('--reqore-statistic-group-item-basis'),
      ])
    ).toEqual(Array(5).fill(['0', '114px']));
    width.mockRestore();
  });

  test('shares the row as before without a peek, or with room for every figure', () => {
    const width = stripWidthOf(390);

    draw(<ReqoreStatisticGroup items={FIVE} />);
    expect(group().hasAttribute('data-peek')).toBe(false);
    expect(tiles()[0].style.getPropertyValue('--reqore-statistic-group-item-basis')).toBe('');
    width.mockReturnValue(1000);
    document.body.innerHTML = '';
    draw(<ReqoreStatisticGroup peek items={FIVE} />);
    expect(group().hasAttribute('data-peek')).toBe(false);
    width.mockRestore();
  });
});

describe('ReqoreStatistic figureSize', () => {
  test('draws the figure at its own size, and a figure still coming as tall', () => {
    draw(
      <>
        <ReqoreStatistic value={12} label='Default' />
        <ReqoreStatistic value={12} label='Larger' figureSize={40} />
        <ReqoreStatistic value={12} label='Coming' figureSize={40} skeleton />
      </>
    );

    expect(figureSizes()).toEqual(['24', '40', '40']);
    expect(
      getComputedStyle(document.querySelector('.reqore-statistic-value-skeleton')!).fontSize
    ).toBe('40px');
  });
});
