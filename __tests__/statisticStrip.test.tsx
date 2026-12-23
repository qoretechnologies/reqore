import { render } from '@testing-library/react';
import {
  ReqoreContent,
  ReqoreLayoutContent,
  ReqoreStatistic,
  ReqoreStatisticGroup,
  ReqoreUIProvider,
} from '../src';
import { STATISTIC_FIGURE_CAP_VAR } from '../src/components/Statistic';
import {
  figureWidthAt,
  fitStripFigureSize,
  IStatisticStripMeasure,
  leastStripFigureSize,
  measureStatisticFigure,
  statisticFigureHeight,
  statisticTileFloor,
  stripFloorSize,
} from '../src/helpers/statisticStrip';

/** A canvas whose text is half as wide as its font is tall, per character. */
const fakeContext = () => {
  const context = {
    font: '',
    measureText: (text: string) => {
      const px = Number(/(\d+(?:\.\d+)?)px/.exec(context.font)?.[1] ?? 0);

      return { width: text.length * px * 0.5 } as TextMetrics;
    },
  };

  return context as unknown as CanvasRenderingContext2D;
};

const figure = (measure: Partial<IStatisticStripMeasure>): IStatisticStripMeasure => ({
  natural: 24,
  perPx: 4,
  fixed: 0,
  labelWord: 0,
  around: 0,
  ...measure,
});

const renderInProvider = (ui: React.ReactNode) =>
  render(
    <ReqoreUIProvider>
      <ReqoreLayoutContent>
        <ReqoreContent>{ui}</ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

const tiles = () =>
  Array.from(document.querySelectorAll<HTMLElement>('.reqore-statistic-group-item'));

describe('A strip fits its figures', () => {
  test('A figure is as wide as its size allows, never past its own size', () => {
    const measure = figure({ natural: 24, perPx: 3, fixed: 10 });

    expect(figureWidthAt(measure, 20)).toBe(70);
    expect(figureWidthAt(measure, 30)).toBe(82);
  });

  test('The least size is about two thirds of the largest figure, not below the floor', () => {
    expect(leastStripFigureSize([figure({ natural: 24 }), figure({ natural: 19 })])).toBe(16);
    expect(leastStripFigureSize([figure({ natural: 14 })])).toBe(11);
    expect(leastStripFigureSize([figure({ natural: 10 })])).toBe(10);
  });

  test("A tile's floor holds its label's widest word and its figure at the least size", () => {
    const measure = figure({ natural: 24, perPx: 3, fixed: 10, labelWord: 80, around: 20 });

    // The word (80) is wider than the figure at 16px (58): 20 around it, 1 spare.
    expect(statisticTileFloor(measure, 16)).toBe(101);
    expect(statisticTileFloor({ ...measure, labelWord: 30 }, 16)).toBe(79);
  });

  test('One size: the largest at which every figure fits, undefined when all fit as they are', () => {
    const narrow = figure({ perPx: 4 });
    const wide = figure({ perPx: 6, fixed: 8 });

    expect(fitStripFigureSize([narrow, narrow], [120, 120], 16)).toBeUndefined();
    // 6 × 18 + 8 = 116 fits 120 with a pixel spare; 19 would be 122.
    expect(fitStripFigureSize([narrow, wide], [120, 120], 16)).toBe(18);
    // A figure not measured or without room yet does not count.
    expect(fitStripFigureSize([narrow, wide], [120, undefined], 16)).toBeUndefined();
    expect(fitStripFigureSize([undefined, wide], [120, 120], 16)).toBe(18);
    // Never below the least size, even where a figure still does not fit there.
    expect(fitStripFigureSize([narrow, wide], [120, 90], 16)).toBe(16);
  });
});

describe('Measuring a figure', () => {
  const part = (className: string, text: string, style: Partial<CSSStyleDeclaration> = {}) => {
    const element = document.createElement('span');

    element.className = className;
    element.textContent = text;
    Object.assign(element.style, style);

    return element;
  };

  const tileWith = (...parts: HTMLElement[]) => {
    const tile = document.createElement('div');
    const statistic = document.createElement('div');
    const row = document.createElement('div');
    const label = part('reqore-statistic-label', 'Revenue today', {
      fontSize: '12px',
      letterSpacing: '1px',
      textTransform: 'uppercase',
    });

    statistic.className = 'reqore-statistic';
    statistic.style.paddingLeft = '5px';
    statistic.style.paddingRight = '5px';
    row.className = 'reqore-statistic-value-row';
    row.dataset.figureSize = '24';
    row.style.columnGap = '4px';
    row.append(...parts);
    statistic.append(row, label);
    tile.append(statistic);
    document.body.append(tile);
    tile.getBoundingClientRect = () => ({ width: 200 }) as DOMRect;
    statistic.getBoundingClientRect = () => ({ width: 180 }) as DOMRect;

    return tile;
  };

  afterEach(() => {
    document.body.innerHTML = '';
  });

  test('Scales the parts drawn at the figure size and keeps the rest fixed', () => {
    const tile = tileWith(
      part('reqore-statistic-prefix reqore-statistic-figure-text', '€'),
      part('reqore-statistic-value reqore-statistic-figure-text', '1,402', { letterSpacing: '1px' }),
      // A suffix with a size of its own.
      part('reqore-statistic-suffix', 'per day', { fontSize: '14px' })
    );

    expect(measureStatisticFigure(tile, fakeContext())).toEqual({
      natural: 24,
      // '€' and '1,402': six characters, half a px each per px of size.
      perPx: 3,
      // Two gaps (8), the value's letter spacing (5) and the suffix at 14px (7 × 7).
      fixed: 62,
      // 'REVENUE' at 12px: 7 × 6, and 7px of letter spacing.
      labelWord: 49,
      // The tile's 200 around the statistic's content box of 170.
      around: 30,
    });
  });

  test('Measures the value a figure counts up to, not the moving number', () => {
    const value = part('reqore-statistic-value reqore-statistic-figure-text', '');
    const moving = part('reqore-statistic-value-count', '1,0');
    const final = part('reqore-statistic-value-final', '1,402');

    value.append(moving, final);

    expect(measureStatisticFigure(tileWith(value), fakeContext())?.perPx).toBe(2.5);
  });

  test("A figure's height runs from its tallest part's top to its lowest part's bottom", () => {
    const number = part('reqore-statistic-value', '1,402');
    const unit = part('reqore-statistic-suffix', '%');
    const tile = tileWith(number, unit);

    number.getBoundingClientRect = () => ({ top: 10, bottom: 38, height: 28 }) as DOMRect;
    unit.getBoundingClientRect = () => ({ top: 22, bottom: 40, height: 18 }) as DOMRect;
    expect(statisticFigureHeight(tile)).toBe(30);
    // Read in the box's own px under a transform.
    expect(statisticFigureHeight(tile, 2)).toBe(15);
    expect(statisticFigureHeight(document.createElement('div'))).toBe(0);
  });

  test('Leaves a tile without a statistic alone', () => {
    const tile = document.createElement('div');

    tile.textContent = 'drawn as given';
    expect(measureStatisticFigure(tile, fakeContext())).toBeUndefined();
  });
});

describe('ReqoreStatisticGroup widths and size', () => {
  test('Draws each part at the figure size unless it has a size of its own', () => {
    renderInProvider(
      <ReqoreStatistic value='98.2' prefix='~' suffix='%' suffixEffect={{ textSize: '13px' }} />
    );

    expect(document.querySelector('.reqore-statistic-value-row')!.getAttribute('data-figure-size')).toBe(
      '24'
    );
    const followsTheFigure = (part: string) =>
      document
        .querySelector(`.reqore-statistic-${part}`)!
        .classList.contains('reqore-statistic-figure-text');

    expect(['prefix', 'value', 'suffix'].map(followsTheFigure)).toEqual([true, true, false]);
  });

  test("Gives a figure its own width or floor, and keeps them off the statistic's element", () => {
    renderInProvider(
      <ReqoreStatisticGroup
        items={[
          { label: 'Revenue', value: '€ 48,200', width: 200 },
          { label: 'Orders', value: 4204, minWidth: 150 },
          { label: 'Failing', value: 2 },
        ]}
      />
    );

    const share = (tile: HTMLElement) =>
      ['grow', 'basis', 'floor'].map((name) =>
        tile.style.getPropertyValue(`--reqore-statistic-group-item-${name}`)
      );

    // Its own width does not grow; its own floor is a least width; the rest share from the
    // group's minItemWidth (no canvas here, so no measured floor).
    expect(tiles().map(share)).toEqual([
      ['0', '200px', '0px'],
      ['', '', '150px'],
      ['', '', '0px'],
    ]);
    expect(document.querySelector('.reqore-statistic[width], .reqore-statistic[minwidth]')).toBeNull();
  });

  test('Sets one size for the strip when a figure does not fit its tile', () => {
    const getContext = vi
      .spyOn(HTMLCanvasElement.prototype, 'getContext')
      .mockImplementation(() => fakeContext() as never);
    const rect = vi
      .spyOn(Element.prototype, 'getBoundingClientRect')
      .mockImplementation(() => ({ width: 150 }) as DOMRect);

    renderInProvider(
      <ReqoreStatisticGroup
        items={[
          { label: 'Revenue', value: '1,402,331,000' },
          { label: 'Orders', value: 12 },
        ]}
      />
    );

    // 13 characters at half a px per px: 6.5 a px of size; 22px is 143, inside 150 less 1 spare.
    expect(
      document.querySelector<HTMLElement>('.reqore-statistic-group')!.style.getPropertyValue(
        STATISTIC_FIGURE_CAP_VAR
      )
    ).toBe('22px');
    getContext.mockRestore();
    rect.mockRestore();
  });

  test("Gives every figure's row the tallest figure's height", () => {
    const rect = vi
      .spyOn(Element.prototype, 'getBoundingClientRect')
      .mockImplementation(function (this: Element) {
        // The second figure is the tallest: 34px.
        const tall = !!this.closest('.reqore-statistic-group-item:nth-child(2)');

        return { width: 150, top: 0, bottom: tall ? 34 : 28, height: tall ? 34 : 28 } as DOMRect;
      });

    renderInProvider(
      <ReqoreStatisticGroup
        items={[
          { label: 'Orders', value: 12 },
          { label: 'Status', value: 'Healthy' },
        ]}
      />
    );

    expect(
      document.querySelector<HTMLElement>('.reqore-statistic-group')!.style.getPropertyValue(
        '--reqore-statistic-group-value-band'
      )
    ).toBe('34px');
    rect.mockRestore();
  });
});

describe('The size a strip floors its tiles at', () => {
  // A long figure and three short ones, in a row of 400px.
  const figures = (natural: number) => [
    figure({ natural, perPx: 6 }),
    figure({ natural, perPx: 2 }),
    figure({ natural, perPx: 2 }),
    figure({ natural, perPx: 2 }),
  ];
  const sizeIn = (room: number, natural: number, tiles: { width?: number; minWidth?: number }[] = []) =>
    stripFloorSize(figures(natural), tiles, 0, room, 10);

  test('is the figures\' own size where they all fit at it', () => {
    expect(sizeIn(400, 24)).toBe(24);
  });

  test('is the largest at which every tile fits the row, whatever size the figures rest at', () => {
    // 12px of row per px of size, and a spare px for each tile
    expect(sizeIn(244, 24)).toBe(20);
    expect(sizeIn(244, 36)).toBe(20);
  });

  test('is the least one where none above it fits, and the strip scrolls', () => {
    expect(sizeIn(60, 24)).toBe(10);
  });

  test('leaves out what a tile\'s own width takes', () => {
    // the first takes 100px whatever its figure would, or as much as the figure needs where that is more
    expect(sizeIn(244, 24, [{}, { minWidth: 100 }])).toBeLessThan(sizeIn(244, 24));
  });
});
